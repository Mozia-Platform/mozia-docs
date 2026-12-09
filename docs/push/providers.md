# Provider setup

Mozia sends push through **your own** Firebase and Apple credentials, configured per app
(bring your own credentials). This page covers creating those credentials, storing them,
validating, enabling/disabling, rotating and removing them — and handling them safely.

::: warning Push is BETA in Core 1.3.0 — disabled by default
Provider configuration is **released in Core 1.3.0**, where push is **Beta / experimental**
and **disabled by default**: until a provider is enabled and configured, sending answers
`501 PUSH_UNAVAILABLE`. Core 1.2.0 and earlier have no provider configuration. Real-device
delivery is not independently verified; push is not production-stable in this release.
:::

::: warning Never put real credentials in docs, tickets or chat
Every key, id and path on this page is a **placeholder**. A service-account private key or
an APNs `.p8` key is a secret with send authority over your users. Keep it out of
documentation, screenshots, issue trackers and shared chat. See
[secure handling](#secure-handling).
:::

## The two providers

| Provider | Covers | You create it in |
| --- | --- | --- |
| **FCM HTTP v1** | Android, and Web; can also deliver to Apple devices via Firebase | Firebase / Google Cloud |
| **APNs** | Apple devices directly, with a token-based auth key | Apple Developer |

You can configure one or both. A send picks a provider per device from the app's
**enabled, configured** providers; with none available for the targets, the send is
`501 PUSH_UNAVAILABLE`.

## FCM HTTP v1 — Firebase service account {#fcm-http-v1-firebase-service-account}

Mozia uses the **FCM HTTP v1** API with a Google service-account credential. The legacy
FCM server-key protocol is not used.

1. In the [Firebase console](https://console.firebase.google.com/), open (or create) the
   project for your app and note its **project id**.
2. Go to **Project settings → Service accounts**, and generate a new private key. This
   downloads a JSON file containing a `client_email` and a `private_key`.
3. Store it in Mozia. The three values Mozia needs are:

| Mozia field | From the service-account JSON |
| --- | --- |
| `metadata.project_id` | your Firebase project id |
| `credentials.client_email` | `client_email` |
| `credentials.private_key` | `private_key` (the full PEM block, newlines preserved) |

```bash
curl -s -X POST http://127.0.0.1:8080/api/apps/1/push/providers \
  -H "X-Mozia-Api-Key: SERVER_KEY" \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"provider":"fcm","environment":"production","enabled":true,
       "metadata":{"project_id":"YOUR_FIREBASE_PROJECT_ID"},
       "credentials":{"client_email":"SERVICE_ACCOUNT@YOUR_PROJECT.iam.gserviceaccount.com",
                      "private_key":"<the PEM private key, newline-escaped>"}}'
```

The matching Android and Web apps must be registered in the **same** Firebase project, so
that the device tokens they produce are valid for this credential.

## APNs — Apple token-based auth key

Mozia uses a **token-based** APNs auth key (`.p8`), not a certificate.

1. In the [Apple Developer](https://developer.apple.com/) portal, under **Certificates,
   Identifiers & Profiles → Keys**, create a key with the **Apple Push Notifications
   service (APNs)** capability. Download the `.p8` **once** — Apple does not let you
   download it again.
2. Note the **Key ID** shown for that key, and your **Team ID** (top-right of the portal).
3. The **bundle id** is your app's identifier (the APNs *topic*), e.g. `com.example.app`.

| Mozia field | Value |
| --- | --- |
| `metadata.team_id` | your Apple Team ID |
| `metadata.key_id` | the Key ID of the `.p8` key |
| `metadata.bundle_id` | your app's bundle id (APNs topic) |
| `credentials.p8_key` | the contents of the downloaded `.p8` file |

```bash
curl -s -X POST http://127.0.0.1:8080/api/apps/1/push/providers \
  -H "X-Mozia-Api-Key: SERVER_KEY" \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"provider":"apns","environment":"sandbox","enabled":true,
       "metadata":{"team_id":"YOUR_TEAM_ID","key_id":"YOUR_KEY_ID","bundle_id":"com.example.app"},
       "credentials":{"p8_key":"<the PEM private key, newline-escaped>"}}'
```

## Sandbox vs. production {#sandbox-vs-production}

`environment` is `sandbox` or `production`. For APNs, development builds installed from
Xcode produce tokens that only the **sandbox** environment accepts, while
App Store / TestFlight builds use **production**. A token and an environment that do not
match is a common cause of a delivery that is never accepted. Configure the environment
that matches the build whose tokens you are sending to; you can store separate provider
configurations if you serve both.

## Validation

After storing a provider, validate it:

```bash
curl -s -X POST http://127.0.0.1:8080/api/apps/1/push/providers/3/validate \
  -H "X-Mozia-Api-Key: SERVER_KEY" -H 'Accept: application/json'
```

On success Core updates `validated_at` on the provider. Validation checks that the stored
credentials are usable with the provider; it is not a guarantee that any particular device
token will be accepted later. The provider list shows `configured` and `validated_at` but
**never** returns the credentials themselves.

## Enable and disable

A provider can be stored but inactive. Toggle it without re-sending credentials:

```bash
curl -s -X PUT http://127.0.0.1:8080/api/apps/1/push/providers/3 \
  -H "X-Mozia-Api-Key: SERVER_KEY" \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"enabled":false}'
```

A disabled provider does not count as available for sends. Disable a provider before
rotating or decommissioning its credentials if you want sends to stop immediately.

## Rotation

Credentials are **write-only**: you replace them, you never read them back. To rotate:

1. Create the new key with the provider (Firebase or Apple).
2. Store the new credentials — either by updating the provider configuration with a fresh
   `credentials` object, or by storing a new provider and enabling it.
3. Validate the new credentials.
4. Disable or remove the old configuration once sends succeed on the new one.

Because responses never echo credentials, rotation is one-directional and safe: there is
no way to accidentally leak the old or new secret through the API. Rotate on a schedule and
whenever a key may have been exposed. See also
[encryption-key and credential rotation](/push/operations#rotation).

## Removal

```bash
curl -s -X DELETE http://127.0.0.1:8080/api/apps/1/push/providers/3 \
  -H "X-Mozia-Api-Key: SERVER_KEY" -H 'Accept: application/json'
```

Removing a configuration deletes its stored credentials. After removal, if no other
enabled, configured provider matches a target, sends to that target answer
`501 PUSH_UNAVAILABLE`.

## Secure handling {#secure-handling}

- **Server-side only.** Provider configuration uses a **server key** or a dashboard
  session. Never configure providers from a mobile or browser app, and never ship a server
  key in one ([Security](/push/security#key-boundaries)).
- **Write-only credentials.** Mozia stores credentials so they can be used to send, and
  never returns them. Treat the copy you hold (the JSON file, the `.p8`) as the system of
  record; store it in a secrets manager, not in the repository.
- **Placeholders in docs.** Keep real `project_id`s, team/key ids, service-account emails
  and private keys out of documentation, tickets and chat. The examples here are
  deliberately fake.
- **At rest.** Stored credentials are protected by the deployment's application encryption
  key; losing or rotating that key affects stored credentials
  ([rotation](/push/operations#rotation)).

## Next

- [REST API reference — providers](/api/push#providers)
- [Device lifecycle](/push/lifecycle) — how devices become targets
- [Operations](/push/operations) — workers, scheduling, rotation, troubleshooting
