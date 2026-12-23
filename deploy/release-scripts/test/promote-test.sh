#!/usr/bin/env bash
set -euo pipefail

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
promote="$here/../promote.sh"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
registry="$work/registry"
repository="registry.test/app"
failures=0
result=""
status=0

mkdir -p "$work/bin"

cat >"$work/bin/docker" <<'STUB'
#!/usr/bin/env bash
set -euo pipefail

key() {
  tr '/:' '__' <<<"$1"
}

transient_failure() {
  local left=0
  if [ -e "$STUB_REGISTRY/.failures" ]; then
    left="$(cat "$STUB_REGISTRY/.failures")"
  fi
  if [ "$left" -gt 0 ]; then
    echo "$((left - 1))" >"$STUB_REGISTRY/.failures"
    echo "ERROR: unexpected status from HEAD request: 503 Service Unavailable"
    exit 1
  fi
}

if [ "$1 $2" = "buildx version" ]; then
  if [ -e "$STUB_REGISTRY/.no-buildx" ]; then
    echo "docker: unknown command: docker buildx" >&2
    exit 1
  fi
  echo "github.com/docker/buildx stand-in"
  exit 0
fi

shift 2
case "$1" in
  create)
    if [ "$2" = "--help" ]; then
      echo "Usage:  docker buildx imagetools create [OPTIONS] SOURCE [SOURCE...]"
      if [ ! -e "$STUB_REGISTRY/.no-prefer-index" ]; then
        echo "      --prefer-index           When only a single source is specified, prefer outputting an image index"
      fi
      echo "      --progress string        Set type of progress output"
      echo "  -t, --tag stringArray        Set reference for new image"
      exit 0
    fi
    transient_failure
    target="$4"
    source="$5"
    if [ ! -e "$STUB_REGISTRY/$(key "$source")" ]; then
      echo "ERROR: $source: not found"
      exit 1
    fi
    if [ -e "$STUB_REGISTRY/.wrap" ]; then
      echo "sha256:wrapped" >"$STUB_REGISTRY/$(key "$target")"
    else
      cp "$STUB_REGISTRY/$(key "$source")" "$STUB_REGISTRY/$(key "$target")"
    fi
    ;;
  inspect)
    transient_failure
    if [ -e "$STUB_REGISTRY/.no-login" ]; then
      echo "ERROR: error getting credentials - err: exec: \"docker-credential-desktop\": executable file not found in \$PATH, out: \`\`"
      exit 1
    fi
    if [ ! -e "$STUB_REGISTRY/$(key "$2")" ]; then
      echo "ERROR: $2: not found"
      exit 1
    fi
    echo "Name:      $2"
    echo "MediaType: application/vnd.docker.distribution.manifest.v2+json"
    echo "Digest:    $(cat "$STUB_REGISTRY/$(key "$2")")"
    ;;
esac
STUB

cat >"$work/bin/sleep" <<'STUB'
#!/usr/bin/env bash
echo "$1" >>"$STUB_REGISTRY/.sleeps"
STUB

chmod +x "$work/bin/docker" "$work/bin/sleep"

tag_file() {
  echo "$registry/$(tr '/:' '__' <<<"$repository:$1")"
}

reset() {
  rm -rf "$registry"
  mkdir -p "$registry"
  echo "sha256:aaa" >"$(tag_file 1-alpha)"
}

run() {
  set +e
  result="$(PATH="$work/bin:$PATH" STUB_REGISTRY="$registry" AGENT_NAME=test-agent bash "$promote" "$@" 2>&1)"
  status=$?
  set -e
}

report() {
  if [ "$2" = "yes" ]; then
    echo "ok - $1"
  else
    echo "not ok - $1"
    printf '%s\n' "$result"
    failures=$((failures + 1))
  fi
}

exits() {
  [ "$status" -eq "$1" ] && echo yes || echo no
}

says() {
  grep -qF -- "$1" <<<"$result" && echo yes || echo no
}

tag_is() {
  [ -e "$(tag_file "$1")" ] && [ "$(cat "$(tag_file "$1")")" = "$2" ] && echo yes || echo no
}

no_tag() {
  [ ! -e "$(tag_file "$1")" ] && echo yes || echo no
}

slept() {
  local recorded=""
  if [ -e "$registry/.sleeps" ]; then
    recorded="$(tr '\n' ' ' <"$registry/.sleeps")"
  fi
  [ "$recorded" = "$1" ] && echo yes || echo no
}

reset
run "$repository" 1-alpha 1-beta
report "copies the tag" "$(exits 0)"
report "the copy keeps the digest" "$(tag_is 1-beta sha256:aaa)"
report "says what it promoted" "$(says "Promoted $repository:1-alpha to $repository:1-beta at sha256:aaa")"

reset
run "$repository" 9-beta 9
report "a missing source tag fails" "$(exits 1)"
report "a missing source tag is reported as an Azure DevOps error" "$(says "##vso[task.logissue type=error]$repository:9-beta does not exist, so nothing was promoted.")"
report "a missing source tag is not retried" "$(slept "")"
report "a missing source tag writes nothing" "$(no_tag 9)"

reset
echo 2 >"$registry/.failures"
run "$repository" 1-alpha 1-beta
report "two registry errors are retried and the third attempt succeeds" "$(exits 0)"
report "the retries back off 5s then 10s" "$(slept "5 10 ")"
report "the retried copy keeps the digest" "$(tag_is 1-beta sha256:aaa)"

reset
echo 99 >"$registry/.failures"
run "$repository" 1-alpha 1-beta
report "a registry that stays down fails" "$(exits 1)"
report "it gives up after 3 attempts" "$(says "after 3 of 3 attempts")"
report "a registry that stays down writes nothing" "$(no_tag 1-beta)"

reset
touch "$registry/.no-login"
run "$repository" 1-alpha 1-beta
report "a broken docker login fails" "$(exits 1)"
report "a broken docker login is not reported as a missing tag" "$([ "$(says "does not exist")" = "no" ] && echo yes || echo no)"
report "a broken docker login is retried and reported as it is" "$(says "after 3 of 3 attempts, so nothing was promoted: ERROR: error getting credentials")"

reset
touch "$registry/.no-prefer-index"
run "$repository" 1-alpha 1-beta
report "a buildx without --prefer-index is refused" "$(exits 1)"
report "the refusal names the agent" "$(says "docker buildx on test-agent has no imagetools create --prefer-index")"
report "the refusal comes before anything is written" "$(no_tag 1-beta)"

reset
touch "$registry/.no-buildx"
run "$repository" 1-alpha 1-beta
report "a missing buildx fails" "$(exits 1)"
report "a missing buildx is reported" "$(says "docker buildx is not available on test-agent")"

reset
touch "$registry/.wrap"
run "$repository" 1-alpha 1-beta
report "a copy that changes the digest fails" "$(exits 1)"
report "a changed digest is reported" "$(says "The copy changed the image.")"

reset
run "$repository" 1-alpha
report "a missing argument fails" "$(exits 1)"
report "a missing argument prints the usage" "$(says "usage: promote.sh <repository> <from-tag> <to-tag>")"

if [ "$failures" -gt 0 ]; then
  echo "$failures failed"
  exit 1
fi
echo "all passed"
