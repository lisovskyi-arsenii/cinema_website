#!/usr/bin/env bash
# Lighthouse (Navigation, Mobile, its own throttling). usage: lighthouse.sh <outDir> <runs> <path>...
# Desktop instead of mobile: LH_FLAGS=--preset=desktop ./lighthouse.sh ...
set -euo pipefail
out=$1; runs=$2; shift 2
mkdir -p "$out"
here=$(dirname "$(readlink -f "$0")")
for path in "$@"; do
  name=$(echo "$path" | sed 's#^/$#home#; s#^/##; s#/#-#g')
  for run in $(seq "$runs"); do
    "$here/node_modules/.bin/lighthouse" "${ORIGIN:-http://localhost:4173}$path" --port=9333 --only-categories=performance \
      --output=json --output=html --output-path="$out/lh-$name-$run" --quiet ${LH_FLAGS:-}
  done
done
node "$here/lhsummary.mjs" "$out"
# the summary keeps every number; of the full reports one HTML per page is enough as evidence
find "$out" -name 'lh-*.report.json' -delete
find "$out" -name 'lh-*.report.html' ! -name 'lh-*-1.report.html' -delete
