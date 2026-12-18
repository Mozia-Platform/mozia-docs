# Flutter

The Dart client for Mozia: auth, records, files and live queries.

`mozia_flutter` **1.2.1**, the version this page describes, was released for Core
1.3.0 and is **published** on pub.dev. It works with Mozia Core 1.0.0
and later; the 1.0.0 line was qualified against Core 1.1.0, and the 1.1.0 line added the
list-`data` fix that the current 1.2.x line carries. See [packaging status](#packaging-status).

**Requires Dart `>=3.5.0 <4.0.0`.** Pure Dart: no platform channels or native code.

## Install

```bash
flutter pub add mozia_flutter   # in a Flutter app
dart pub add mozia_flutter      # in a Dart package
```

or in `pubspec.yaml`:

```yaml
dependencies:
  mozia_flutter: ^1.2.1
```

## Initialize

```dart
import 'package:mozia_flutter/mozia_flutter.dart';

final mozia = Mozia(
  config: const MoziaConfig(
    serverURL: 'https://your-mozia-server.example',
    appKey: 'mz_js_your_public_key',
  ),
);
```

`MoziaConfig` also accepts `reverbKey`, `reverbHost`, `reverbPort` and
`reverbSecure` for realtime. Set all four to your deployment's Reverb values; do not
rely on defaults.

## Authenticate

`SignupParams` requires **`name`** alongside the credentials — the server rejects a
signup without it.

```dart
final signed = await mozia.auth.signup(
  appId,
  const SignupParams(
    name: 'Ada Lovelace',
    email: 'ada@example.test',
    password: 'correct horse battery staple',
    passwordConfirmation: 'correct horse battery staple',
  ),
);

final client = mozia.withSession(signed.data.sessionToken);
```

Use `mozia.auth.login(appId, LoginParams(...))` for an existing account.

## Create and read records

```dart
await client.records.create(appId, collectionId, {
  'title': 'From Flutter',
  'done': false,
  'priority': 2,
});

final page = await client.records.query(
  appId,
  collectionId,
  const QueryParams(where: {'done': false}, order: '-priority'),
);

for (final record in page.data) {
  print(record.data['title']);
}
```

A **public key alone returns an empty list** for owner-scoped records. Sign in first.

## Handle errors

```dart
try {
  await client.records.create(appId, collectionId, {'body': 'no title'});
} on MoziaError catch (e) {
  print('${e.status} ${e.code}: ${e.message}');
}
```

Live query failures arrive **once**, through the stream — the `ready` future is
handled internally so a connection failure does not also escape to the Dart zone as
an unhandled error.

## Push and functions

**Sending** notifications is not available to a client app. Mozia Core serves push *sending*
only to a server key (where it answers `501` until enabled) and functions only to a dashboard
session, and the SDK must never hold either. Since 1.1.0, `push` and `functions` are deprecated
and fail **locally, without a request**, with `MoziaError` code `CLIENT_UNSUPPORTED` and no
HTTP status.

Registering **this device** for push, however, is a published client capability: use
`Mozia.installations` (and the optional `MoziaPushTokenManager`) with an app-user session.
Push is **Beta** and disabled by default — see [Push — Flutter SDK](/push/sdk-flutter).

## Known limitations

- **Realtime (Beta) requires a Reverb-compatible broadcaster.** The Flutter client
  opens the socket **before** it registers the subscription with Core. So when no
  transport is running, the failure is a transport error — a
  `MoziaError` with status 0 and code `REALTIME_TRANSPORT_UNAVAILABLE` — not Core's
  `503 REALTIME_UNAVAILABLE`; the `503` is only seen when a socket connects but Core
  itself has no transport configured. Missing Reverb settings fail locally with
  `REALTIME_NOT_CONFIGURED`. See
  [Realtime](../guide/realtime#what-happens-without-a-transport).
- Not run on a device or simulator: the package is pure Dart, and its live suite ran on the
  Dart VM.

## Packaging status

| | |
|---|---|
| pub.dev | **1.2.1** (`mozia_flutter`) on pub.dev |
| Source | tag `1.2.1` of `Mozia-Platform/mozia-flutter` |
| Verification | 88 tests pass, 1 skipped (the live file) on the 1.0.0 line; 34/34 live checks against Core 1.1.0 (1.0.0 line); re-verification of the current 1.2.x line against Core 1.3.0 is pending |
| Licence | Apache-2.0, with the LICENSE file pub.dev reads |
| Metadata URLs | `homepage`, `repository` and `issue_tracker` point at `Mozia-Platform/mozia-flutter` |

## Full API

See the [API reference](../api/). The Dart surface mirrors it: `auth`, `records`,
`files`, `livequery`. `push` and `functions` remain only for source compatibility and
fail locally with `CLIENT_UNSUPPORTED` (see [Push and functions](#push-and-functions)).
