#!/bin/sh
set -e

if [ -f package-lock.json ]; then
  LOCK_HASH=$(sha256sum package-lock.json | awk '{print $1}')
  if [ ! -f node_modules/.lock-hash ] || [ "$(cat node_modules/.lock-hash)" != "$LOCK_HASH" ]; then
    echo "[entrypoint] Syncing npm dependencies..."
    npm ci
    echo "$LOCK_HASH" > node_modules/.lock-hash
  fi
fi

echo "[entrypoint] Generating Prisma client..."
npx prisma generate

echo "[entrypoint] Applying database migrations..."
npx prisma migrate deploy

echo "[entrypoint] Checking initial seed..."
USER_COUNT=$(node -e '
const { Pool } = require("pg");
(async () => {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  try {
    const res = await pool.query("SELECT COUNT(*)::int AS count FROM \"User\"");
    process.stdout.write(String(res.rows[0].count));
  } finally {
    await pool.end();
  }
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
')

if [ "$USER_COUNT" = "0" ]; then
  echo "[entrypoint] Empty database detected. Running initial seed..."
  node prisma/seed.mjs
else
  echo "[entrypoint] Database already has $USER_COUNT user(s). Skipping seed."
fi

echo "[entrypoint] Starting application..."
exec "$@"
