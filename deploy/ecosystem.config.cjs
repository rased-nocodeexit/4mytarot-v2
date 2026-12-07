/**
 * PM2 process of the site (started by /usr/local/bin/4mytarot-deploy as user "tarot").
 *
 * One Node process is enough for this site and keeps memory low; cluster mode is used
 * only so that a reload starts the new process before the old one stops (no downtime).
 * The app listens on localhost only: nginx is the single way in, which is what the
 * client-IP detection and the rate limits rely on (docs/OPERATIONS.md).
 * Settings come from .env.local in the release (a link to /srv/4mytarot/shared/.env).
 */
module.exports = {
  apps: [
    {
      name: '4mytarot',
      cwd: '/srv/4mytarot/current',
      script: 'node_modules/next/dist/bin/next',
      // "localhost", not 127.0.0.1: Next turns 127.0.0.1 into localhost inside the proxy, then sees its own
      // rewrites as a foreign origin and tries to fetch them over the network (every page: 500).
      args: 'start -H localhost -p 3000',
      exec_mode: 'cluster',
      instances: 1,
      // ipv4first: "localhost" then means 127.0.0.1 (where nginx connects), not ::1.
      node_args: '--max-old-space-size=768 --dns-result-order=ipv4first',
      max_memory_restart: '1100M',
      wait_ready: false,
      listen_timeout: 60_000,
      kill_timeout: 15_000,
      env: { NODE_ENV: 'production', NEXT_TELEMETRY_DISABLED: '1' },
      out_file: '/home/tarot/.pm2/logs/4mytarot-out.log',
      error_file: '/home/tarot/.pm2/logs/4mytarot-error.log',
      merge_logs: true,
      time: true,
    },
  ],
}
