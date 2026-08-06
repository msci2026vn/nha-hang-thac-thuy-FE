#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$ROOT_DIR"

command -v node >/dev/null 2>&1 || {
  echo "Node.js is required (>=20.19.0)." >&2
  exit 1
}
command -v corepack >/dev/null 2>&1 || {
  echo "Corepack is required. Install an official Node.js distribution that includes Corepack." >&2
  exit 1
}

node -e 'const [M,m]=process.versions.node.split(".").map(Number); if (M < 20 || (M === 20 && m < 19)) { console.error(`Node ${process.versions.node} is too old; need >=20.19.0.`); process.exit(1) }'

if corepack enable >/dev/null 2>&1; then
  echo "Corepack shims enabled."
else
  echo "Corepack could not update the system shim (often a permissions issue); using 'corepack pnpm' directly."
fi

copy_env_if_missing() {
  local app="$1" target="apps/$1/.env.local" source="apps/$1/.env.example"
  if [[ -f "$target" ]]; then
    echo "$target already exists; leaving it unchanged."
  else
    cp "$source" "$target"
    echo "Created $target from $source."
  fi
}

copy_env_if_missing web
copy_env_if_missing carbon
corepack pnpm install --frozen-lockfile

echo
echo "Local setup is ready."
echo "  Web only: corepack pnpm dev:web        (http://localhost:5173)"
echo "  Both apps: corepack pnpm dev           (web :5173, carbon :5174)"
echo "  WSL/LAN:   corepack pnpm dev:host"
echo "  Custom:    VITE_HOST=0.0.0.0 VITE_PORT=5175 ./scripts/dev-local.sh"
