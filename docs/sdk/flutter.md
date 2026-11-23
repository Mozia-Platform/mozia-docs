# Flutter SDK

> **mozia_flutter** — Dart client for Flutter. Candidate **0.2.0**, not yet released.

::: warning Not installable yet
`mozia_flutter` is **not on pub.dev**, so `flutter pub add mozia_flutter` does not work.
Requires Dart `>=3.3.0 <4.0.0`. Core's
[Flutter page](https://github.com/Mozia-Platform/mozia-core/blob/main/docs-site/sdks/flutter.md)
is the reference.
:::

## Installation (once published)

```yaml
dependencies:
  mozia_flutter: ^<published version>
```

## Quick start

```dart
import 'package:mozia_flutter/mozia_flutter.dart';

final mozia = Mozia(
  config: const MoziaConfig(
    serverURL: 'https://your-mozia-server.example',
    appKey: 'your-public-client-key', // never a secret key
  ),
);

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

await client.records.create(appId, collectionId, {'title': 'From Flutter'});
```

`collectionId` is the collection's numeric id.

## Realtime (Beta)

`MoziaConfig` takes `reverbKey`, `reverbHost`, `reverbPort` and `reverbSecure`; set all
four to your deployment's Reverb values. The Flutter client opens the socket before it
registers the subscription with Core, so with no transport running the failure is a
`MoziaError` with status 0 and code `REALTIME_TRANSPORT_UNAVAILABLE`, not Core's
`503 REALTIME_UNAVAILABLE`. Missing Reverb settings fail locally with
`REALTIME_NOT_CONFIGURED`.

## Push and functions

Not available to client SDKs. `push` and `functions` are deprecated and fail locally,
without a request, with `MoziaError` code `CLIENT_UNSUPPORTED`.
