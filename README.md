# Parcel Platform

A pnpm workspace for a real-time parcel-delivery service. It contains a hardened Express API and an Expo SDK 55 mobile client; neither contains seeded accounts or mock transport layers.

## Run locally

1. Copy `.env.example` to `apps/api/.env` and supply production-grade secrets and a Supabase Postgres connection string.
2. Start Postgres-compatible Supabase and Redis, then run `pnpm --filter @parcel/api db:push`.
3. Run `pnpm dev:api` and, in another terminal, `pnpm dev:mobile`.

The API is available at `/api/v1`; its authenticated endpoints require a Bearer access token. See [docs/architecture.md](docs/architecture.md) for operational and security details.
