#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
if [[ -f .env ]]; then echo '.env already exists; leaving it unchanged.'; else
  command -v openssl >/dev/null || { echo 'openssl is required'; exit 1; }
  umask 077
  cat > .env <<ENV
POSTGRES_PASSWORD=$(openssl rand -hex 16)
JWT_SECRET=$(openssl rand -hex 32)
DEMO_EMAIL=demo@bookspace.example
DEMO_PASSWORD=DemoBookspace2026!
ENV
  echo 'Generated .env with random local secrets.'
fi
if ! docker info >/dev/null 2>&1; then echo 'Open Docker Desktop and wait until its engine is running.'; exit 1; fi
docker compose up --build -d
docker compose ps
printf '\nWeb: http://localhost:3000\nSwagger: http://localhost:4000/docs/\nDemo credentials: see DEMO_EMAIL and DEMO_PASSWORD in .env\n'
