#!/bin/sh
set -eu

dns_resolver="${NGINX_DNS_RESOLVER:-$(awk '$1 == "nameserver" { print $2; exit }' /etc/resolv.conf)}"
if [ -z "$dns_resolver" ]; then
  echo "No DNS resolver was found in /etc/resolv.conf." >&2
  exit 1
fi

export NGINX_DNS_RESOLVER="$dns_resolver"
envsubst '${NGINX_DNS_RESOLVER}' \
  < /etc/nginx/default.conf.template \
  > /etc/nginx/conf.d/default.conf

exec /docker-entrypoint.sh "$@"
