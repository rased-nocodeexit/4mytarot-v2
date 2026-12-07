# Server setup and deployment (PM2 + nginx + Let's Encrypt + MongoDB Community)

One Ubuntu LTS server (24.04 or 26.04), no Docker. Sized to run in little memory:

| Part | How it runs | Memory |
|---|---|---|
| nginx | TLS, redirects, static build files from disk, basic request limits | ~20 MB |
| Next.js (`next start`) | one PM2 process as user `tarot`, on `localhost:3000` only, heap capped at 768 MB | 250–500 MB |
| MongoDB Community (8.0 on Ubuntu 24.04, 9.0 on 26.04) | `127.0.0.1:27017` only, authentication on, cache capped at 0.5 GB | 300–700 MB |
| Build (only during a deploy) | 6 workers, heap capped at 3 GB, 4 GB swap as reserve | up to ~3 GB for a few minutes |

2 GB of RAM carries the running site; 4 GB or more makes builds comfortable.

## Layout on the server

```
/srv/4mytarot/
  current -> releases/<newest>      what PM2 runs
  releases/<date-time>/             the last 3 builds
  shared/.env                       all settings and secrets (owner tarot, mode 600)
  shared/data/storage/              uploaded files (STORAGE_DIR)
  shared/static/                    hashed build files of every release, served by nginx
/usr/local/bin/4mytarot-deploy      build + switch + health check + rollback
/usr/local/bin/4mytarot-cron        runs one scheduled job
/usr/local/bin/4mytarot-backup      nightly database + files backup
/etc/cron.d/4mytarot                job schedule (UTC) and the backup
/root/.4mytarot-mongo               database admin and app connection strings (root only)
/var/backups/4mytarot/              14 days of backups
```

## First setup of an empty server

```sh
scp -r deploy root@SERVER:/root/4mytarot-deploy
ssh root@SERVER 'bash /root/4mytarot-deploy/setup-server.sh'      # LE_EMAIL=… for expiry mails
```

The domain (and `www.`) must point to the server before this, for the certificate. Then fill
in `/srv/4mytarot/shared/.env` (Stripe, SMTP, Gemini), load the content into the database and
deploy once by hand:

```sh
git archive --format=tar.gz HEAD | ssh root@SERVER 'sudo -u tarot -H /usr/local/bin/4mytarot-deploy'
```

After a change in `deploy/` (nginx, cron, scripts) copy the folder again and rerun
`setup-server.sh`; it only replaces its own files.

## Automatic deployment (GitHub Actions)

`.github/workflows/ci.yml`: every push to `main` runs type check, lint, tests and a build. Only
when all pass, the `deploy` job sends the code to the server, where it is built against the
production database and switched over. The old release serves until the new one answers the
health check; if the build or the check fails, nothing changes and the workflow is red.

Repository secrets (Settings → Secrets and variables → Actions):

| Secret | Value |
|---|---|
| `DEPLOY_SSH_KEY` | private key whose public half is in `/home/tarot/.ssh/authorized_keys` |
| `DEPLOY_HOST` | server address |
| `DEPLOY_KNOWN_HOSTS` | output of `ssh-keyscan -t ed25519 SERVER` |

The key can do exactly one thing. Its line in `authorized_keys` is

```
command="/usr/local/bin/4mytarot-deploy",restrict ssh-ed25519 AAAA… github-actions-deploy
```

so it cannot open a shell; it can only hand a release to the deploy command (which runs as
`tarot`, without sudo).

## Everyday commands

```sh
sudo -u tarot -H pm2 status                       # is it running, memory, restarts
sudo -u tarot -H pm2 logs 4mytarot --lines 100    # application log
sudo -u tarot -H 4mytarot-deploy --rollback       # back to the previous release
sudo -u tarot -H 4mytarot-cron sitemap-health-check          # run a job now
tail /var/log/4mytarot-cron.log                   # failed jobs
nginx -t && systemctl reload nginx
certbot renew --dry-run                           # renewal runs by itself (certbot.timer)
cd /srv/4mytarot/current && sudo -u tarot node scripts/ops/admin-2fa-reset.mjs --email=…
```

Changing a setting: edit `/srv/4mytarot/shared/.env`, then `sudo -u tarot -H env -i HOME=/home/tarot PATH="$PATH" pm2 reload 4mytarot`
(the empty environment matters: a setting that reaches PM2 itself would override the file from then on).
`NEXT_PUBLIC_*`, `SITE_URL` and `SITE_ENV` are built into the pages: those need a new deploy.

## Own mail server (no third-party mail service)

`setup-mail.sh` installs Postfix (send-only, listening on `127.0.0.1:25` only) and OpenDKIM,
which signs every mail of the domain. Nothing is reachable from outside; the site hands its
mails (order confirmations, password resets, contact form) to Postfix on localhost and
Postfix delivers them directly to the recipients' mail servers.

```sh
bash /root/4mytarot-deploy/setup-mail.sh            # install, prints the DNS records
bash /root/4mytarot-deploy/setup-mail.sh --check    # are the DNS records in place?
```

Other mail servers accept the mails only when these records exist:

| Record | Name | Value |
|---|---|---|
| A | `mail.4mytarot.com` | the server's IP |
| TXT (SPF) | `4mytarot.com` | `v=spf1 ip4:<server IP> ~all` (keep `include:…` of senders still in use) |
| TXT (DKIM) | `s1._domainkey.4mytarot.com` | printed by `setup-mail.sh` |
| TXT (DMARC) | `_dmarc.4mytarot.com` | `v=DMARC1; p=quarantine; adkim=r; aspf=r` |
| PTR | reverse DNS of the server's IP | `mail.4mytarot.com` (set in the hosting panel, not in the zone) |

When `--check` is all `ok`, switch the site over in `/srv/4mytarot/shared/.env`:

```
SMTP_HOST=127.0.0.1
SMTP_PORT=25
SMTP_USER=
SMTP_PASS=
```

then reload as above and send a test mail from
`/admin/settings/`. SMTP settings saved in the admin override the file: clear them there too.
Before the records are in place, mails from this server land in spam or are refused.

```sh
postqueue -p                         # mails waiting (should be empty)
journalctl -u postfix -n 50          # delivery log: status=sent / bounced / deferred
```

Receiving mail (mailboxes such as `kontakt@`) is not part of this: the MX record keeps
pointing to the mailbox provider.

## Security notes

- Only ports 22, 80 and 443 are open (ufw). The app and MongoDB listen on localhost.
- nginx overwrites `X-Forwarded-For` with the address it saw; the app trusts only that
  (`TRUSTED_IP_HEADER` stays empty). Check on `/admin/security/` that it shows your public IP.
- `/api/cron/*` is closed from outside; jobs are called on localhost.
- SSH: keys only is recommended (`PasswordAuthentication no`); fail2ban blocks repeated failures.
- Security updates install themselves (unattended-upgrades).
- Backups stay on the same server. Copy `/var/backups/4mytarot/` to another place regularly
  (they contain personal data: keep them private).
