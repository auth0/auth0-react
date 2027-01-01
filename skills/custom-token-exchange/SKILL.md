---
name: custom-token-exchange
description: Use when adding Custom Token Exchange (exchanging an external or legacy token for Auth0 tokens) to an app built with @auth0/auth0-react — signing the user in with the exchanged token, or getting tokens without changing the session.
metadata:
  library_version: 2.32.0
---

# @auth0/auth0-react — Custom Token Exchange

**Minimum version:** 2.13.0 (`loginWithCustomTokenExchange`); 2.17.0 for the session-free `customTokenExchange`.

Options are snake_case (they pass through to spa-js).

```jsx
import { useAuth0 } from '@auth0/auth0-react';

function PartnerSignIn({ externalToken }) {
  const { loginWithCustomTokenExchange } = useAuth0();

  const signIn = async () => {
    await loginWithCustomTokenExchange({
      subject_token: externalToken,
      subject_token_type: 'urn:acme:legacy-token',
      audience: 'https://api.example.com',
      scope: 'openid profile email',
    });
    // user / isAuthenticated update. Tokens only (2.17.0+): `customTokenExchange` from the same useAuth0()
  };

  return <button onClick={signIn}>Sign in</button>;
}
```

## Gotchas

- Call the method from `useAuth0()`, not a separately created spa-js client; otherwise `user` and `isAuthenticated` never update.
- `exchangeToken` is the deprecated alias; use `loginWithCustomTokenExchange`.
- Both methods return the raw token response. Without the SDK's token worker (for example `cacheLocation="localstorage"`, a custom `cache`, or no `Worker` support) it can contain `refresh_token`: never store or log it.
- For delegation or impersonation, pass `actor_token` and `actor_token_type` to `customTokenExchange`. `organization` (ID or name) works on both methods.
- Both methods can throw `MfaRequiredError` (2.19.0+); see the `mfa` skill.

Tenant setup (client enablement, the Custom Token Exchange Action and profile), `subject_token_type` rules, and CTE error codes are SDK-independent and not covered here.
