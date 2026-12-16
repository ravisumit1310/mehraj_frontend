#!/usr/bin/env bash
#Added by Sumit K || 2026-12-06 || CI deployment
set -euo pipefail

archive="${1:?release archive required}"
release_id="${2:?release id required}"
[[ "$release_id" =~ ^[a-f0-9]{40}-[0-9]+$ ]] || { echo 'Invalid release id' >&2; exit 1; }

base=/var/www/mehraaj-frontend
service=mehraaj-frontend.service
health_url=http://127.0.0.1:3000/
release="$base/releases/$release_id"
[[ -f "$archive" && -L "$base/current" && ! -e "$release" ]] || { echo 'Release preflight failed' >&2; exit 1; }
previous="$(readlink -f "$base/current")"
[[ "$previous" == "$base/releases/"* ]] || { echo 'Current release is outside releases directory' >&2; exit 1; }

stage="$(mktemp -d "$base/releases/.incoming.XXXXXXXX")"
trap 'rm -rf -- "$stage"; rm -f -- "$archive" "$0"' EXIT
tar -xzf "$archive" -C "$stage"
[[ -f "$stage/server.js" ]] || { echo 'Missing server.js' >&2; exit 1; }
chmod -R a+rX "$stage"
mkdir -p "$stage/.next/cache"
chgrp -R www-data "$stage/.next/cache"
chmod -R g+rwX "$stage/.next/cache"
chmod g+s "$stage/.next/cache"
mv "$stage" "$release"

switch_to() {
  ln -s "$1" "$base/.current.$$.new"
  mv -Tf "$base/.current.$$.new" "$base/current"
}

switch_to "$release"
if sudo -n /usr/bin/systemctl restart "$service"; then
  for attempt in {1..30}; do
    if curl -fsS --max-time 3 "$health_url" >/dev/null; then
      echo "Frontend release $release_id is healthy"
      exit 0
    fi
    sleep 2
  done
fi

echo 'Frontend health check failed; restoring previous release' >&2
switch_to "$previous"
sudo -n /usr/bin/systemctl restart "$service"
exit 1
