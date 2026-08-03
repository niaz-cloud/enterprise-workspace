#!/usr/bin/env bash
#
# First-run TLS bootstrap.
#
# There is a chicken-and-egg problem: nginx refuses to start without the
# certificate files its config references, but Certbot's HTTP-01 challenge needs
# a running nginx to serve /.well-known/acme-challenge. This script breaks the
# cycle by planting a throwaway self-signed certificate, starting nginx, getting
# the real certificate, and reloading.
#
# Run once per host:  ./scripts/init-letsencrypt.sh
# Renewal afterwards is automatic (the certbot service in docker-compose.prod.yml).

set -euo pipefail

COMPOSE_FILE="docker-compose.prod.yml"
ENV_FILE="${ENV_FILE:-.env.production}"

if [ ! -f "$ENV_FILE" ]; then
  echo "ERROR: $ENV_FILE not found. Copy .env.production.example and fill it in." >&2
  exit 1
fi

# shellcheck disable=SC1090
set -a; . "./$ENV_FILE"; set +a

: "${DOMAIN:?DOMAIN must be set in $ENV_FILE}"
: "${CERTBOT_EMAIL:?CERTBOT_EMAIL must be set in $ENV_FILE (used for expiry warnings)}"

STAGING="${CERTBOT_STAGING:-0}"
compose() { docker compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" "$@"; }

echo "==> Domain:  $DOMAIN"
echo "==> Contact: $CERTBOT_EMAIL"
[ "$STAGING" != "0" ] && echo "==> Using Let's Encrypt STAGING (certificates will NOT be trusted)"

# --- 1. Render the site config -----------------------------------------------
echo "==> Rendering nginx/conf.d/app.conf for $DOMAIN"
sed "s/\${DOMAIN}/${DOMAIN}/g" nginx/conf.d/app.conf.template > nginx/conf.d/app.conf

# --- 2. Plant a placeholder certificate --------------------------------------
CERT_PATH="/etc/letsencrypt/live/$DOMAIN"
# `--entrypoint sh` with the script passed as arguments avoids nesting quotes
# inside a single --entrypoint string, which is easy to get subtly wrong.
if compose run --rm --entrypoint sh certbot -c "test -f $CERT_PATH/fullchain.pem" 2>/dev/null; then
  echo "==> Existing certificate found — skipping placeholder."
else
  echo "==> Creating temporary self-signed certificate so nginx can start"
  compose run --rm --entrypoint sh certbot -c "
    mkdir -p $CERT_PATH &&
    openssl req -x509 -nodes -newkey rsa:2048 -days 1 \
      -keyout $CERT_PATH/privkey.pem \
      -out $CERT_PATH/fullchain.pem \
      -subj '/CN=localhost' &&
    cp $CERT_PATH/fullchain.pem $CERT_PATH/chain.pem"
fi

# --- 3. Start nginx so the challenge path is reachable ------------------------
echo "==> Starting nginx"
compose up -d nginx
sleep 3

# --- 4. Replace the placeholder with a real certificate -----------------------
# Deleting first matters: certbot would otherwise treat the self-signed cert as
# an existing lineage and "renew" it instead of issuing a trusted one.
echo "==> Removing placeholder and requesting the real certificate"
compose run --rm --entrypoint sh certbot -c \
  "rm -rf /etc/letsencrypt/live/$DOMAIN /etc/letsencrypt/archive/$DOMAIN /etc/letsencrypt/renewal/$DOMAIN.conf"

STAGING_ARG=""
[ "$STAGING" != "0" ] && STAGING_ARG="--staging"

compose run --rm --entrypoint certbot certbot \
  certonly --webroot -w /var/www/certbot \
    $STAGING_ARG \
    --email "$CERTBOT_EMAIL" \
    -d "$DOMAIN" -d "www.$DOMAIN" \
    --rsa-key-size 4096 \
    --agree-tos \
    --no-eff-email \
    --non-interactive

# --- 5. Reload nginx with the real certificate --------------------------------
echo "==> Reloading nginx"
compose exec nginx nginx -s reload

echo
echo "TLS bootstrap complete for https://$DOMAIN"
echo "Renewal runs automatically twice daily via the 'certbot' service."
echo "Verify with:  curl -sSI https://$DOMAIN | head -1"
