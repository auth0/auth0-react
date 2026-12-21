---
name: organizations
description: Use when adding Auth0 Organizations to a React app built with @auth0/auth0-react — org login, accepting invitation links, and reading org_id.
metadata:
  library_version: 2.32.0
---

# @auth0/auth0-react — Organizations

**Minimum version:** 2.0.0.

Pass `organization` and `invitation` inside `authorizationParams`; the invitation route forwards the link's own `organization`. `organization` is an ID (`org_…`, checked against the ID token's `org_id`) or, from 2.2.0, a name (checked against `org_name`, which must then be in the ID token).

```tsx
import { useEffect, useRef } from 'react';
import { useAuth0 } from '@auth0/auth0-react';

function InvitationLanding() {
  const { isLoading, loginWithRedirect } = useAuth0();
  const started = useRef(false);
  useEffect(() => {
    if (isLoading || started.current) return; // wait for the Provider's init
    const params = new URLSearchParams(window.location.search);
    const invitation = params.get('invitation');
    const organization = params.get('organization');
    if (!invitation || !organization) return;
    started.current = true; // StrictMode runs effects twice
    loginWithRedirect({ authorizationParams: { organization, invitation } });
  }, [isLoading, loginWithRedirect]);
  return null;
}

// Org login from a user action:
// <button onClick={() => loginWithRedirect({ authorizationParams: { organization: 'org_abc123' } })}>Log in</button>
// After login: useAuth0().user?.org_id
```

## Gotchas

- Call `loginWithRedirect` from an event handler or a one-shot effect guarded on `!isLoading`, never during render. An unguarded effect fires again after the redirect back and loops.
- Switching organization needs a fresh `loginWithRedirect({ authorizationParams: { organization } })`. `getAccessTokenSilently` won't switch: the token cache key has no organization and refresh tokens stay bound to the old one, so tokens cached for other audiences keep the old organization until they expire.

Tenant setup (application organization settings, connections, invitation prerequisites), the invitation link format, and `org_id`/`org_name` token semantics are SDK-independent and not covered here.
