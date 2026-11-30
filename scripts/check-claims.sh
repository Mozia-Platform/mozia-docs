#!/usr/bin/env bash
# Fails when the documentation repeats a claim that is false for Mozia Core 1.1.0, its CLI and
# its SDKs, or leaks internal material (project codes, private paths).
#
#   bash scripts/check-claims.sh            # scan this repository (docs/, README.md, package.json)
#   bash scripts/check-claims.sh <dir>...   # scan other directories
#
# archive/ is not scanned: it holds pages removed from the site, kept unbuilt for reference.
set -uo pipefail

HERE=$(cd "$(dirname "$0")" && pwd)
ROOT=$(cd "$HERE/.." && pwd)
if [ $# -gt 0 ]; then TARGETS=("$@"); else TARGETS=("$ROOT/docs" "$ROOT/README.md" "$ROOT/package.json"); fi

# pattern<TAB>why it is false
RULES=$(cat <<'RULES'
\*\*PostgreSQL 1[5789]\*\*|PostgreSQL 18 (is )?required	PostgreSQL 16 is the supported engine
single table partition|[Ii]t never succeeds|every record in its single|[Rr]ecords live in a single	since 1.1.0 new collections get their own partition (guide/operations#partitioning)
FCM and APNS support|Send push notifications via FCM|queue delivery to FCM	push is not available: 501 PUSH_UNAVAILABLE
Invoke server-side functions and use hooks|Run custom logic on the server	Cloud Code is not available: 503 CLOUD_CODE_DISABLED
refuses `push` and `functions` \(`501`	client SDKs refuse push/functions locally with CLIENT_UNSUPPORTED
^\| Full-Text Search \|	search is Beta and a substring match, not full-text
^\| Payments \(Stripe\) \||payments plugins	payments are not part of Mozia Core
(Released under|licensed under) (the )?MIT|MIT [Ll]icen[sc]ed?|MIT License|© 2024 Mozia Platform|"license": "ISC"	Mozia is Apache-2.0, © 2026 Mokhlas Hussein
self-hosted or cloud|Free cloud tier|Mozia Cloud is (now )?available|\$[0-9]+ ?/ ?mo(nth)?\b	there is no hosted Mozia service yet: Mozia Cloud is coming soon, with no pricing or dates
log in \(or register\)|and create an account	dashboard registration is off by default
from: "0\.[0-9]+\.[0-9]+"|io\.mozia:(android|mozia-android):|<published version>|<tagged version>	the native SDKs are 1.0.0: SwiftPM tag 1.0.0, Maven Central io.github.mozia-platform:mozia-android:1.0.0
mozia_flutter.{0,3} is \*?\*?not on pub\.dev|[Nn]ot (yet )?(published|released|installable)[^.]*(Flutter|iOS|Android|Swift|Kotlin|native)|(Flutter|iOS|Android|native)[^.|]*(are|is) not (yet )?(published|released)|no published (package|artifact)	mozia_flutter, the iOS package and mozia-android 1.0.0 are published
YYYY-MM-DD	fill in the date the registries were checked
/api/broadcasting/auth|private-apps\.\{appId\}	realtime auth is /api/apps/{app}/broadcasting/auth on channel private-realtime.<token>
@mozia/js\*\* `v0\.2\.0`	the documented JavaScript SDK is 0.3.0
npm: 0\.1\.0|on npm only at|older\*?\*? 0\.1\.0[;,.]|0\.2\.0 is (pending|not published)|CLI 0\.2\.0\]\(/sdks/cli\) is not	mozia-cli 0.2.0 is on npm (latest)
the upcoming release|until it is tagged	Core 1.1.0 is released (tag v1.1.0)
0\.3\.0 is not published|0\.3\.0. is not published|[Nn]ot published to npm yet|npm has only \*\*0\.2\.0\*\*|npm has `@mozia/js` 0\.2\.0	@mozia/js 0.3.0 and @mozia/react-native 0.2.0 are on npm
Bad request — Invalid input, validation failed	validation failures are 422 VALIDATION_ERROR
Sanctum \(app (member|admin)\)	no team membership; owner or platform administrator session
"my-app"\)|// slug	apps are not resolved by slug
-createdAt	the timestamp field is created_at
Mozia 1\.[0-9]	say Mozia Platform 1.x (the release set) or Mozia Core 1.x (the server); never "Mozia 1.x"
password: 'secret'|password: "secret"	signup passwords need at least 8 characters
carries \*\*no\*\* `Retry-After`|has no Retry-After header	a 429 carries Retry-After
no test script and no test directory|has \*\*no runtime verification\*\*	stale CLI claim
\| ✅ \*\*(simulator|emulator)\*\*	device runs against a pre-1.0 Core are not evidence for the current release
PUT /api/apps/\{app\}/functions([^/]|$)	the function update route is PUT /api/apps/{app}/functions/{name}
[Ii]nspect and restore|restore (a |record )?versions	Time Travel is read-only; it does not restore
Core docs are canonical|Core's own docs-site is canonical	this repository is the canonical documentation
mozia-core/(blob|tree)/[^/ ]+/docs-site	Core's docs-site is retired; link the page on this site
docker pull |ghcr\.io/mozia|image: mozia/	there is no published Mozia image; build it locally
MOZIA-[A-Z0-9]+-[A-Z0-9-]+|\bREL-[0-9]{2}\b|\bPROD-[0-9]+\b	internal project codes do not belong in public documentation
/Users/[A-Za-z]|/private/tmp/|release-readiness-01	private local paths do not belong in public documentation
mozia\.imokhles\.com|docs\.mozia\.|mozia-platform\.github\.io	the documentation is served at https://mozia.zossia.com/docs/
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
