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
import re
import sys

source = pathlib.Path(sys.argv[1])
target = pathlib.Path(sys.argv[2])
text = source.read_text()

def extend_csp_directive(text, directive, sources):
  pattern = re.compile(rf"({directive}\s+[^;\"']*(?:'[^']*'[^;\"']*)*)(;)")
  match = pattern.search(text)
  if not match:
    raise SystemExit(f'Expected CSP {directive} directive was not found')
  current = match.group(1)
  additions = [source for source in sources if source not in current]
  if not additions:
    return text
  replacement = f"{current} {' '.join(additions)}{match.group(2)}"
  return text[:match.start()] + replacement + text[match.end():]

text = extend_csp_directive(
  text,
  'script-src',
  ["https://cdn.paddle.com", "https://www.clarity.ms", "https://scripts.clarity.ms"],
)
text = extend_csp_directive(
  text,
  'connect-src',
  ["https://api.cadro.io", "https://www.clarity.ms", "https://*.clarity.ms"],
)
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
