---
name: mfa
description: Use when adding MFA or step-up to a React app built with @auth0/auth0-react — popup step-up via Universal Login, or a custom-UI MFA API flow.
metadata:
  library_version: 2.32.0
---

# @auth0/auth0-react — MFA

**Minimum version:** 2.14.0 (MFA API) · 2.15.0 (popup step-up). The MFA API flow is Early Access; the tenant must be enabled.

Default to popup step-up (Flow 1). Use the MFA API (Flow 2) only when you need a custom enroll/challenge UI.

## Flow 1 — popup step-up (default)

Set `interactiveErrorHandler="popup"`. `getAccessTokenSilently` then opens a Universal Login popup automatically on `mfa_required` (raised by the tenant's MFA policy or Action) and resolves the token once MFA completes. The handler does not add `acr_values`/`max_age` itself; both still pass through `authorizationParams` to `/authorize`, and the SDK checks `max_age` against the ID token's `auth_time`. From 2.15.1 it works with or without `useRefreshTokens`; on 2.15.0 the popup fires only with `useRefreshTokens`.

```tsx
import { Auth0Provider } from '@auth0/auth0-react';

<Auth0Provider
  domain="YOUR_DOMAIN"
  clientId="YOUR_CLIENT_ID"
  authorizationParams={{ redirect_uri: window.location.origin, audience: 'https://api.example.com/' }}
  useRefreshTokens
  interactiveErrorHandler="popup"
>
  <App />
</Auth0Provider>
```

Request the API `audience` plus the high-value `scope`, and proceed only after the call resolves:

```tsx
import { useAuth0, PopupOpenError, PopupCancelledError, PopupTimeoutError } from '@auth0/auth0-react';

const { getAccessTokenSilently } = useAuth0(); // inside a component

async function transferFunds() {
  try {
    await getAccessTokenSilently({ authorizationParams: { audience: 'https://api.example.com/', scope: 'transfer:funds' } });
  } catch (e) {
    if (e instanceof PopupOpenError || e instanceof PopupCancelledError || e instanceof PopupTimeoutError) return; // abort
    throw e;
  }
  await doTransfer(); // only after step-up succeeded
}
```

Only `mfa_required` is intercepted; other token errors propagate. Don't check `amr` in the browser; the API enforces the scope server-side.

The popup opens only after a network round trip, so call `getAccessTokenSilently` from a click handler: otherwise the browser may block it and the call throws `PopupOpenError`. On `PopupOpenError`, offer a button that calls `getAccessTokenWithPopup({ authorizationParams: { audience, scope } })`, which opens the popup immediately.

## Flow 2 — MFA API (custom UI)

`getAccessTokenSilently` needs `useRefreshTokens` here: only its refresh-token path returns an `mfa_token`. `passkey.*` and `loginWithCustomTokenExchange` can also throw `MfaRequiredError` (2.19.0+), and the same flow applies. Don't set `interactiveErrorHandler="popup"` here: it intercepts `mfa_required` and opens the popup instead of throwing. `getAccessTokenSilently` throws `MfaRequiredError` (`import { MfaRequiredError } from '@auth0/auth0-react'`) with `mfa_token` and `mfa_requirements` (`.enroll` → set up a factor; `.challenge` → already enrolled). `mfa` comes from `useAuth0()`.

- `mfa.getAuthenticators(mfaToken)` → `Authenticator[]` (`{ id, authenticatorType: 'otp'|'oob'|'recovery-code', oobChannel?, active, name? }`)
- `mfa.getEnrollmentFactors(mfaToken)` → `{ type }[]`
- `mfa.enroll({ mfaToken, factorType: 'otp'|'sms'|'email'|'voice'|'push' })` → OTP: `{ barcodeUri, secret, recoveryCodes? }`; OOB: `{ oobCode }` (`phoneNumber` E.164 for sms/voice, `email` for email)
- `mfa.challenge({ mfaToken, challengeType: 'otp'|'oob', authenticatorId })` → `{ challengeType, oobCode?, bindingMethod? }` (`oobCode` only for `'oob'`); pick the type from the authenticator's `authenticatorType`. Challenge an enrolled `oob` factor before verify: the challenge sends the code and returns the `oobCode` that verify needs. For `otp` the challenge is optional: verify directly with the code from the authenticator app. Right after `enroll`, verify an OOB factor with the enrollment `oobCode` (+ `bindingCode`) and an OTP factor with the app's code. A `'recovery-code'` authenticator is never challenged: go straight to `verify({ mfaToken, recoveryCode })`.
- `mfa.verify({ mfaToken, otp })` / `({ mfaToken, oobCode, bindingCode? })` / `({ mfaToken, recoveryCode })` → token data, cached in the SDK. A recovery-code verify may return a new `recovery_code`; show it once. `verify` does not update `useAuth0()` state: afterwards retry the original `getAccessTokenSilently` with the same `audience`/`scope`. It is served from the cache and syncs `user`/`isAuthenticated`.

Errors: `MfaEnrollmentError`, `MfaChallengeError`, `MfaVerifyError` (from `@auth0/auth0-react`).

## Gotchas

- The `mfa_token` context lives only in memory, for 10 minutes. After a reload or redirect (or on expiry), `verify`, `getAuthenticators` and `getEnrollmentFactors` throw (`mfa_context_not_found` / `invalid_request`): re-run the original `getAccessTokenSilently` to get a new `mfa_token`. `enroll` and `challenge` don't check it.
- Treat `mfa_token` as a bearer credential: never put it in a URL, never log it, keep it only in memory briefly.
- Show `barcodeUri`, the OTP `secret` and recovery codes once; never persist them.

Tenant MFA setup, the step-up protocol values (`acr_values`, `max_age=0`), `amr` claim values, and MFA error codes are SDK-independent and not covered here.
