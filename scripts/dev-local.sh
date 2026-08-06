#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$ROOT_DIR"

[[ -f apps/web/.env.local || -f apps/web/.env ]] || {
  echo "Missing apps/web/.env.local. Run ./scripts/setup-local.sh first." >&2
  exit 1
}
command -v corepack >/dev/null 2>&1 || {
  echo "Corepack is required." >&2
  exit 1
}

VITE_HOST="${VITE_HOST:-127.0.0.1}"
VITE_PORT="${VITE_PORT:-5173}"
exec corepack pnpm --filter @repo/web run dev -- --host "$VITE_HOST" --port "$VITE_PORT" --strictPort
