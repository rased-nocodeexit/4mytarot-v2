#!/usr/bin/env bash
# One-time provisioning of an empty Ubuntu 24.04 or 26.04 server for 4mytarot v2:
# Node 24 + PM2, nginx, Let's Encrypt, MongoDB Community (localhost only, with
# authentication), swap, firewall, automatic security updates.
#
# Run as root from a copy of this folder:   bash setup-server.sh
# Safe to run again: every step checks what is already there. It never overwrites
# /srv/4mytarot/shared/.env or existing database users.
#
# Sized for a small server: MongoDB cache capped, one Node process with a capped heap,
# nginx serves the static files, swap covers the build.
set -Eeuo pipefail

DOMAIN="${DOMAIN:-4mytarot.com}"
APP=/srv/4mytarot
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
export DEBIAN_FRONTEND=noninteractive

step() { printf '\n== %s\n' "$*"; }
rand() { openssl rand -base64 "$1" | tr -d '\n=+/' | cut -c1-"$2"; }

[ "$(id -u)" = 0 ] || { echo "run as root"; exit 1; }
. /etc/os-release
case "$VERSION_CODENAME" in noble|resolute) ;; *) echo "warning: tested on Ubuntu 24.04 and 26.04, this is $PRETTY_NAME" ;; esac

step "Base packages, time zone UTC (the job schedule is in UTC)"
timedatectl set-timezone Etc/UTC
apt-get update -qq
apt-get install -y -qq ca-certificates curl gnupg ufw fail2ban unattended-upgrades logrotate nginx libnginx-mod-http-brotli-filter libnginx-mod-http-geoip2 mmdb-bin certbot openssl git >/dev/null
systemctl enable --now fail2ban unattended-upgrades >/dev/null

step "Swap (4 GB): the build needs more memory than the running site"
if ! swapon --show | grep -q /swapfile; then
  fallocate -l 4G /swapfile && chmod 600 /swapfile && mkswap /swapfile >/dev/null && swapon /swapfile
  grep -q '^/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi
printf 'vm.swappiness=10\nvm.max_map_count=1677720\n' > /etc/sysctl.d/60-4mytarot.conf
sysctl -q --system

step "Firewall: SSH, HTTP, HTTPS only"
ufw allow OpenSSH >/dev/null
ufw allow 80/tcp >/dev/null
ufw allow 443/tcp >/dev/null
ufw --force enable >/dev/null

step "Node 24"
if ! node -v 2>/dev/null | grep -q '^v24\.'; then
  curl -fsSL https://deb.nodesource.com/gpgkey/nodesource-repo.gpg.key | gpg --dearmor --yes -o /usr/share/keyrings/nodesource.gpg
  echo "deb [signed-by=/usr/share/keyrings/nodesource.gpg] https://deb.nodesource.com/node_24.x nodistro main" > /etc/apt/sources.list.d/nodesource.list
  apt-get update -qq && apt-get install -y -qq nodejs >/dev/null
fi
command -v pm2 >/dev/null || npm install -g --no-audit --no-fund --loglevel=error pm2 >/dev/null
node -v   # (pm2 is not called here: as root it would start a root daemon)

# MongoDB publishes server packages per Ubuntu release: 8.0 for 24.04, 9.0 for 26.04.
MONGO_SERIES="${MONGO_SERIES:-$([ "$VERSION_CODENAME" = noble ] && echo 8.0 || echo 9.0)}"
step "MongoDB Community $MONGO_SERIES"
if ! command -v mongod >/dev/null; then
  # The signing key is named after the series up to 8.0 (server-8.0.asc) and after the major from 9 on (server-9.asc).
  case "$MONGO_SERIES" in 8.*|7.*) mongo_key="$MONGO_SERIES" ;; *) mongo_key="${MONGO_SERIES%%.*}" ;; esac
  curl -fsSL "https://www.mongodb.org/static/pgp/server-$mongo_key.asc" | gpg --dearmor --yes -o /usr/share/keyrings/mongodb-server-$MONGO_SERIES.gpg
  echo "deb [arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-$MONGO_SERIES.gpg] https://repo.mongodb.org/apt/ubuntu $VERSION_CODENAME/mongodb-org/$MONGO_SERIES multiverse" > /etc/apt/sources.list.d/mongodb-org.list
  apt-get update -qq && apt-get install -y -qq mongodb-org >/dev/null
fi
systemctl enable --now mongod >/dev/null
for _ in $(seq 30); do mongosh --quiet --eval 'db.runCommand({ping:1}).ok' >/dev/null 2>&1 && break; sleep 1; done

SECRETS=/root/.4mytarot-mongo
if [ ! -f "$SECRETS" ]; then
  # First run: authentication is still off, so the users can be created over localhost.
  ADMIN_PW="$(rand 36 40)"; APP_PW="$(rand 36 40)"
  mongosh --quiet admin --eval "db.createUser({user:'admin',pwd:'$ADMIN_PW',roles:['root']})" >/dev/null
  mongosh --quiet admin --eval "db.getSiblingDB('4mytarot').createUser({user:'tarot_app',pwd:'$APP_PW',roles:[{role:'readWrite',db:'4mytarot'},{role:'dbAdmin',db:'4mytarot'}]})" >/dev/null
  umask 077
  printf 'MONGO_ADMIN_URI="mongodb://admin:%s@127.0.0.1:27017/?authSource=admin"\nMONGO_APP_URI="mongodb://tarot_app:%s@127.0.0.1:27017/4mytarot?authSource=4mytarot"\n' "$ADMIN_PW" "$APP_PW" > "$SECRETS"
  umask 022
fi
. "$SECRETS"
# Localhost only, authentication on, cache capped at 0.5 GB (the default would take half the RAM).
cat > /etc/mongod.conf <<'EOF'
storage:
  dbPath: /var/lib/mongodb
  wiredTiger:
    engineConfig:
      cacheSizeGB: 0.5
systemLog:
  destination: file
  logAppend: true
  logRotate: reopen
  path: /var/log/mongodb/mongod.log
net:
  port: 27017
  bindIp: 127.0.0.1
processManagement:
  timeZoneInfo: /usr/share/zoneinfo
security:
  authorization: enabled
EOF
systemctl restart mongod
for _ in $(seq 30); do mongosh --quiet "$MONGO_ADMIN_URI" --eval 'db.runCommand({ping:1}).ok' >/dev/null 2>&1 && break; sleep 1; done
mongosh --quiet "$MONGO_ADMIN_URI" --eval 'print("mongod", db.version(), "auth ok")'

step "App user and folders"
id tarot >/dev/null 2>&1 || useradd --create-home --shell /bin/bash tarot
usermod -aG tarot www-data   # nginx reads the static files of the build
install -d -o tarot -g tarot -m 750 "$APP" "$APP/releases" "$APP/shared" "$APP/shared/data" "$APP/shared/static"
install -d -o tarot -g tarot -m 700 /home/tarot/.ssh
touch /home/tarot/.ssh/authorized_keys && chown tarot:tarot /home/tarot/.ssh/authorized_keys && chmod 600 /home/tarot/.ssh/authorized_keys

if [ ! -f "$APP/shared/.env" ]; then
  umask 077
  cat > "$APP/shared/.env" <<EOF
# Production settings of 4mytarot v2. Read by the build, the running site and the scripts.
# Keep values on one line; quote values that contain spaces.
SITE_URL=https://$DOMAIN
SITE_ENV=production
MONGODB_URI=$MONGO_APP_URI
MONGODB_DB=4mytarot
# Uploaded files (media, e-mail assets, credit notes); kept across deploys.
STORAGE_DIR=$APP/shared/data/storage
# Never change these three after launch (encrypted settings, hashed IPs).
SETTINGS_ENCRYPTION_KEY=$(openssl rand -base64 32)
RATE_LIMIT_SALT=$(rand 48 48)
CRON_SECRET=$(rand 48 48)
# Stable key for server actions: without it every build gets a new one.
NEXT_SERVER_ACTIONS_ENCRYPTION_KEY=$(openssl rand -base64 32)
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
SMTP_HOST=127.0.0.1
SMTP_PORT=25
SMTP_USER=
SMTP_PASS=
SMTP_FROM="4mytarot <noreply@$DOMAIN>"
ALERT_EMAIL=
GEMINI_API_KEY=
NEXT_PUBLIC_ANALYTICS=on
NEXT_PUBLIC_GA4_ID=G-FMWJC513L1
NEXT_PUBLIC_GTM_ID=GTM-MPJ2DFT3
INDEXNOW_KEY=ed91499583f263e763283fe21808392b
SITEMAP_HEALTH_BASE_URL=http://localhost:3000
NEXT_TELEMETRY_DISABLED=1
EOF
  umask 022
  chown tarot:tarot "$APP/shared/.env"
fi

step "Deploy, job and backup commands"
install -m 755 "$HERE/bin/4mytarot-deploy" "$HERE/bin/4mytarot-cron" "$HERE/bin/4mytarot-backup" "$HERE/bin/4mytarot-cache-clear" "$HERE/bin/4mytarot-geoip-update" /usr/local/bin/
# The deploy user may empty nginx's page cache, and nothing else, as root.
echo 'tarot ALL=(root) NOPASSWD: /usr/local/bin/4mytarot-cache-clear' > /etc/sudoers.d/4mytarot
chmod 440 /etc/sudoers.d/4mytarot
visudo -cf /etc/sudoers.d/4mytarot >/dev/null
install -m 644 "$HERE/cron.d-4mytarot" /etc/cron.d/4mytarot
install -m 644 "$HERE/logrotate-4mytarot" /etc/logrotate.d/4mytarot
install -d -m 700 /var/backups/4mytarot
touch /var/log/4mytarot-cron.log && chown tarot:adm /var/log/4mytarot-cron.log && chmod 640 /var/log/4mytarot-cron.log

step "PM2 at boot (as user tarot)"
env PATH="$PATH" pm2 startup systemd -u tarot --hp /home/tarot >/dev/null
systemctl enable pm2-tarot >/dev/null 2>&1 || true

step "nginx"
install -d -m 755 /var/www/letsencrypt
install -d -o www-data -g www-data -m 700 /var/cache/nginx/4mytarot   # page cache (00-4mytarot-limits.conf)
rm -f /etc/nginx/sites-enabled/default
install -m 644 "$HERE/nginx/4mytarot-common.conf" /etc/nginx/snippets/4mytarot-common.conf
install -m 644 "$HERE/nginx/4mytarot-tls.conf" /etc/nginx/snippets/4mytarot-tls.conf
install -m 644 "$HERE/nginx/00-4mytarot-limits.conf" /etc/nginx/conf.d/00-4mytarot-limits.conf
install -m 644 "$HERE/nginx/01-4mytarot-geoip.conf" /etc/nginx/conf.d/01-4mytarot-geoip.conf
# Country database for the visitor statistics (DB-IP Lite), then monthly on the 5th.
[ -s /var/lib/4mytarot/geoip/dbip-country-lite.mmdb ] || /usr/local/bin/4mytarot-geoip-update
echo '17 4 5 * * root /usr/local/bin/4mytarot-geoip-update >/dev/null 2>&1' > /etc/cron.d/4mytarot-geoip
if [ -f "/etc/letsencrypt/live/$DOMAIN/fullchain.pem" ]; then
  sed "s/__DOMAIN__/$DOMAIN/g" "$HERE/nginx/4mytarot.conf" > /etc/nginx/sites-available/4mytarot
else
  # No certificate yet: plain HTTP, enough for the Let's Encrypt check. Run certificates below.
  sed "s/__DOMAIN__/$DOMAIN/g" "$HERE/nginx/4mytarot-bootstrap.conf" > /etc/nginx/sites-available/4mytarot
fi
ln -sfn /etc/nginx/sites-available/4mytarot /etc/nginx/sites-enabled/4mytarot
# server_tokens is set in nginx.conf on some releases and commented out on others.
sed -i -E 's/^[[:space:]]*#?[[:space:]]*server_tokens [a-z]+;.*/\tserver_tokens off;/' /etc/nginx/nginx.conf
nginx -t
systemctl enable nginx >/dev/null
systemctl reload nginx || systemctl restart nginx

step "Certificate (Let's Encrypt)"
if [ ! -f "/etc/letsencrypt/live/$DOMAIN/fullchain.pem" ]; then
  # LE_EMAIL=you@example.com gets expiry warnings from Let's Encrypt; without it none are
  # sent (renewal is automatic either way: certbot.timer).
  if [ -n "${LE_EMAIL:-}" ]; then le_account=(--email "$LE_EMAIL"); else le_account=(--register-unsafely-without-email); fi
  if certbot certonly --webroot -w /var/www/letsencrypt -d "$DOMAIN" -d "www.$DOMAIN" \
      --non-interactive --agree-tos "${le_account[@]}" \
      --deploy-hook "systemctl reload nginx"; then
    sed "s/__DOMAIN__/$DOMAIN/g" "$HERE/nginx/4mytarot.conf" > /etc/nginx/sites-available/4mytarot
    nginx -t
    systemctl reload nginx
  else
    echo "!! No certificate: do $DOMAIN and www.$DOMAIN point to this server? Fix DNS and run this script again."
  fi
fi

step "Done"
echo "Settings:  $APP/shared/.env (fill in Stripe, Gemini; mail goes through the server's own Postfix, see setup-mail.sh)"
echo "Deploy:    git archive --format=tar.gz HEAD | ssh tarot@<server>   (see deploy/README.md)"
