#!/usr/bin/env bash
set -euo pipefail
snippet=/etc/nginx/snippets/cadro-rewrites.conf
candidate=/var/www/html/.nginx-rewrites.conf.candidate
site_config=/etc/nginx/sites-enabled/cadro
site_candidate=/var/www/html/.cadro-site.candidate
if [ ! -f "$snippet" ]; then
  echo "Active nginx snippet is missing: $snippet" >&2
  exit 1
fi
if [ ! -f "$site_config" ]; then
  echo "Active nginx site config is missing: $site_config" >&2
  exit 1
fi
backup=$(mktemp /etc/nginx/snippets/cadro-rewrites.conf.backup.XXXXXX)
site_backup=$(mktemp /etc/nginx/sites-enabled/cadro.backup.XXXXXX)
cp -a "$snippet" "$backup"
cp -a "$site_config" "$site_backup"
cp /var/www/html/nginx-rewrites.conf "$candidate"
python3 - "$site_config" "$site_candidate" <<'PY'
import pathlib
import sys

source = pathlib.Path(sys.argv[1])
target = pathlib.Path(sys.argv[2])
text = source.read_text()
old = 'script-src \'self\' \'unsafe-inline\';'
new = "script-src 'self' 'unsafe-inline' https://www.clarity.ms https://scripts.clarity.ms;"
if old not in text:
    raise SystemExit('Expected CSP script-src directive was not found')
text = text.replace(old, new, 1)
old_connect = "connect-src 'self';"
new_connect = "connect-src 'self' https://www.clarity.ms https://*.clarity.ms;"
if old_connect not in text:
    raise SystemExit('Expected CSP connect-src directive was not found')
text = text.replace(old_connect, new_connect, 1)
target.write_text(text)
PY
restore() {
  cp "$backup" "$snippet"
  cp "$site_backup" "$site_config"
  rm -f "$candidate"
  rm -f "$site_candidate"
}
trap restore ERR EXIT
cp "$candidate" "$snippet"
cp "$site_candidate" "$site_config"
nginx -t
systemctl reload nginx
systemctl is-active --quiet nginx
trap - ERR EXIT
rm -f "$candidate"
rm -f "$site_candidate"
