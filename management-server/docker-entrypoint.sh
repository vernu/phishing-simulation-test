#!/bin/sh
set -e

# Wait for MongoDB to be ready
echo "Waiting for MongoDB to be ready..."
until nc -z mongodb 27017; do
  echo "MongoDB is unavailable - sleeping"
  sleep 1
done

echo "MongoDB is up - executing seed script..."

# Run seed script (ts-node is available since we install all deps for build)
pnpm seed || echo "Seed script completed (may have skipped if data exists)"

echo "Starting management server..."

# Start the production server
exec pnpm start:prod
