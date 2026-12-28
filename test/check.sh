#!/bin/bash
# The safety net, in one command:
#   test/check.sh                 compares index.html with the recording of the last approved version (test/baseline)
#   test/check.sh --approve       makes index.html the version to compare with
#   test/check.sh page.html       compares another page
# PARTS=race is the quick version without pictures, MAPS="0 5" checks only those maps.
# Needs playwright-core and a headless Chrome: set NODE_PATH and CH (and LD_LIBRARY_PATH if libraries are missing).
cd "$(dirname "$0")/.." || exit 1
page=index.html; to=$(mktemp -d); approve=
[ "$1" = --approve ] && { approve=1; shift; }; [ -n "$1" ] && page=$1
node --expose-internals test/names.js "$page" || exit 1
maps=${MAPS:-"4 5 3 2 1 0"}; export page to
{ for m in $maps; do for p in ${PARTS:-race pictures pictures2 menu switch}; do echo "$m $p"; done; done; } | xargs -P "${JOBS:-7}" -L1 sh -c 'node test/record.js "$page" "$to/$0-$1.json" "$0" "$1"' && bad=0 || bad=1
[ $bad = 1 ] && { echo "The page gave errors, see above."; exit 1; }
if [ -n "$approve" ]; then mkdir -p test/baseline; for f in "$to"/*.json; do gzip -9nc "$f" > "test/baseline/$(basename "$f").gz"; done; echo "Approved: $page"; exit; fi
node test/compare.js test/baseline/*.gz -- "$to"/*.json
