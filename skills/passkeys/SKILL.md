---
name: passkeys
description: Use when adding passkey sign-up/sign-in to an app built with @auth0/auth0-react — in-app passkey buttons via the useAuth0 passkey API, or hosted Universal Login passkeys.
metadata:
  library_version: 2.32.0
---

# @auth0/auth0-react — Passkeys

**Minimum version:** 2.18.0 (`passkey.continueSignup` for identifier verification: 2.29.0).

With Universal Login passkeys enabled on the connection, the existing `loginWithRedirect` needs no change. For passkey sign-up/sign-in inside the app's own UI, use `passkey.signup` / `passkey.login`.

```tsx
import { Auth0Provider, useAuth0 } from '@auth0/auth0-react';

<Auth0Provider
  domain="YOUR_CUSTOM_DOMAIN"
  clientId="YOUR_CLIENT_ID"
  authorizationParams={{ redirect_uri: window.location.origin }}
  useRefreshTokens
>
  <App />
</Auth0Provider>

// in a component
const { passkey } = useAuth0();
const signUp = () => passkey.signup({ email }); // new user: challenge + navigator.credentials.create() + token exchange
const logIn = () => passkey.login();            // returning user; isAuthenticated/user update on resolve
```

## Gotchas

- `useRefreshTokens` is required, and Refresh Token Rotation must be on for the application. A passkey login sets no Auth0 session cookie, so without it `getAccessTokenSilently()` fails with `login_required` or returns another session's user.
- With identifier verification enabled on the connection, `passkey.signup()` throws `PasskeyVerificationRequiredError` (`error.verificationRequired`). Collect a code for every identifier in `error.verificationRequired` and pass them all: `passkey.continueSignup({ email: code })`, or `{ email: emailCode, phone: phoneCode }` when both are listed (2.29.0+). `PasskeyVerificationRequiredError` extends `GenericError`, not `PasskeyError`.
- `passkey.*` throws `PasskeyError` with `error.code === 'passkey_not_supported'` (no WebAuthn in this browser) or `'passkey_cancelled'` (no credential returned). It carries `.code`, not `.error`. A rejected `navigator.credentials` call (for example `NotAllowedError` when the user dismisses the prompt) is not wrapped and reaches you unchanged, so treat it as a cancel too.
- `passkey.*` can also throw `MfaRequiredError` (2.19.0+); see the `mfa` skill.

Tenant passkey setup (custom domain, passkey grant, connection settings, device settings), the shared protocol and the My Account enrollment prerequisites are SDK-independent and not covered here.
