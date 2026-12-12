# Deploying KairoEdge OJT Portal to `ojt.kairoedge.com`

This repository separates **Database (`database/`)** and **Application Code (`code/`)** so you can host it cleanly on a dedicated subdomain (`ojt.kairoedge.com`) without affecting your main `kairoedge.com` website.

## Folder Structure

- `database/schema.sql` — MySQL schema (`kairoedge_ojt`)
- `database/seed.sql` — Initial seed SQL (5 Career Domains, 4 Fee Plans, Site Settings)
- `code/server/` — Node.js + Express REST API (`PORT=5001`, also serves `code/client/dist` in production)
- `code/client/` — React + TypeScript + Vite frontend
- `deploy/nginx-ojt.kairoedge.com.conf` — Nginx reverse proxy config for `ojt.kairoedge.com`
- `deploy/setup-server.sh` — Automated Linux/Ubuntu VPS setup script

---

## Step-by-Step Deployment Guide (`ojt.kairoedge.com`)

### Step 1: Point DNS Subdomain to Your Server IP
In your domain registrar / DNS provider (GoDaddy, Cloudflare, Hostinger, Route53, etc.):
- **Type:** `A`
- **Host / Name:** `ojt`
- **Value / Points to:** `<YOUR_SERVER_PUBLIC_IP>`
- **TTL:** Auto / 300s

*(Wait 2–5 minutes and verify with `ping ojt.kairoedge.com`.)*

---

### Step 2: Clone Repository on Your Server
SSH into your Ubuntu/Linux VPS:
```bash
sudo mkdir -p /var/www/kairoedge-ojt
sudo chown -R $USER:$USER /var/www/kairoedge-ojt
git clone https://github.com/ChetanMuli/kairoedge-ojt.git /var/www/kairoedge-ojt
cd /var/www/kairoedge-ojt
```

---

### Step 3: Create & Import New MySQL Database (`kairoedge_ojt`)
Option A — Import the SQL files directly:
```bash
sudo mysql < /var/www/kairoedge-ojt/database/schema.sql
sudo mysql kairoedge_ojt < /var/www/kairoedge-ojt/database/seed.sql
```
*(Or Option B — run `bash deploy/setup-server.sh`, which creates the MySQL database & user, `.env`, installs dependencies, builds React, runs `setup.js` [including default admin], and starts PM2 automatically!)*

---

### Step 4: Configure `code/server/.env`
Create `/var/www/kairoedge-ojt/code/server/.env`:
```env
PORT=5001
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=kairoedge_ojt
DB_PASSWORD=YourStrongDbPassword!
DB_NAME=kairoedge_ojt
JWT_SECRET=generate-a-long-random-64-char-secret
ADMIN_USER=admin
ADMIN_PASSWORD=YourStrongAdminPassword!
CLIENT_ORIGIN=https://ojt.kairoedge.com
```

---

### Step 5: Install, Build & Start with PM2
```bash
cd /var/www/kairoedge-ojt/code
npm install --prefix server
npm install --prefix client
npm run build --prefix client
npm run setup --prefix server

# Start single Node process (serves both /api/* and built React client/dist)
pm2 start /var/www/kairoedge-ojt/code/server/src/index.js --name "kairoedge-ojt-api"
pm2 save
```
Verify locally on server:
```bash
curl http://127.0.0.1:5001/api/health
# Expected: {"ok":true,"service":"kairoedge-ojt-api","db":"connected"}
```

---

### Step 6: Configure Nginx for `ojt.kairoedge.com`
```bash
sudo cp /var/www/kairoedge-ojt/deploy/nginx-ojt.kairoedge.com.conf /etc/nginx/sites-available/ojt.kairoedge.com
sudo ln -s /etc/nginx/sites-available/ojt.kairoedge.com /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

---

### Step 7: Enable Free HTTPS SSL (Certbot)
```bash
sudo apt update && sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d ojt.kairoedge.com
```

Your OJT Portal is now live:
- **Public Site:** `https://ojt.kairoedge.com/`
- **Admin Panel:** `https://ojt.kairoedge.com/admin`
