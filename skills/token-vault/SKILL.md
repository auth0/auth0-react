---
name: token-vault
description: Use when adding Token Vault (Connected Accounts / calling third-party APIs with the user's connection token) to a React app built with @auth0/auth0-react — linking a provider account from the browser.
metadata:
  library_version: 2.32.0
---

# @auth0/auth0-react — Token Vault

**Minimum version:** 2.9.0 (`connectAccountWithRedirect` with the top-level `scopes` option).

A React SPA is a public client: it only links the provider account (Connected Accounts) and never receives the provider token. Your backend does the exchange.

## Connect an account

```jsx
import { Auth0Provider, useAuth0 } from '@auth0/auth0-react';

export function Root({ children }) {
  return (
    <Auth0Provider
      domain="<AUTH0_DOMAIN>"
      clientId="<AUTH0_CLIENT_ID>"
      authorizationParams={{ redirect_uri: window.location.origin, audience: '<YOUR_API_IDENTIFIER>' }}
      useRefreshTokens         // required
      useMrrt                  // required
      useRefreshTokensFallback // keeps the connect callback working after the redirect (see Gotchas)
      onRedirectCallback={(appState) => {
        // appState.connectedAccount ({ id, connection, scopes, access_type, created_at }) is set only after a connect redirect
        window.history.replaceState({}, document.title, appState?.returnTo ?? window.location.pathname);
      }}
    >
      {children}
    </Auth0Provider>
  );
}

export function ConnectGoogleCalendar() {
  const { connectAccountWithRedirect } = useAuth0();
  const connect = () =>
    connectAccountWithRedirect({
      connection: 'google-oauth2',
      scopes: ['openid', 'profile', 'https://www.googleapis.com/auth/calendar.readonly'],
    }).catch(console.error); // MyAccountApiError if the connect request is rejected
  return <button onClick={connect}>Connect Google Calendar</button>;
}
```

## Gotchas

- `useRefreshTokens` and `useMrrt` are both required: the SDK gets the My Account API (`https://<domain>/me/`) token from the refresh token through MRRT. With refresh tokens but no `useMrrt`, the connect call throws `MissingRefreshTokenError`.
- The provider redirect reloads the page and empties the default in-memory cache, so the connect callback has no refresh token to get the `/me/` token from and fails with `MissingRefreshTokenError` (in `useAuth0().error`). `useRefreshTokensFallback` lets the SDK fall back to silent authentication there; that doesn't work where the browser blocks third-party cookies unless the tenant uses a custom domain. `cacheLocation="localstorage"` avoids the fallback but exposes the refresh token to XSS.
- The Provider completes the `connect_code` callback itself. Don't call `handleRedirectCallback`; `skipRedirectCallback` skips connect callbacks too.
- `onRedirectCallback` runs once, after the app's first render and just before `isLoading` turns false. To show `appState.connectedAccount`, put it in React state or context from the callback, or read your stored copy once `isLoading` is false; a `useState` initializer reads it too early.
- A rejected connect request rejects the `connectAccountWithRedirect` promise (`MyAccountApiError`). A failure after the provider redirect shows up in `useAuth0().error`.
- `useDpop` is optional for Connected Accounts. If the API or tenant requires DPoP, set `useDpop` and call your API through `createFetcher({ dpopNonceId: '<id>' }).fetchWithAuth(url)` from `useAuth0()`; a hand-built `Authorization` header carries no proof. The API must then verify DPoP.

Tenant setup (grant types, refresh-token rotation, Custom API Client, My Account API and MRRT policy, connection settings), the exchange protocol values, and Token Vault error codes are SDK-independent and not covered here.
