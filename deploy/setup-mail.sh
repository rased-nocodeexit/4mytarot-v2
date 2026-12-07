#!/usr/bin/env bash
# Own outgoing mail for the site: Postfix (send-only, reachable from this server only) with
# DKIM signing (OpenDKIM). No third-party mail service. Run as root, after setup-server.sh:
#
#   bash setup-mail.sh            install/configure, print the DNS records to add
#   bash setup-mail.sh --check    only check DNS (A, PTR, SPF, DKIM, DMARC) and the queue
#
# The site keeps using its current SMTP settings until you switch it (deploy/README.md,
# "Own mail server"): do that only when --check is green, or mails land in spam.
set -Eeuo pipefail

DOMAIN="${DOMAIN:-4mytarot.com}"
MAILHOST="${MAILHOST:-mail.$DOMAIN}"
SELECTOR="${SELECTOR:-s1}"
KEYDIR="/etc/opendkim/keys/$DOMAIN"
IP4="$(curl -fsS -4 --max-time 8 https://ifconfig.me || hostname -I | awk '{print $1}')"
export DEBIAN_FRONTEND=noninteractive

dkim_value() { # the TXT value in one line, as DNS panels want it
  sed -n '/(/,/)/p' "$KEYDIR/$SELECTOR.txt" | tr -d '\n\t' | sed -E 's/^[^(]*\(//; s/\).*$//; s/"[[:space:]]*"//g; s/^[[:space:]]*"//; s/"[[:space:]]*$//'
}

check() {
  local ok=0 a ptr spf dkim dmarc
  a="$(dig +short A "$MAILHOST" | tail -1)"
  ptr="$(dig +short -x "$IP4" | sed 's/\.$//')"
  spf="$(dig +short TXT "$DOMAIN" | grep -i 'v=spf1' || true)"
  dkim="$(dig +short TXT "$SELECTOR._domainkey.$DOMAIN" | tr -d '" ' || true)"
  dmarc="$(dig +short TXT "_dmarc.$DOMAIN" || true)"
  line() { printf '  %-5s %-6s %s\n' "$1" "$2" "$3"; [ "$1" = ok ] || ok=1; }
  echo "DNS check for mail from $DOMAIN via $MAILHOST ($IP4):"
  [ "$a" = "$IP4" ] && line ok A "$MAILHOST -> $a" || line MISSING A "$MAILHOST must point to $IP4 (now: ${a:-nothing})"
  [ "$ptr" = "$MAILHOST" ] && line ok PTR "$IP4 -> $ptr" || line MISSING PTR "reverse DNS of $IP4 must be $MAILHOST (now: ${ptr:-nothing}); set it in the hosting panel"
  if [ -z "$spf" ]; then line MISSING SPF "no SPF record"
  elif spfquery_ok "$spf"; then line ok SPF "$spf"
  else line MISSING SPF "this server is not allowed yet: $spf"; fi
  local want; want="$(dkim_value | tr -d ' ' | sed -E 's/.*p=//')"
  [ -n "$dkim" ] && [ "${dkim##*p=}" = "$want" ] && line ok DKIM "$SELECTOR._domainkey.$DOMAIN matches the key on this server" || line MISSING DKIM "$SELECTOR._domainkey.$DOMAIN is ${dkim:+different}${dkim:-not there}"
  [ -n "$dmarc" ] && line ok DMARC "$dmarc" || line MISSING DMARC "no _dmarc record"
  echo "Queue: $(postqueue -p 2>/dev/null | tail -1)"
  return $ok
}
# Allowed if the record names this IP or the mail host directly (ip4:, a:mailhost, mx is not enough here).
spfquery_ok() { echo "$1" | grep -qiE "ip4:$IP4([ /\"]|$)|a:$MAILHOST"; }

if [ "${1:-}" = "--check" ]; then check; exit $?; fi
[ "$(id -u)" = 0 ] || { echo "run as root"; exit 1; }

echo "== Postfix + OpenDKIM"
echo "postfix postfix/main_mailer_type select Internet Site" | debconf-set-selections
echo "postfix postfix/mailname string $DOMAIN" | debconf-set-selections
apt-get install -y -qq postfix opendkim opendkim-tools dnsutils >/dev/null

echo "== DKIM key ($SELECTOR._domainkey.$DOMAIN)"
install -d -o opendkim -g opendkim -m 750 /etc/opendkim "$KEYDIR"
if [ ! -f "$KEYDIR/$SELECTOR.private" ]; then
  opendkim-genkey -b 2048 -s "$SELECTOR" -d "$DOMAIN" -D "$KEYDIR"
  chown opendkim:opendkim "$KEYDIR/$SELECTOR.private" "$KEYDIR/$SELECTOR.txt"
  chmod 600 "$KEYDIR/$SELECTOR.private"
fi
cat > /etc/opendkim.conf <<EOF
# Signs outgoing mail of $DOMAIN (setup-mail.sh).
Syslog                  yes
UMask                   007
Mode                    s
Canonicalization        relaxed/simple
SubDomains              no
OversignHeaders         From
Domain                  $DOMAIN
Selector                $SELECTOR
KeyFile                 $KEYDIR/$SELECTOR.private
Socket                  inet:8891@127.0.0.1
PidFile                 /run/opendkim/opendkim.pid
UserID                  opendkim
InternalHosts           127.0.0.1, ::1, localhost
EOF

echo "== Postfix: send-only, loopback only"
postconf -e "myhostname = $MAILHOST" "mydomain = $DOMAIN" "myorigin = $DOMAIN" \
  "inet_interfaces = loopback-only" "inet_protocols = ipv4" \
  "mydestination = localhost" "mynetworks = 127.0.0.0/8" "relayhost =" \
  "smtp_helo_name = $MAILHOST" \
  "smtpd_tls_security_level = none" \
  "smtp_tls_security_level = may" "smtp_tls_loglevel = 1" \
  "smtp_tls_CApath = /etc/ssl/certs" \
  "smtp_tls_session_cache_database = btree:\${data_directory}/smtp_scache" \
  "milter_default_action = accept" "milter_protocol = 6" \
  "smtpd_milters = inet:127.0.0.1:8891" "non_smtpd_milters = inet:127.0.0.1:8891" \
  "message_size_limit = 10485760" "mailbox_size_limit = 0" \
  "maximal_queue_lifetime = 2d" "bounce_queue_lifetime = 1d" \
  "smtpd_relay_restrictions = permit_mynetworks, reject" \
  "disable_vrfy_command = yes" "smtpd_banner = \$myhostname ESMTP" \
  "notify_classes =" "biff = no"
# System mail (cron, root) goes nowhere outside: local aliases only.
systemctl enable opendkim postfix >/dev/null 2>&1
systemctl restart opendkim
systemctl restart postfix
sleep 1
ss -tlnp | grep -E ':(25|8891) ' | awk '{print "listening:", $4}'

cat <<EOF

== DNS records to add at the domain's DNS provider

1. A      mail.$DOMAIN   ->  $IP4
2. TXT    $DOMAIN  (replace the existing SPF record; keep other senders you still use as include:…)
          v=spf1 ip4:$IP4 ~all
3. TXT    $SELECTOR._domainkey.$DOMAIN
          $(dkim_value)
4. TXT    _dmarc.$DOMAIN   (already there; fine as it is, or with reports:)
          v=DMARC1; p=quarantine; adkim=r; aspf=r
5. PTR    reverse DNS of $IP4  ->  $MAILHOST     (hosting panel of the server, not the DNS zone)

Then:  bash setup-mail.sh --check
EOF
