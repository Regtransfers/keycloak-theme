#!/usr/bin/env bash
# Tests a built release image the way Keycloak uses it: runs it as the init container does, starts a
# real Keycloak on the jars it copied, and runs the Keycloak browser tests against that.
#
#   scripts/verify-image.sh <release-image> <e2e-image>
#
# <e2e-image> is this repo's Dockerfile built with --target e2e. No port is published, so several runs
# can share one machine.
set -euo pipefail

release_image="${1:-}"
e2e_image="${2:-}"
keycloak_image="${KEYCLOAK_IMAGE:-quay.io/keycloak/keycloak:26.8.2}"
ready_timeout="${READY_TIMEOUT:-300}"
here="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
name="keycloak-theme-verify-$$-$RANDOM"

if [ -z "$release_image" ] || [ -z "$e2e_image" ]; then
  echo "usage: verify-image.sh <release-image> <e2e-image>" >&2
  exit 2
fi

fail() {
  echo "ERROR: $1" >&2
  docker logs --tail 200 "$name" 2>&1 || true
  exit 1
}

cleanup() {
  docker rm --force --volumes "$name" >/dev/null 2>&1 || true
  docker volume rm --force "$name" >/dev/null 2>&1 || true
}
trap cleanup EXIT

docker volume create "$name" >/dev/null
# An emptyDir is writable by every user; a new Docker volume is not.
docker run --rm --user 0 --volume "$name:/theme" "$release_image" chmod 0777 /theme
echo "Jars the init container copies:"
docker run --rm --volume "$name:/theme" "$release_image"

for jar in keycloak-theme.jar regtransfers-keycloak-provider.jar keycloak-magic-link.jar; do
  docker run --rm --volume "$name:/theme:ro" "$release_image" test -s "/theme/$jar" \
    || fail "$jar is missing from the image"
done

# Production mode, as in .github/workflows/verify.yml, which explains each setting.
docker create --name "$name" \
  --env KC_BOOTSTRAP_ADMIN_USERNAME=admin \
  --env KC_BOOTSTRAP_ADMIN_PASSWORD="$(od -An -N16 -tx1 /dev/urandom | tr -d ' \n')" \
  --env KC_HEALTH_ENABLED=true \
  --env KC_DB=dev-file \
  --env KC_CACHE=local \
  --volume "$name:/opt/keycloak/providers:ro" \
  "$keycloak_image" \
  start --http-enabled=true --hostname-strict=false --import-realm >/dev/null
# Copied in, not mounted: a mount needs the path to exist on the Docker host.
import="$(mktemp -d)"
mkdir "$import/import"
cp "$here/e2e/keycloak/e2e-realm.json" "$here/e2e/keycloak/e2e-dark-realm.json" "$import/import/"
chmod -R a+rX "$import"
docker cp "$import/import" "$name:/opt/keycloak/data/" >/dev/null
rm -r "$import"
docker start "$name" >/dev/null

# Every request comes from a container that shares Keycloak's network.
get() {
  docker run --rm --network "container:$name" "$e2e_image" \
    node -e 'fetch(process.argv[1],{signal:AbortSignal.timeout(10000)}).then(async r=>{console.log(await r.text());process.exit(r.ok?0:1)},()=>process.exit(1))' "$1"
}

deadline=$((SECONDS + ready_timeout))
until get http://127.0.0.1:9000/health/ready >/dev/null 2>&1; do
  [ "$(docker inspect --format '{{.State.Running}}' "$name")" = true ] || fail "Keycloak stopped during start-up"
  [ "$SECONDS" -lt "$deadline" ] || fail "Keycloak was not ready after ${ready_timeout}s"
  sleep 3
done
echo "Keycloak is ready"

for realm in e2e e2e-dark; do
  get "http://127.0.0.1:8080/realms/$realm/.well-known/openid-configuration" >/dev/null \
    || fail "Realm $realm was not imported"
done

# 404 without the provider jar.
get "http://127.0.0.1:8080/realms/e2e/verify-email/status?client_id=e2e-client&tab_id=ci" \
  || fail "The provider jar did not answer at /realms/e2e/verify-email/status"

# Keycloak logs one KC-SERVICES0047 warning for each custom provider it loads.
# Not grep -q: it stops reading early, which fails `docker logs` and, with pipefail, the check.
docker logs "$name" 2>&1 | grep 'KC-SERVICES0047: ext-email-otp ' >/dev/null \
  || fail "Keycloak did not load the magic-link provider (ext-email-otp)"

docker run --rm --network "container:$name" --ipc host \
  --env KC_BASE_URL=http://127.0.0.1:8080 "$e2e_image" \
  npm run e2e -- --project=keycloak-chromium || fail "The browser tests failed"

echo "Image verified: $release_image"
