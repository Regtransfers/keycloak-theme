#!/usr/bin/env bash
set -euo pipefail

repository="${1:-}"
from_tag="${2:-}"
to_tag="${3:-}"
attempts=3
backoff_seconds=5
timeout_seconds=120
attempts_made=0
output=""

fail() {
  echo "##vso[task.logissue type=error]$1"
  exit 1
}

last_line() {
  tr -d '\r' <<<"$output" | awk 'NF { line = $0 } END { print line }'
}

is_missing() {
  grep -qiE ': not found[[:space:]]*$|manifest[ _]unknown|name[ _]unknown' <<<"$output"
}

imagetools() {
  timeout --kill-after=10 "$timeout_seconds" docker buildx imagetools "$@" 2>&1
}

with_retries() {
  attempts_made=0
  while true; do
    attempts_made=$((attempts_made + 1))
    if output="$("$@")"; then
      return 0
    fi
    if is_missing || [ "$attempts_made" -ge "$attempts" ]; then
      return 1
    fi
    echo "Attempt $attempts_made of $attempts failed: $(last_line)"
    echo "Retrying in $((backoff_seconds * attempts_made))s"
    sleep "$((backoff_seconds * attempts_made))"
  done
}

digest_of() {
  local inspected
  inspected="$(imagetools inspect "$1")" || {
    echo "$inspected"
    return 1
  }
  awk '$1 == "Digest:" { print $2; found = 1; exit } END { exit !found }' <<<"$inspected" || {
    echo "$inspected"
    echo "no digest in the registry answer for $1"
    return 1
  }
}

copy_tag() {
  imagetools create --prefer-index=false -t "$2" "$1"
}

if [ -z "$repository" ] || [ -z "$from_tag" ] || [ -z "$to_tag" ]; then
  fail "usage: promote.sh <repository> <from-tag> <to-tag>"
fi

if ! docker buildx version >/dev/null 2>&1; then
  fail "docker buildx is not available on ${AGENT_NAME:-$(hostname)}, so no image was promoted."
fi

create_help="$(docker buildx imagetools create --help 2>&1 || true)"
if ! grep -q -- '--prefer-index' <<<"$create_help"; then
  fail "docker buildx on ${AGENT_NAME:-$(hostname)} has no imagetools create --prefer-index, so it cannot copy a tag without changing its digest. No image was promoted."
fi

source_ref="$repository:$from_tag"
target_ref="$repository:$to_tag"

if ! with_retries digest_of "$source_ref"; then
  if is_missing; then
    fail "$source_ref does not exist, so nothing was promoted. The stage that publishes the $from_tag tag has to succeed for this build first."
  fi
  fail "Could not read $source_ref after $attempts_made of $attempts attempts, so nothing was promoted: $(last_line)"
fi
source_digest="$output"
echo "Found $source_ref at $source_digest"

if ! with_retries copy_tag "$source_ref" "$target_ref"; then
  fail "Could not copy $source_ref to $target_ref after $attempts_made of $attempts attempts: $(last_line)"
fi

if ! with_retries digest_of "$target_ref"; then
  fail "Copied $source_ref to $target_ref but could not read it back after $attempts_made of $attempts attempts: $(last_line)"
fi

if [ "$output" != "$source_digest" ]; then
  fail "$target_ref is at $output but $source_ref is at $source_digest. The copy changed the image."
fi

echo "Promoted $source_ref to $target_ref at $output"
