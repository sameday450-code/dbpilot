# API

The versioned REST API lives at `/api/v1`. Run `pnpm db:generate` after editing `src/db/schema.ts`, review the generated SQL, and apply it through the release pipeline. The API intentionally makes no outbound pricing, mapping, payment, or identity requests without a configured provider adapter.
