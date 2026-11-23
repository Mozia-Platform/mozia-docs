# React Native SDK

> **@mozia/react-native** — `@mozia/js` plus `MoziaProvider`, `useMozia`, `useLiveQuery`
> and `useLiveQueryState`. Candidate **0.2.0**, not yet released.

::: warning Not installable yet
`@mozia/react-native` has never been published, and it needs `@mozia/js` 0.3.0, which is
not published either (npm has 0.2.0). Requires React 18+, React Native 0.72+ and the
`@react-native-community/netinfo` native module. Core's
[React Native page](https://github.com/Mozia-Platform/mozia-core/blob/main/docs-site/sdks/react-native.md)
is the reference.
:::

## Installation (once both packages are published)

```bash
npm install @mozia/react-native @mozia/js @react-native-community/netinfo
cd ios && pod install && cd ..   # iOS only
```

## Quick start

```tsx
import { MoziaProvider, useMozia } from '@mozia/react-native';

export default function App() {
  return (
    <MoziaProvider
      config={{
        serverURL: 'https://your-mozia-server.example',
        appKey: 'your-public-client-key', // never a secret key
      }}
    >
      <Notes />
    </MoziaProvider>
  );
}

function Notes() {
  const mozia = useMozia(); // the Mozia client itself, not { mozia }
  // mozia.auth.login(...), mozia.withSession(...), client.records.query(APP_ID, COLLECTION_ID, ...)
  return null;
}
```

Live queries (Beta) report failures through `useLiveQueryState(...).error`; they need the
Reverb settings in `config` (`reverbKey`, `reverbHost`, `reverbPort`, `reverbSecure`).

## Push and functions

Not available to client SDKs: they come from `@mozia/js` and fail locally with
`CLIENT_UNSUPPORTED`.
