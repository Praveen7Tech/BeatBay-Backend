# BeatBay Backend: CI/CD Setup

Merging a pull request into `main` automatically builds and deploys the backend.

## 1. How it works

```
Branch → Pull request → Checks (lint, build) → Merge
  → GitHub Actions gets temporary AWS access (OIDC)
  → Reads Docker Hub token (Secrets Manager)
  → Builds image → Pushes to Docker Hub
  → Sends command to EC2 (Systems Manager)
  → EC2 pulls image → Restarts → Health check → Live (or rollback)
```

| Tool | Purpose |
|---|---|
| GitHub Actions | Runs the pipeline |
| Docker Hub | Stores images (`praveen7dock/beatbay-backend`) |
| AWS Secrets Manager | Stores the Docker Hub token |
| AWS IAM + OIDC | Lets GitHub access AWS without stored keys |
| AWS Systems Manager (SSM) | Runs the deploy on EC2 without SSH |
| Docker Compose (EC2 only) | Runs the backend and Redis |

## 2. Docker Hub

1. **Account settings → Personal access tokens → Generate new token.**
2. Name: `beatbay-github`. Permission: **Read & Write**.
3. Copy it immediately. It is shown only once.
4. If the repository is private, run `sudo docker login -u praveen7dock` on EC2 with a separate **read-only** token.

## 3. AWS setup

Use the same region as the EC2 instance for everything.

### 3.1 Secrets Manager

1. **Store a new secret → Other type of secret.**
2. Add two key/value rows:

| Key | Value |
|---|---|
| `username` | `praveen7dock` |
| `token` | the Docker Hub token |

3. Encryption key: `aws/secretsmanager`. Name: `beatbay/dockerhub`. Rotation: off.

### 3.2 EC2 role (lets SSM control the server)

1. **IAM → Roles → Create role → AWS service → EC2.**
2. Attach `AmazonSSMManagedInstanceCore`. Name: `beatbay-ec2-ssm`.
3. **EC2 → Instance → Actions → Security → Modify IAM role.**
4. Check **Systems Manager → Fleet Manager** shows the instance **Online**. If not, restart the SSM agent (Ubuntu: `sudo snap restart amazon-ssm-agent`).

### 3.3 GitHub identity provider

**IAM → Identity providers → Add provider → OpenID Connect**

- Provider URL: `https://token.actions.githubusercontent.com`
- Audience: `sts.amazonaws.com`

### 3.4 GitHub deploy role

1. **IAM → Roles → Create role → Web identity.**
2. Choose the provider and audience above, then your GitHub owner, repository and branch `main`.
3. Attach no managed policies. Name: `beatbay-github-deploy`.

The **trust policy** (who can use the role) should look like this:

```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": { "Federated": "arn:aws:iam::ACCOUNT_ID:oidc-provider/token.actions.githubusercontent.com" },
    "Action": "sts:AssumeRoleWithWebIdentity",
    "Condition": {
      "StringEquals": {
        "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
        "token.actions.githubusercontent.com:sub": "repo:OWNER/REPO:ref:refs/heads/main"
      }
    }
  }]
}
```

Some newer repositories use `repo:OWNER@OWNER_ID/REPO@REPO_ID:ref:refs/heads/main`.

4. Add an inline **permissions policy** (what the role can do), named `beatbay-deploy-policy`:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Action": "secretsmanager:GetSecretValue",
      "Resource": "arn:aws:secretsmanager:REGION:ACCOUNT_ID:secret:beatbay/dockerhub-*" },
    { "Effect": "Allow", "Action": "ssm:SendCommand",
      "Resource": [
        "arn:aws:ec2:REGION:ACCOUNT_ID:instance/INSTANCE_ID",
        "arn:aws:ssm:REGION::document/AWS-RunShellScript"
      ] },
    { "Effect": "Allow", "Action": "ssm:GetCommandInvocation", "Resource": "*" }
  ]
}
```

Replace `REGION`, `ACCOUNT_ID`, `INSTANCE_ID`, `OWNER` and `REPO` with your values.

## 4. GitHub variables

**Settings → Secrets and variables → Actions → Variables**

| Name | Value |
|---|---|
| `AWS_ROLE_ARN` | ARN of `beatbay-github-deploy` |
| `AWS_REGION` | for example `ap-south-1` |
| `EC2_INSTANCE_ID` | `i-...` |

No passwords or keys are stored in GitHub.

## 5. EC2 server

Folder: `/home/ubuntu/beatbay`, containing `compose.yaml` and `.env`.

### 5.1 compose.yaml

```yaml
services:
  backend:
    image: praveen7dock/beatbay-backend:${IMAGE_TAG:-latest}
    container_name: beatbay-api
    restart: unless-stopped
    env_file:
      - .env
    ports:
      - "127.0.0.1:5000:5000"
    depends_on:
      redis:
        condition: service_healthy
    healthcheck:
      test: ["CMD", "node", "-e", "require('net').connect(5000,'127.0.0.1').on('connect',()=>process.exit(0)).on('error',()=>process.exit(1))"]
      interval: 10s
      timeout: 5s
      retries: 5
      start_period: 20s
    networks:
      - beatbay-network

  redis:
    image: redis:7-alpine
    container_name: beatbay-redis
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5
    volumes:
      - redis_data:/data
    networks:
      - beatbay-network

networks:
  beatbay-network:
    driver: bridge

volumes:
  redis_data:
```

In `.env`, the Redis address must use the service name `redis`, not `localhost`.

### 5.2 Moving old containers to Compose (one time only)

The original containers were not created by Compose, which caused a "name already in use" error. We stopped and renamed them, copied the Redis data into the volume `beatbay_redis_data`, then ran:

```bash
docker compose up -d --wait
```

A new server does not need this step.

**Local computer:** no Compose file is needed.

## 6. Repository files

### 6.1 package.json scripts

```json
"build": "tsc",
"start": "node dist/src/server.js",
"lint": "eslint src"
```

### 6.2 Dockerfile

```dockerfile
# Stage 1: compile TypeScript
FROM node:24-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: run the app
FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
# Remove unused Mac/Windows binaries to save space
RUN npm ci --omit=dev \
 && rm -rf node_modules/ffprobe-static/bin/darwin node_modules/ffprobe-static/bin/win32 \
 && npm cache clean --force
COPY --from=build /app/dist ./dist
# The logger needs a writable folder
RUN mkdir -p dist/src/infrastructure/utils/logger/logs \
 && chown -R node:node dist/src/infrastructure/utils/logger/logs
USER node
EXPOSE 5000
CMD ["node", "dist/src/server.js"]
```

Logs inside the container are lost on each deploy unless you mount a volume there.

### 6.3 .dockerignore

```
node_modules
.env*
.git
```

### 6.4 .github/workflows/deploy.yml

```yaml
name: Deploy BeatBay Backend

on:
  pull_request:
    branches: [main]
  push:
    branches: [main]

permissions:
  contents: read

jobs:
  checks:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm test --if-present
      - run: npm run build

  deploy:
    needs: checks
    if: github.event_name == 'push'
    runs-on: ubuntu-latest
    concurrency: production
    permissions:
      contents: read
      id-token: write
    steps:
      - uses: actions/checkout@v4

      - uses: aws-actions/configure-aws-credentials@v4
        with:
          role-to-assume: ${{ vars.AWS_ROLE_ARN }}
          aws-region: ${{ vars.AWS_REGION }}

      - uses: aws-actions/aws-secretsmanager-get-secrets@v2
        with:
          secret-ids: |
            DOCKERHUB, beatbay/dockerhub
          parse-json-secrets: true

      - uses: docker/login-action@v3
        with:
          username: ${{ env.DOCKERHUB_USERNAME }}
          password: ${{ env.DOCKERHUB_TOKEN }}

      - uses: docker/build-push-action@v6
        with:
          context: .
          push: true
          tags: |
            praveen7dock/beatbay-backend:latest
            praveen7dock/beatbay-backend:${{ github.sha }}

      - name: Deploy through SSM
        env:
          INSTANCE_ID: ${{ vars.EC2_INSTANCE_ID }}
        run: |
          cat > deploy.sh <<'EOF'
          set -e
          cd /home/ubuntu/beatbay
          OLD=$(docker inspect -f '{{.Config.Image}}' beatbay-api 2>/dev/null || true)
          export IMAGE_TAG=${{ github.sha }}
          docker compose pull backend
          if ! docker compose up -d --wait --wait-timeout 120; then
            docker compose logs --tail=30 backend
            case "$OLD" in
              *:*) IMAGE_TAG=${OLD##*:} docker compose up -d backend ;;
            esac
            exit 1
          fi
          docker image prune -a -f --filter "until=168h"
          EOF

          PARAMS=$(jq -Rs '{commands: [.]}' deploy.sh)
          ID=$(aws ssm send-command --instance-ids "$INSTANCE_ID" \
            --document-name AWS-RunShellScript --parameters "$PARAMS" \
            --query Command.CommandId --output text)

          for i in $(seq 60); do
            sleep 5
            STATUS=$(aws ssm get-command-invocation --command-id "$ID" \
              --instance-id "$INSTANCE_ID" --query Status --output text)
            case "$STATUS" in Pending|InProgress|Delayed) ;; *) break ;; esac
          done

          aws ssm get-command-invocation --command-id "$ID" --instance-id "$INSTANCE_ID" \
            --query '[StandardOutputContent,StandardErrorContent]' --output text
          [ "$STATUS" = "Success" ]
```

A VS Code warning such as `Context access might be invalid: DOCKERHUB_USERNAME` can be ignored. The variable is created while the workflow runs.

## 7. Daily use

```bash
git checkout main && git pull
git checkout -b my-feature
git add .
git commit -m "Describe the change"
git push -u origin my-feature
```

Open a pull request, wait for `checks` to pass, then merge. Expect a short downtime during the restart.

- Add new environment variables to the EC2 `.env` **before** merging.
- Edit `compose.yaml` changes on EC2. The pipeline does not update it.

## 8. Troubleshooting

Look in **GitHub → Actions**, then **AWS → Systems Manager → Run Command**.

| Problem | Fix |
|---|---|
| `no space left on device` | Check `df -h /`, remove unused images, or enlarge the EBS volume |
| `EACCES` on logs folder | Keep the `mkdir` and `chown` line in the Dockerfile |
| `ECONNREFUSED ...6379` | Check Redis is running and the Redis address |
| `Not authorized to perform sts:AssumeRoleWithWebIdentity` | Check the trust policy |
| `AccessDeniedException` | Check the permissions policy |
| Instance not Online | Check the EC2 role, SSM agent and outbound HTTPS |

```bash
cd /home/ubuntu/beatbay
docker compose ps
docker compose logs --tail=50 backend
```

**Manual rollback** (use an older commit's full ID):

```bash
IMAGE_TAG=<commit-id> docker compose up -d backend
```

## 9. Security checklist

- [ ] Protect `main`: require a pull request and the `checks` status check
- [ ] Delete old GitHub secrets (Docker password, SSH key)
- [ ] Test Session Manager, then close port 22
- [ ] Never commit `.env`, tokens or keys
