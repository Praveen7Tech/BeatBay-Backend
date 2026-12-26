<div align="center">

# BeatBay · Backend

**Listen together, manage a music catalog, and trace a play from the player to an artist’s dashboard.**

![Node.js](https://img.shields.io/badge/Node.js-24-339933?logo=nodedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-116149?logo=mongodb&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-171717?logo=socketdotio)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)
![AWS](https://img.shields.io/badge/AWS-EC2%20%2B%20S3-232F3E)

[Room demo](#private-room) · [Accounts](#demo-accounts) · [Run locally](#run-locally) · [Architecture](#architecture) · [Deployment](#deployment) · [Web client](https://github.com/Praveen7Tech/BeatBay-Client)

</div>

BeatBay is a **non-commercial learning project** inspired by Spotify’s music discovery and shared listening experience. It is independent of Spotify. Use music and artwork you own or have permission to share.

This repository powers the React client with an Express API, live rooms, background notifications and subscription workflows. Together they form a **MERN** application with MongoDB, Express, React and Node.js.

| Who | What to try |
| --- | --- |
| Visitor | Browse active releases and search the public catalog without an account. |
| Listener | Play songs, like tracks, make playlists, follow friends, join a room or explore Premium. |
| Artist | Upload tracks and artwork, publish albums, track fans and streams, and explore Stripe Connect onboarding. |
| Admin | Manage listeners, artists and releases. Review platform revenue and payout history. |

## Private Room

**One host, two guests, one queue.** Asha plays Justin Bieber’s *Sorry*, Ravi adds Ariana Grande’s *7 rings* and Nila joins partway through. Each listener keeps their own library. The room shares the listening position and queue.

[![Asha hosting Ravi and Nila with 12 songs in Up next and Friends Activity on the right](docs/images/host.png)](docs/ROOM_WALKTHROUGH.md)

**[Explore the full three-person walkthrough →](docs/ROOM_WALKTHROUGH.md)** · [Original session screenshots](docs/ROOM_WALKTHROUGH.md#original-session)

| Asha sends two invitations | Ravi accepts or declines |
| --- | --- |
| ![Two invites marked Sent](docs/images/sent.png) | ![Incoming invitation with accept and decline buttons](docs/images/ravi-accept.png) |

| Try it | What to look for |
| --- | --- |
| [Add a song](docs/images/search.png) | Search for Ariana Grande, press Enter and select **Add**. Everyone sees the updated queue. |
| [Compare Ravi’s player](docs/images/ravi-room.png) | Guests can add songs. The host controls playback and seeking. |
| [Sync Nila’s player](docs/images/nila-sync.png) | If autoplay is blocked, select **Tap to sync playback**. |
| [Go back Home](docs/images/nila-browse.png) | The active room stays visible. Personal playback remains locked. |
| [Remove a guest](docs/images/remove.png) | The host uses × under **In the room**. The × under **Up next** removes a song. |
| [Start another room](docs/images/nila-new.png) | After leaving, invite a different online friend. |

*The walkthrough pairs original session captures with staged views of the actual components. The three listeners, covers and libraries are demo data. See the [catalog references](docs/ROOM_WALKTHROUGH.md#catalog-references) for release credits.*

### Reproduce the demo

Use two separate browser profiles or devices with the [demo accounts](#demo-accounts). Have the listeners follow each other, then open **Private Room** and select **Invite**. A third listener account is optional for Nila’s perspective. [See the smaller two-listener example](docs/images/private-room.png).

### How synchronization works

```mermaid
sequenceDiagram
    participant A as Asha (host)
    participant API as Socket.IO server
    participant Cache as Redis
    participant B as Ravi (guest)
    A->>API: invite_send
    API->>Cache: Create room and store invite
    API->>B: invite_received
    B->>API: accept_invite
    API->>Cache: Update membership
    API-->>A: room_members_updated
    API-->>B: room_created
    B->>API: addTo_queue
    API->>Cache: Update queue
    API-->>A: queue_updated
    API-->>B: queue_updated
    A->>API: player_action (track, position, time)
    API->>Cache: Save playback state
    API-->>B: player_action
```

Socket.IO carries player state. Each browser loads the media itself. For a playing track, the client adds the elapsed time since the last update to the reported position. A paused track keeps its saved position. Network delay and browser autoplay rules can affect alignment.

Start with the [event registry](src/interfaces/socket/config/registerSocketHandler.ts), [room controller](src/interfaces/socket/controller/roomController.ts) and [room use cases](src/usecases/user/private-room). The client presents host controls. Before a public rollout, verify socket identity, membership and host permissions on every privileged event.

## From an upload to a notification

![BullMQ](https://img.shields.io/badge/BullMQ-Redis%20jobs-C4302B) ![Socket.IO](https://img.shields.io/badge/Socket.IO-Live%20events-111111?logo=socketdotio)

1. After a [song upload](src/usecases/artist/song/uploadSong.useCase.ts), the [queue service](src/infrastructure/services/notification/bullmq.service.repository.ts) adds a `send_to_fans` job to the Redis-backed `fan_notifications` queue. The request does not need to iterate over every follower.
2. The [BullMQ worker](src/infrastructure/workers/notification.worker.ts) streams follower IDs. It emits a Socket.IO `notification_recieved` event to each follower’s user channel and writes notifications in batches of up to 1,000, including the final partial batch.
3. Connected clients receive the live event. Stored records provide notification history. Room invites and membership events follow the [room controller](src/interfaces/socket/controller/roomController.ts) directly, separate from the fan queue.

[See the listener’s notification panel](docs/images/alerts.png) · [Explore the React client](https://github.com/Praveen7Tech/BeatBay-Client)

## Demo accounts

Open the [web client](https://github.com/Praveen7Tech/BeatBay-Client) and use the sign-in path for each role. The four accounts below are placeholders. Set up both listeners as mutual followers for the room demo.

| Role | Sign-in path | Demo email | Demo password |
| --- | --- | --- | --- |
| Listener A · host | `/login` | `<HOST_EMAIL>` | `<HOST_PASSWORD>` |
| Listener B · guest | `/login` | `<GUEST_EMAIL>` | `<GUEST_PASSWORD>` |
| Artist | `/artist/login` | `<ARTIST_EMAIL>` | `<ARTIST_PASSWORD>` |
| Admin | `/admin` | `<ADMIN_EMAIL>` | `<ADMIN_PASSWORD>` |

> [!WARNING]
> Use isolated, resettable demo accounts with fictional data and Stripe test mode. Keep real passwords out of Git. Share admin access privately or provide a restricted, read-only demo role in a sandbox.

## Run locally

Use Node.js 24, npm, a MongoDB connection and Redis. The local React client defaults to port 5173. This API uses port 5000 in the examples.

```bash
git clone https://github.com/Praveen7Tech/BeatBay-Backend.git
cd BeatBay-Backend
npm ci
```

Create a local `.env` beside `package.json`. Start with these values and configure the integrations below before running the app. Use **test** services and separate secrets for each environment.

```dotenv
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:5173
MONGO_URL=mongodb://127.0.0.1:27017/beatbay
REDIS_URL=redis://127.0.0.1:6379
```

<details>
<summary><strong>Environment variables by integration</strong></summary>

| Purpose | Names |
| --- | --- |
| Access, refresh and password reset | `JWT_TOKEN_SECRET`, `JWT_REFRESH_SECRET`, `JWT_RESET_TOKEN_SECRET` |
| Google sign-in and email verification | `GOOGLE_CLIENT_ID`, `SMTP_MAIL`, `SMTP_PASS` |
| S3 media and signed links | `S3_BUCKET`, `S3_REGION`, `S3_ACCESS_KEY`, `S3_SECRET_KEY` |
| Cloudinary images | `CLOUDINARY_NAME`, `CLOUD_API_KEY`, `CLOUD_API_SECRET` |
| Stripe platform and connected accounts | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET_PLATFORM`, `STRIPE_WEBHOOK_SECRET_CONNECT`, `DEV_COUNTRY` |

Use separate random JWT secrets. Configure Stripe test events for `POST /stripe/webhook`. The React app needs the matching public Google client ID and Stripe price IDs. Atlas Search uses the collection name as the index name. [Literal search](src/infrastructure/services/search/search.service.ts) handles unavailable indexes and empty results.

</details>

```bash
npm run dev
# In another terminal
curl "http://localhost:5000/user/catalog/songs?page=1&limit=6"
```

A new database can return an empty list. Add a release through an artist account to populate the catalog. Use a replica set or MongoDB Atlas for transaction-backed workflows. Run `npm run lint` and `npm run build` before submitting changes. `npm start` launches the compiled server.

### API boundaries

| Request | Access and response |
| --- | --- |
| `GET /user/catalog/songs` or `/user/catalog/albums` | Public. Returns `docs` with ID, title, artist name and artwork URL, plus `totalPages`. Audio URLs stay private. |
| `GET /user/auth-status` | Restores the session or returns a signed-out state. |
| `GET /user/song-details/:id` | Listener account required for playback details. |
| `POST /user/create-playlist` and `POST /user/song/track-play` | Authenticated listener actions. |
| `POST /artist/payouts/onboard` | Artist onboarding for Stripe Connect. |

Catalog filters include `q` (up to 100 characters), `id` (24 hexadecimal characters), `page` (starts at 1) and `limit` (1–24, default 12). See [HTTP routes](src/interfaces/http/routes) for the full surface.

## Artist earnings

1. **Record a play.** The personal player reports a track after its 10-second timer. The [tracking use case](src/usecases/user/plays/trachSongPlays.UseCase.ts) skips another play by the same listener for the same song within that song’s duration. Accepted plays update song, album and artist statistics.
2. **Calculate the pool.** The [monthly payout use case](src/usecases/payout/process-monthly-payout.UseCase.ts) assigns 90% of the Stripe net amount it reads to the artist pool. The remaining 10% stays outside the pool.
3. **Allocate by plays.** Each artist’s calculated share equals the pool multiplied by their fraction of recorded plays. Transfers require a connected Stripe account, payouts enabled, a qualifying amount and no existing payout history for that artist and period.
4. **Record the result.** After a transfer, the service writes payout history, allocates the artist’s amount across songs by plays and updates daily revenue analytics.

**Example** — With $1,000 in net receipts and 10,000 recorded plays, the pool is $900. An artist with 2,000 plays has a calculated share of $180. A track responsible for half that artist’s plays is attributed $90. These figures illustrate BeatBay’s test model, independent of Spotify’s royalty arrangements.

> [!IMPORTANT]
> Keep payouts in test mode. The [cron job](src/infrastructure/cron/payout.cron.ts) fires at 00:01 on the first day of the month, while the use case selects the **current** month and ends at the start of its last day. The Stripe query reads at most 100 payment intents. Before real settlement, reconcile a complete closed period, paginate payments, and make transfers retry-safe across failures and multiple workers.

## Architecture

BeatBay uses a layered Node.js service with Clean Architecture conventions. A request crosses a controller, a use case and a repository or service interface. [Awilix registrations](src/infrastructure/di) supply the concrete dependencies at runtime.

```mermaid
flowchart LR
  Web[React client] --> HTTP[Express routes]
  Web <--> WS[Socket.IO]
  HTTP --> C[Controllers]
  WS --> C
  C --> U[Use cases]
  U --> P[Repository and service contracts]
  P --> M[MongoDB via Mongoose]
  P --> R[Redis and BullMQ]
  P --> S[S3, Cloudinary and Stripe]
```

| Directory | Responsibility |
| --- | --- |
| [domain](src/domain) | Entities and repository or service contracts. |
| [application](src/application) | Use-case interfaces, data transfer objects and mapping. |
| [usecases](src/usecases) | Business decisions such as invite acceptance, play tracking and payout eligibility. |
| [interfaces](src/interfaces) | HTTP routes, middleware, controllers and socket events. |
| [infrastructure](src/infrastructure) | Database adapters, provider clients, dependency injection, workers and scheduled jobs. |

### SOLID in practice

| Principle | Example |
| --- | --- |
| Single responsibility | The room controller handles events. The leave-room use case decides whether to remove a guest or end the room. |
| Open/closed | A new storage adapter can implement the storage contract and be registered in Awilix. |
| Liskov substitution | A replacement play repository must preserve recent-play and time-range semantics. Include those cases in contract tests. |
| Interface segregation | Inviting, accepting and leaving have separate [use-case interfaces](src/application/interfaces/usecase/private-room). |
| Dependency inversion | The monthly payout use case accepts play, artist and payment interfaces through its constructor. |

## Technology and operations

| Area | Tools |
| --- | --- |
| Runtime and HTTP | Node.js, TypeScript, Express, Awilix, Zod, cookie-parser, CORS |
| Identity | bcrypt, JSON Web Tokens, Google OAuth, OTP email via Nodemailer |
| Data and live features | MongoDB, Mongoose, Atlas Search, Redis, Socket.IO |
| Media | AWS S3, AWS SDK and presigned URLs, Cloudinary, Multer |
| Payments and jobs | Stripe Checkout and Connect, webhooks, BullMQ, node-cron |
| Logs and development | Winston, daily log rotation, ESLint, nodemon, ts-node |

## Deployment

The [GitHub Actions workflow](.github/workflows/deploy.yml) checks pull requests to `main` with npm install from the lockfile, lint, tests when configured, and TypeScript compilation. There is currently no npm test script.

On a push to `main`, the workflow builds the [multi-stage Docker image](Dockerfile), publishes a commit-tagged image to Docker Hub and uses GitHub OIDC and AWS Systems Manager to deploy on EC2. [Compose](compose.yaml) starts the API and Redis, waits for health checks and the deployment script attempts to restore the prior image on failure.

Compose pulls a published API image and expects external MongoDB. Inside Compose use `REDIS_URL=redis://redis:6379`. The API binds to host loopback on port 5000. See the [deployment setup guide](CICD_SETUP.md) for AWS and GitHub configuration.

**Before scaling** — Add integration tests for room authorization and reconnects, coordinate Socket.IO broadcasts across replicas, monitor queue retries and playback drift, and reconcile payout history against Stripe. A TCP health check alone cannot confirm that a room or checkout works.
