#!/usr/bin/env bash
set -e

echo "=== KairoEdge OJT Portal Setup (ojt.kairoedge.com) ==="

DB_NAME="kairoedge_ojt"
DB_USER="kairoedge_ojt"
DB_PASS="${OJT_DB_PASS:-KairoEdgeOjt@2026}"
ADMIN_USER="${OJT_ADMIN_USER:-admin}"
ADMIN_PASS="${OJT_ADMIN_PASS:-KairoAdmin@2026}"
JWT_SECRET="$(openssl rand -hex 32)"

# 1. Configure MySQL Database & User
sudo mysql -e "CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
sudo mysql -e "
  CREATE USER IF NOT EXISTS '${DB_USER}'@'127.0.0.1' IDENTIFIED BY '${DB_PASS}';
  ALTER USER '${DB_USER}'@'127.0.0.1' IDENTIFIED BY '${DB_PASS}';
  CREATE USER IF NOT EXISTS '${DB_USER}'@'localhost' IDENTIFIED BY '${DB_PASS}';
  ALTER USER '${DB_USER}'@'localhost' IDENTIFIED BY '${DB_PASS}';
  GRANT ALL PRIVILEGES ON \`${DB_NAME}\`.* TO '${DB_USER}'@'127.0.0.1';
  GRANT ALL PRIVILEGES ON \`${DB_NAME}\`.* TO '${DB_USER}'@'localhost';
  FLUSH PRIVILEGES;
"

# 2. Import SQL Dump if available, otherwise run Node schema+seed
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(dirname "$SCRIPT_DIR")"
CODE_DIR="${ROOT_DIR}/code"
DB_DIR="${ROOT_DIR}/database"

cat << ENV_EOF > "${CODE_DIR}/server/.env"
PORT=4005
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=${DB_USER}
DB_PASSWORD=${DB_PASS}
DB_NAME=${DB_NAME}
JWT_SECRET=${JWT_SECRET}
ADMIN_USER=${ADMIN_USER}
ADMIN_PASSWORD=${ADMIN_PASS}
CLIENT_ORIGIN=https://ojt.kairoedge.com
ENV_EOF

# 3. Install dependencies & build React client
cd "${CODE_DIR}"
npm install --prefix server
npm install --prefix client
npm run build --prefix client

# 4. Run DB setup (creates tables + seeds default data safely)
npm run setup --prefix server

# 5. Start or restart PM2
if command -v pm2 &> /dev/null; then
  pm2 delete kairoedge-ojt-api 2>/dev/null || true
  pm2 start "${CODE_DIR}/server/src/index.js" --name "kairoedge-ojt-api"
  pm2 save
fi

echo "=== Setup Complete! Backend serving built frontend at http://127.0.0.1:4005 ==="
