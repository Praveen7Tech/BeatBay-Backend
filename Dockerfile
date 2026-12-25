# Stage 1: compile TypeScript
FROM node:24-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: smaller image that runs the app
FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev
COPY --from=build /app/dist ./dist
# Folder for Winston log files
# Folder your logger writes to
RUN mkdir -p dist/src/infrastructure/utils/logger/logs \
 && chown -R node:node dist/src/infrastructure/utils/logger/logs
USER node
EXPOSE 5000
CMD ["node", "dist/src/server.js"]