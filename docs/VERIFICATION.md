# Verification performed during preparation

- Node.js 22: frontend validation unit tests, 4/4 passed.
- Node syntax check: backend JavaScript modules and scripts; frontend MJS configuration/validation modules passed.
- TypeScript parser: frontend JavaScript/JSX files passed syntax transpilation checks (not a Next.js production build).
- Shell syntax: local setup script passed `bash -n`.
- Seed ISBN checksum: all 12 ISBNs passed.
- OpenAPI JSON and Compose YAML parse successfully.

Not verified here: npm dependency resolution, Prisma schema generation/migration on PostgreSQL, backend unit/integration tests, Docker image build, Next.js build, browser render or end-to-end UI. The preparation environment has no Docker/PostgreSQL and npm registry DNS failed. Lockfiles could not be generated. Complete local QA before submitting; no deployment or GitHub push was performed.
