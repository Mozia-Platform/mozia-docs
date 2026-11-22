#!/usr/bin/env bash
# Fails when the documentation repeats a claim already proven false against Mozia Core 1.0.0
# (MOZIA-SDK-REMEDIATION-01). Core's own docs-site is canonical; see docs/core-1-0.md.
#
#   bash scripts/check-claims.sh            # scan this repository
#   bash scripts/check-claims.sh <dir>...   # scan other directories (used for the self-test)
set -uo pipefail

HERE=$(cd "$(dirname "$0")" && pwd)
ROOT=$(cd "$HERE/.." && pwd)
if [ $# -gt 0 ]; then TARGETS=("$@"); else TARGETS=("$ROOT/docs" "$ROOT/README.md" "$ROOT/package.json"); fi

# pattern<TAB>why it is false
RULES=$(cat <<'RULES'
\*\*PostgreSQL 1[5789]\*\*|PostgreSQL 18 (is )?required	Core 1.0 targets PostgreSQL 16 (Core guide/compatibility.md)
[Pp]artition(ed|ing) by .?collection_id	records use a single table partition (Core guide/limitations.md)
FCM and APNS support|Send push notifications via FCM|queue delivery to FCM	push is excluded from Core 1.0: 501 PUSH_UNAVAILABLE
Invoke server-side functions and use hooks|Run custom logic on the server	Cloud Code is excluded from Core 1.0: 503 CLOUD_CODE_DISABLED
^\| Full-Text Search \|	search is Beta and a substring match, not full-text
^\| Payments \(Stripe\) \|	payments are excluded from Core 1.0
payments plugins	payments are excluded from Core 1.0
(Released under|licensed under) (the )?MIT|MIT [Ll]icen[sc]ed?|MIT License|© 2024 Mozia Platform	Apache-2.0, © 2026 Mokhlas Hussein
"license": "ISC"	Apache-2.0
self-hosted or cloud|Free cloud tier	there is no hosted Mozia service
log in \(or register\)|and create an account	dashboard registration is off by default
from: "0\.1\.0"|io\.mozia:android:	iOS has no tag; Android has no artifact (provisional io.mozia:mozia-android)
/api/broadcasting/auth|private-apps\.\{appId\}	realtime auth is /api/apps/{app}/broadcasting/auth on channel private-realtime.<token>
@mozia/js\*\* `v0\.2\.0`	the documented API is the 0.3.0 candidate
Bad request — Invalid input, validation failed	validation failures are 422 VALIDATION_ERROR
Sanctum \(app (member|admin)\)	no team membership in Core 1.0; owner or platform admin session
"my-app"\)|// slug	Core 1.0 does not resolve apps by slug
-createdAt	the timestamp field is created_at
password: 'secret'|password: "secret"	signup passwords need at least 8 characters
429.{1,3}(also carries|with) a .Retry-After	the Core 1.0 JSON 429 has no Retry-After header (bootstrap/app.php throttle renderer)
RULES
)

fail=0
while IFS=$'\t' read -r pattern why; do
  [ -z "$pattern" ] && continue
  hits=$(grep -rnE --exclude-dir=node_modules --exclude-dir=dist --exclude-dir=cache --exclude-dir=.temp -- "$pattern" "${TARGETS[@]}" 2>/dev/null)
  if [ -n "$hits" ]; then
    echo "FALSE CLAIM ($why):"
    echo "$hits" | sed 's/^/  /'
    fail=1
  fi
done <<< "$RULES"

if [ $fail -eq 0 ]; then echo "check-claims: no known false claims found"; fi
exit $fail
