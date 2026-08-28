# Architecture and operations

## Trust boundaries

The mobile client keeps only session tokens in Expo SecureStore. Access tokens are short-lived; refresh tokens are opaque JWTs, persisted as SHA-256 hashes, rotated on every refresh, and individually revocable. The API validates every body with Zod, uses parameterized Drizzle queries, applies Helmet, compression, CORS allow-listing, and API rate limits before routes.

## Data and realtime

Supabase Postgres is the system of record. Drizzle owns the relational schema and migrations; Redis/BullMQ are used for asynchronous, retryable jobs. Socket.IO authenticates the same access token as REST and authorizes trip rooms from database membership. Courier location writes remain server-authoritative and are retained in `location_history`; a stale position is explicitly surfaced rather than invented.

## Deployment

Set all required environment variables in a secrets manager, run `pnpm --filter @parcel/api build`, and deploy `apps/api/Dockerfile` behind TLS termination. Use managed Supabase Postgres and managed Redis with private networking. Run database migrations in a one-off release job, horizontally scale stateless API replicas, and use a Socket.IO Redis adapter before running more than one realtime instance.

## External providers

Google OAuth, routing/geocoding, Cloudinary, payment processors, and email/SMS providers are adapter boundaries. Enable an adapter only after its credentials and webhook verification are configured; the application never substitutes fabricated results when an integration is unavailable.
