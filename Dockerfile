# syntax=docker/dockerfile:1

# 1. Build frontend assets (React + Inertia + Tailwind v4 via Vite Plus)
FROM node:22-slim AS frontend
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY resources ./resources
COPY public ./public
COPY vite.config.* tsconfig.json ./
RUN npm run build

# 2. Compile Rust backend binary
FROM rust:slim-bookworm AS backend
WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    pkg-config \
    libssl-dev \
    && rm -rf /var/lib/apt/lists/*

COPY Cargo.toml Cargo.lock build.rs ./
COPY .cargo ./.cargo
COPY src ./src
COPY database ./database
COPY --from=frontend /app/public ./public

RUN cargo build --release

# 3. Minimal production runtime
FROM debian:bookworm-slim AS runtime
WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates \
    libssl3 \
    && rm -rf /var/lib/apt/lists/*

COPY --from=backend /app/target/release/lararust /app/lararust
COPY --from=frontend /app/public /app/public
COPY resources/views /app/resources/views
COPY database /app/database

RUN mkdir -p /app/storage/app /app/storage/logs /app/storage/framework

ENV APP_ENV=production
ENV APP_DEBUG=false
ENV PORT=8000

EXPOSE 8000

CMD ["sh", "-c", "mkdir -p storage/app storage/logs storage/framework && ./lararust migrate --no-interaction && exec ./lararust serve --host 0.0.0.0 --port ${PORT:-8000}"]
