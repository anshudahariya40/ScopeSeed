#!/bin/sh
set -eu

dns_resolver="${NGINX_DNS_RESOLVER:-$(awk '$1 == "nameserver" { print $2; exit }' /etc/resolv.conf)}"
if [ -z "$dns_resolver" ]; then
  echo "No DNS resolver was found in /etc/resolv.conf." >&2
  exit 1
fi

printf 'Using Nginx DNS resolver: %s\n' "$dns_resolver"
awk -v resolver="$dns_resolver" '
  {
    gsub(/\$\{NGINX_DNS_RESOLVER\}/, resolver)
    print
  }
' /etc/nginx/default.conf.template > /etc/nginx/conf.d/default.conf

if [ "$#" -eq 0 ]; then
  echo "No startup command supplied; starting Nginx in the foreground."
  set -- nginx -g 'daemon off;'
fi

exec /docker-entrypoint.sh "$@"
