# Examples

- [Use with a Class Component](#use-with-a-class-component)
- [Protect a Route](#protect-a-route)
- [Call an API](#call-an-api)
- [Use Auth0 outside of React](#use-auth0-outside-of-react)
- [Protecting a route in a `react-router-dom v7` app](#protecting-a-route-in-a-react-router-dom-v7-app)
- [Protecting a route in a Gatsby app](#protecting-a-route-in-a-gatsby-app)
- [Protecting a route in a Next.js app (in SPA mode)](#protecting-a-route-in-a-nextjs-app-in-spa-mode)
- [Using with the Next.js App Router (Server Components)](#using-with-the-nextjs-app-router-server-components)
- [Use with Auth0 organizations](#use-with-auth0-organizations)
- [Protecting a route with a claims check](#protecting-a-route-with-a-claims-check)
- [Device-bound tokens with DPoP](#device-bound-tokens-with-dpop)
- [Using Multi Resource Refresh Tokens](#using-multi-resource-refresh-tokens)
- [Revoke Refresh Token](#revoke-refresh-token)
- [Online Access (Online Refresh Tokens)](#online-access-online-refresh-tokens)
- [Connect Accounts for using Token Vault](#connect-accounts-for-using-token-vault)
- [Access SDK Configuration](#access-sdk-configuration)
- [Multi-Factor Authentication (MFA)](#multi-factor-authentication-mfa)
- [Step-Up Authentication](#step-up-authentication)
- [Native to Web SSO](#native-to-web-sso)
- [Passkeys](#passkeys)
- [MyAccount API](#myaccount-api)
- [Session Expiry from Upstream IdP (IPSIE)](#session-expiry-from-upstream-idp-ipsie)
- [Use Suspense for loading state (React 19+)](#use-suspense-for-loading-state-react-19)
- [Enterprise Connect](#enterprise-connect)
- [Forcing an Experiment Center variant](#forcing-an-experiment-center-variant)
- [Anonymous Sessions](#anonymous-sessions)

## Use with a Class Component

Use the `withAuth0` higher order component to add the `auth0` property to Class components:

```jsx
import React, { Component } from 'react';
import { withAuth0 } from '@auth0/auth0-react';

class Profile extends Component {
  render() {
    // `this.props.auth0` has all the same properties as the `useAuth0` hook
    const { user } = this.props.auth0;
    return <div>Hello {user.name}</div>;
  }
}

export default withAuth0(Profile);
```

## Protect a Route

Protect a route component using the `withAuthenticationRequired` higher order component. Visits to this route when unauthenticated will redirect the user to the login page and back to this page after login:

```jsx
import React from 'react';
import { withAuthenticationRequired } from '@auth0/auth0-react';

const PrivateRoute = () => <div>Private</div>;

export default withAuthenticationRequired(PrivateRoute, {
  // Show a message while the user waits to be redirected to the login page.
  onRedirecting: () => <div>Redirecting you to the login page...</div>,
});
```

**Note** If you are using a custom router, you will need to supply the `Auth0Provider` with a custom `onRedirectCallback` method to perform the action that returns the user to the protected page. See examples for [react-router](https://github.com/auth0/auth0-react/blob/main/EXAMPLES.md#1-protecting-a-route-in-a-react-router-dom-app), [Gatsby](https://github.com/auth0/auth0-react/blob/main/EXAMPLES.md#2-protecting-a-route-in-a-gatsby-app) and [Next.js](https://github.com/auth0/auth0-react/blob/main/EXAMPLES.md#3-protecting-a-route-in-a-nextjs-app-in-spa-mode).

## Call an API

Call a protected API with an Access Token:

```jsx
import React, { useEffect, useState } from 'react';
import { useAuth0 } from '@auth0/auth0-react';

const Posts = () => {
  const { getAccessTokenSilently } = useAuth0();
  const [posts, setPosts] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const token = await getAccessTokenSilently({
          authorizationParams: {
            audience: 'https://api.example.com/',
            scope: 'read:posts',
          },
        });
        const response = await fetch('https://api.example.com/posts', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setPosts(await response.json());
      } catch (e) {
        // Handle errors such as `login_required` and `consent_required` by re-prompting for a login
        console.error(e);
      }
    })();
  }, [getAccessTokenSilently]);

  if (!posts) {
    return <div>Loading...</div>;
  }

  return (
    <ul>
      {posts.map((post, index) => {
        return <li key={index}>{post}</li>;
      })}
    </ul>
  );
};

export default Posts;
```

### Handling network errors

If the request to Auth0's token endpoint fails (for example, the device is offline or a browser extension blocks it), `getAccessTokenSilently` throws a `NetworkError` after retrying. If the request times out, it throws a `TimeoutError` instead. Without refresh tokens, `getAccessTokenSilently` first loads an iframe, which can't detect network failures, so being offline usually gives a `TimeoutError`.

These errors don't mean the user's session is invalid, so show an offline message or retry later instead of asking the user to log in again:

```jsx
import { useAuth0, NetworkError, TimeoutError } from '@auth0/auth0-react';

const CallApiButton = () => {
  const { getAccessTokenSilently } = useAuth0();

  const callApi = async () => {
    try {
      const token = await getAccessTokenSilently();
      // call your API
    } catch (e) {
      if (e instanceof NetworkError || e instanceof TimeoutError) {
        // temporary network issue: show an offline message or retry later
        return;
      }
      throw e;
    }
  };

  return <button onClick={callApi}>Call API</button>;
};
```

If you create your own `Auth0Client` and pass it with the `client` prop (see [Use Auth0 outside of React](#use-auth0-outside-of-react)), import `NetworkError` and `TimeoutError` from `@auth0/auth0-spa-js` instead. auth0-react bundles its own copy of auth0-spa-js, so its classes won't match errors from your client.

If the login callback fails this way, the `error` from `useAuth0()` is a `NetworkError` or `TimeoutError`. The login can't be retried, so start a new one once the network is back.

## Use Auth0 outside of React

If you need to share an `Auth0Client` instance between the React tree and code that has no access to React's lifecycle — such as TanStack Start client function middleware — create an `Auth0Client` and pass it to `Auth0Provider` via the `client` prop.

```jsx
// auth0-client.js
import { Auth0Client } from '@auth0/auth0-spa-js';

export const auth0Client = new Auth0Client({
  domain: 'YOUR_AUTH0_DOMAIN',
  clientId: 'YOUR_AUTH0_CLIENT_ID',
  authorizationParams: {
    redirect_uri: window.location.origin,
  },
});
```

Pass the client to `Auth0Provider`:

```jsx
import { Auth0Provider } from '@auth0/auth0-react';
import { auth0Client } from './auth0-client';

export default function App() {
  return (
    <Auth0Provider client={auth0Client}>
      <MyApp />
    </Auth0Provider>
  );
}
```

> **Note:**
> - The raw `Auth0Client` method is `getTokenSilently()`, not `getAccessTokenSilently()`. They share the same token cache but the hook version also updates React state.
> - Calling methods on the raw client does not update React state. For token fetching this is fine since the cache is shared. Avoid calling `client.logout()` directly — use the `logout` method from `useAuth0` instead so React state stays in sync.

Use the same client instance in a TanStack Start client function middleware:

```js
import { createMiddleware } from '@tanstack/react-start';
import { auth0Client } from './auth0-client';

export const authMiddleware = createMiddleware({ type: 'function' }).client(
  async ({ next }) => {
    const token = await auth0Client.getTokenSilently();
    return next({
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },
);
```

## Custom token exchange

Exchange an external subject token for Auth0 tokens using the token exchange flow (RFC 8693):

```jsx
import React, { useState } from 'react';
import { useAuth0 } from '@auth0/auth0-react';

const TokenExchange = () => {
  const { loginWithCustomTokenExchange } = useAuth0();
  const [tokens, setTokens] = useState(null);
  const [error, setError] = useState(null);

  const handleExchange = async (externalToken) => {
    try {
      const tokenResponse = await loginWithCustomTokenExchange({
        subject_token: externalToken,
        subject_token_type: 'urn:your-company:legacy-system-token',
        audience: 'https://api.example.com/',
        scope: 'openid profile email',
      });

      setTokens(tokenResponse);
      setError(null);

      // Use the returned tokens
      console.log('Access Token:', tokenResponse.access_token);
      console.log('ID Token:', tokenResponse.id_token);
    } catch (e) {
      console.error('Token exchange failed:', e);
      setError(e.message);
    }
  };

  return (
    <div>
      <button onClick={() => handleExchange('your-external-token')}>
        Exchange Token
      </button>
      {tokens && <div>Token exchange successful!</div>}
      {error && <div>Error: {error}</div>}
    </div>
  );
};

export default TokenExchange;
```

> **Note:** The `exchangeToken` method is deprecated and will be removed in the next major version. Use `loginWithCustomTokenExchange` instead.

**Important Notes:**
- The `subject_token_type` must be a namespaced URI under your organization's control
- The external token must be validated in Auth0 Actions using strong cryptographic verification
- This method implements RFC 8693 token exchange grant type
- The audience and scope can be provided directly in the options or will fall back to SDK defaults
- **State Management:** This method triggers the `GET_ACCESS_TOKEN_COMPLETE` action internally upon completion. This ensures that the SDK's `isLoading` and `isAuthenticated` states behave identically to the standard `getAccessTokenSilently` flow.

### Delegation and Impersonation

Use `customTokenExchange` when one principal needs to act on behalf of another — for example, an AI agent acting on behalf of a user. Unlike `loginWithCustomTokenExchange`, this method has no side effects: it does not update the session or affect `isAuthenticated` / `user`.

Pass `actor_token` and `actor_token_type` alongside the subject token to identify the acting party per [RFC 8693](https://tools.ietf.org/html/rfc8693):

```jsx
import React, { useState } from 'react';
import { useAuth0 } from '@auth0/auth0-react';

const DelegatedAction = () => {
  const { customTokenExchange } = useAuth0();
  const [accessToken, setAccessToken] = useState(null);
  const [error, setError] = useState(null);

  const handleDelegation = async (userToken, agentToken) => {
    try {
      const tokenResponse = await customTokenExchange({
        subject_token: userToken,
        subject_token_type: 'urn:acme:user-token',
        actor_token: agentToken,
        actor_token_type: 'https://idp.example.com/token-type/agent',
        audience: 'https://api.example.com',
      });

      setAccessToken(tokenResponse.access_token);
      setError(null);

      // Use tokenResponse.access_token to call a downstream API
      // The current user session is unchanged
    } catch (e) {
      console.error('Delegation failed:', e);
      setError(e.message);
    }
  };

  return (
    <div>
      <button onClick={() => handleDelegation('<USER_TOKEN>', '<AGENT_TOKEN>')}>
        Act on Behalf of User
      </button>
      {accessToken && <div>Delegation successful!</div>}
      {error && <div>Error: {error}</div>}
    </div>
  );
};

export default DelegatedAction;
```

[Token Exchange Documentation](https://auth0.com/docs/authenticate/login/token-exchange)
[RFC 8693 Spec](https://tools.ietf.org/html/rfc8693)

## Protecting a route in a `react-router-dom v7` app

We need to access the `useNavigate` hook so we can use `navigate` in `onRedirectCallback` to return us to our `returnUrl`.

In order to access `useNavigate` when defining our `Auth0Provider` we must nest it in `BrowserRouter` and use the navigate method from the hook in our `onRedirectCallback` config.

We can then use the `withAuthenticationRequired` HOC (Higher Order Component) to create a `ProtectedRoute` component that redirects anonymous users to the login page, before returning them to the protected route:

```jsx
import React from 'react';
import { Route, BrowserRouter, Routes, useNavigate } from 'react-router-dom';
import { Auth0Provider, withAuthenticationRequired } from '@auth0/auth0-react';
import Profile from './Profile';
import Settings from './Settings';

// Pattern 1: Direct usage at module level
const ProtectedProfile = withAuthenticationRequired(Profile, {
  onRedirecting: () => <div>Redirecting to login...</div>,
});

// Pattern 2: Factory pattern (use when you need hooks in the wrapper)
const createProtectedRoute = (Component, options) => {
  const ProtectedComponent = withAuthenticationRequired(Component, options);
  return (props) => {
    // You can use any React hooks here (useParams, useLocation, useAuth0, etc.)
    return <ProtectedComponent {...props} />;
  };
};

const ProtectedSettings = createProtectedRoute(Settings, {
  onRedirecting: () => <div>Redirecting to login...</div>,
});

const Auth0ProviderWithRedirectCallback = ({ children, ...props }) => {
  const navigate = useNavigate();
  const onRedirectCallback = (appState) => {
    navigate((appState && appState.returnTo) || window.location.pathname);
  };
  return (
    <Auth0Provider onRedirectCallback={onRedirectCallback} {...props}>
      {children}
    </Auth0Provider>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <Auth0ProviderWithRedirectCallback
        domain="YOUR_AUTH0_DOMAIN"
        clientId="YOUR_AUTH0_CLIENT_ID"
        authorizationParams={{
          redirect_uri: window.location.origin,
        }}
      >
        <Routes>
          <Route path="/" exact />
          <Route path="/profile" element={<ProtectedProfile />} />
          <Route path="/settings" element={<ProtectedSettings />} />
        </Routes>
      </Auth0ProviderWithRedirectCallback>
    </BrowserRouter>
  );
}
```

See [react-router example app](./examples/vite-react-router)

## Protecting a route in a Gatsby app

Wrap the root element in your `Auth0Provider` to configure the SDK and setup the context for the `useAuth0` hook.

The `onRedirectCallback` will use `gatsby`'s `navigate` function to return the user to the protected route after the login:

```jsx
// gatsby-browser.js
import React from 'react';
import { Auth0Provider } from '@auth0/auth0-react';
import { navigate } from 'gatsby';

const onRedirectCallback = (appState) => {
  // Use Gatsby's navigate method to replace the url
  navigate(appState?.returnTo || '/', { replace: true });
};

export const wrapRootElement = ({ element }) => {
  return (
    <Auth0Provider
      domain="YOUR_AUTH0_DOMAIN"
      clientId="YOUR_AUTH0_CLIENT_ID"
      onRedirectCallback={onRedirectCallback}
      authorizationParams={{
        redirect_uri: window.location.origin,
      }}
    >
      {element}
    </Auth0Provider>
  );
};
```

Create a page that you want to be protected, e.g. a profile page, and wrap it in the `withAuthenticationRequired` HOC:

```jsx
// src/pages/profile.js
import React from 'react';
import { useAuth0, withAuthenticationRequired } from '@auth0/auth0-react';

const Profile = () => {
  const { user } = useAuth0();
  return (
    <ul>
      <li>Name: {user.nickname}</li>
      <li>E-mail: {user.email}</li>
    </ul>
  );
};

// Wrap the component in the withAuthenticationRequired handler
export default withAuthenticationRequired(Profile);
```

See [Gatsby example app](./examples/gatsby-app)

## Protecting a route in a Next.js app (in SPA mode)

Wrap the root element in your `Auth0Provider` to configure the SDK and setup the context for the `useAuth0` hook.

The `onRedirectCallback` will use `next`'s `Router.replace` function to return the user to the protected route after the login:

```jsx
// pages/_app.js
import React from 'react';
import App from 'next/app';
import Router from 'next/router';
import { Auth0Provider } from '@auth0/auth0-react';

const onRedirectCallback = (appState) => {
  // Use Next.js's Router.replace method to replace the url
  Router.replace(appState?.returnTo || '/');
};

class MyApp extends App {
  render() {
    const { Component, pageProps } = this.props;
    return (
      <Auth0Provider
        domain="YOUR_AUTH0_DOMAIN"
        clientId="YOUR_AUTH0_CLIENT_ID"
        onRedirectCallback={onRedirectCallback}
        authorizationParams={{
          redirect_uri:
            typeof window !== 'undefined' ? window.location.origin : undefined,
        }}
      >
        <Component {...pageProps} />
      </Auth0Provider>
    );
  }
}

export default MyApp;
```

Create a page that you want to be protected, e.g. a profile page, and wrap it in the `withAuthenticationRequired` HOC:

```jsx
// pages/profile.js
import React from 'react';
import { useAuth0, withAuthenticationRequired } from '@auth0/auth0-react';

const Profile = () => {
  const { user } = useAuth0();
  return (
    <ul>
      <li>Name: {user.nickname}</li>
      <li>E-mail: {user.email}</li>
    </ul>
  );
};

// Wrap the component in the withAuthenticationRequired handler
export default withAuthenticationRequired(Profile);
```

See [Next.js example app](./examples/nextjs-app)

## Using with the Next.js App Router (Server Components)

In the Next.js App Router every module is a React Server Component by default. `@auth0/auth0-react` is a client-only library (it relies on React hooks and browser APIs), and its published ESM and CommonJS bundles ship the `'use client'` directive baked in. That means you can import `Auth0Provider` **directly** into a Server Component such as your root `app/layout.tsx`, without writing your own `'use client'` wrapper.

The `redirect_uri` value is evaluated where the JSX is authored — the Server Component — where `window` is not available. So pass an explicit `redirect_uri` from an environment variable (or another value known at build/server time) rather than `window.location.origin`:

```tsx
// app/layout.tsx  (Server Component, no 'use client' directive needed)
import { Auth0Provider } from '@auth0/auth0-react';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Auth0Provider
          domain={process.env.NEXT_PUBLIC_AUTH0_DOMAIN as string}
          clientId={process.env.NEXT_PUBLIC_AUTH0_CLIENT_ID as string}
          authorizationParams={{
            redirect_uri: process.env.NEXT_PUBLIC_BASE_URL as string,
          }}
        >
          {children}
        </Auth0Provider>
      </body>
    </html>
  );
}
```

Any component that **calls** a hook such as `useAuth0()` runs on the client, so that component must be a Client Component. Because `useAuth0()` reads the client-side Auth0 context, the component that calls it must be marked with `'use client'`.

```tsx
// app/page.tsx
'use client';

import { useAuth0 } from '@auth0/auth0-react';

export default function Home() {
  const { isAuthenticated, isLoading, loginWithRedirect, logout, user } =
    useAuth0();

  if (isLoading) return <p>Loading...</p>;

  return isAuthenticated ? (
    <>
      <p>Signed in as {user?.name}</p>
      <button
        onClick={() =>
          logout({ logoutParams: { returnTo: window.location.origin } })
        }
      >
        Log out
      </button>
    </>
  ) : (
    <button onClick={() => loginWithRedirect()}>Log in</button>
  );
}
```

Reading `window.location.origin` is safe here precisely because `app/page.tsx` is a Client Component (marked with `'use client'`), so `window` exists at runtime — unlike in the Server Component above.

In short: the provider can live in a Server Component, while components that consume the hooks opt into the client, exactly as with any other client-only React library.

## Use with Auth0 organizations

[Organizations](https://auth0.com/docs/organizations) is a set of features that provide better support for developers who build and maintain SaaS and Business-to-Business (B2B) applications. Note that Organizations is currently only available to customers on our Enterprise and Startup subscription plans.

To log the user in to an organization, you should specify the organization in the `Auth0Provider` props.

```jsx
ReactDOM.render(
  <React.StrictMode>
    <Auth0Provider
      domain="YOUR_AUTH0_DOMAIN"
      clientId="YOUR_AUTH0_CLIENT_ID"
      authorizationParams={{
        organization: "YOUR_ORGANIZATION_ID_OR_NAME",
        redirect_uri: window.location.origin,
      }}
    >
      <App />
    </Auth0Provider>
  </React.StrictMode>,
  document.getElementById('root')
);
```

To accept an invite from an organization, you should call `loginWithRedirect` with the `invitation` and `organization` parameters.

```jsx
import React from 'react';
import ReactDOM from 'react-dom';
import { Auth0Provider, useAuth0 } from '@auth0/auth0-react';

const App = () => {
  const { loginWithRedirect } = useAuth0();
  const url = window.location.href;
  const inviteMatches = url.match(/invitation=([^&]+)/);
  const orgMatches = url.match(/organization=([^&]+)/);
  if (inviteMatches && orgMatches) {
    loginWithRedirect({
      authorizationParams: {
        organization: orgMatches[1],
        invitation: inviteMatches[1],
      }
    });
  }
  return <div>...</div>;
};
```

## Protecting a route with a claims check

In order to protect a route with a claims check alongside an authentication required check, you can create a HOC that will wrap your component and use that to check that the user has the required claims.

```jsx
const withClaimCheck = (Component, myClaimCheckFunction, returnTo) => {
  const { user } =  useAuth0();
  if (myClaimCheckFunction(user)) {
    return <Component />
  }
  Router.push(returnTo);
}

const checkClaims = (claim?: User) => claim?.['https://my.app.io/jwt/claims']?.ROLE?.includes('ADMIN');

// Usage
const Page = withAuthenticationRequired(
  withClaimCheck(Component, checkClaims, '/missing-roles' )
);
```

## Device-bound tokens with DPoP

**Demonstrating Proof-of-Possession** —or simply **DPoP**— is a recent OAuth 2.0 extension defined in [RFC9449](https://datatracker.ietf.org/doc/html/rfc9449).

It defines a mechanism for securely binding tokens to a specific device using cryptographic signatures. Without it, **a token leak caused by XSS or other vulnerabilities could allow an attacker to impersonate the real user.**

To support DPoP in `auth0-react`, some APIs available in modern browsers are required:

- [Crypto API](https://developer.mozilla.org/en-US/docs/Web/API/Crypto): allows to create and use cryptographic keys, which are used to generate the proofs (i.e. signatures) required for DPoP.

- [IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API): enables the use of cryptographic keys [without exposing the private material](https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto#storing_keys).

The following OAuth 2.0 flows are currently supported by `auth0-react`:

- [Authorization Code Flow](https://auth0.com/docs/get-started/authentication-and-authorization-flow/authorization-code-flow) (`authorization_code`).

- [Refresh Token Flow](https://auth0.com/docs/secure/tokens/refresh-tokens) (`refresh_token`).

- [Custom Token Exchange Flow](https://auth0.com/docs/authenticate/custom-token-exchange) (`urn:ietf:params:oauth:grant-type:token-exchange`).

> [!IMPORTANT]
> Currently, only the `ES256` algorithm is supported.

### Enabling DPoP

DPoP is disabled by default. To enable it, set the `useDpop` option to `true` when invoking the provider. For example:

```jsx
<Auth0Provider
  domain="YOUR_AUTH0_DOMAIN"
  clientId="YOUR_AUTH0_CLIENT_ID"
  useDpop={true} // 👈
  authorizationParams={{ redirect_uri: window.location.origin }}
>
```

After enabling DPoP, **every new session using a supported OAuth 2.0 flow in Auth0 will begin transparently to use tokens that are cryptographically bound to the current browser**.

> [!IMPORTANT]
> DPoP will only be used for new user sessions created after enabling it. Any previously existing sessions will continue using non-DPoP tokens until the user logs in again.
>
> You decide how to handle this transition. For example, you might require users to log in again the next time they use your application.

> [!NOTE]
> Using DPoP requires storing some temporary data in the user's browser. When you log the user out with `logout()`, this data is deleted.

> [!TIP]
> If all your clients are already using DPoP, you may want to increase security by making Auth0 reject any non-DPoP interactions. See [the docs on Sender Constraining](https://auth0.com/docs/secure/sender-constraining/configure-sender-constraining) for details.

### Using DPoP in your own requests

You use a DPoP token the same way as a "traditional" access token, except it must be sent to the server with an `Authorization: DPoP <token>` header instead of the usual `Authorization: Bearer <token>`.

To determine the type of a token, use the `detailedResponse` option in `getAccessTokenSilently()` to access the `token_type` property, which will be either `DPoP` or `Bearer`.

For internal requests sent by `auth0-react` to Auth0, simply enable the `useDpop` option and **every interaction with Auth0 will be protected**.

However, **to use DPoP with a custom, external API, some additional work is required**. The `useAuth()` hook provides some low-level methods to help with this:

- `getDpopNonce()`
- `setDpopNonce()`
- `generateDpopProof()`

However, due to the nature of how DPoP works, **this is not a trivial task**:

- When a nonce is missing or expired, the request may need to be retried.
- Received nonces must be stored and managed.
- DPoP headers must be generated and included in every request, and regenerated for retries.

Because of this, we recommend using the provided `fetchWithAuth()` method, which **handles all of this for you**.

#### Simple usage

The `fetchWithAuth()` method is a drop-in replacement for the native `fetch()` function from the Fetch API, so if you're already using it, the change will be minimal.

For example, if you had this code:

```js
await fetch('https://api.example.com/foo', {
  method: 'GET',
  headers: { 'user-agent': 'My Client 1.0' }
});

console.log(response.status);
console.log(response.headers);
console.log(await response.json());
```

You would change it as follows:

```js
const { createFetcher } = useAuth0();

const fetcher = createFetcher({
  dpopNonceId: 'my_api_request'
});

await fetcher.fetchWithAuth('https://api.example.com/foo', {
  method: 'GET',
  headers: { 'user-agent': 'My Client 1.0' }
});

console.log(response.status);
console.log(response.headers);
console.log(await response.json());
```

When using `fetchWithAuth()`, the following will be handled for you automatically:

- Use `getAccessTokenSilently()` to get the access token to inject in the headers.
- Generate and inject DPoP headers when needed.
- Store and update any DPoP nonces.
- Handle retries caused by a rejected nonce.

> [!IMPORTANT]
> If DPoP is enabled in the provider, a `dpopNonceId` **must** be present in the `createFetcher()` parameters, since it’s used to keep track of the DPoP nonces for each request.

#### Advanced usage

If you need something more complex than the example above, you can provide a custom implementation in the `fetch` property.

However, since `auth0-react` needs to make decisions based on HTTP responses, your implementation **must return an object with _at least_ two properties**:

1. `status`: the response status code as a number.
2. `headers`: the response headers as a plain object or as a Fetch API’s Headers-like interface.

Whatever it returns, it will be passed as the output of the `fetchWithAuth()` method.

Your implementation will be called with a standard, ready-to-use [Request](https://developer.mozilla.org/en-US/docs/Web/API/Request) object, which will contain any headers needed for authorization and DPoP usage (if enabled). Depending on your needs, you can use this object directly or treat it as a container with everything required to make the request your own way.

##### Example with `axios`

```js
const { createFetcher } = useAuth0();

const fetcher = createFetcher({
  dpopNonceId: 'my_api_request',
  fetch: (request) =>
    // The `Request` object has everything you need to do a request in a
    // different library. Make sure that your output meets the requirements
    // about the `status` and `headers` properties.
    axios.request({
      url: request.url,
      method: request.method,
      data: request.body,
      headers: Object.fromEntries(request.headers),
      timeout: 2000,
      // etc.
    }),
  },
});

const response = await fetcher.fetchWithAuth('https://api.example.com/foo', {
  method: 'POST',
  body: JSON.stringify({ name: 'John Doe' }),
  headers: { 'user-agent': 'My Client 1.0' },
});

console.log(response.status);
console.log(response.headers);
console.log(response.data);
```

##### Timeouts with native `fetch()`

The Fetch API doesn’t support passing a timeout value directly; instead, you’re expected to use an [AbortSignal](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal). For example:

```js
const { createFetcher } = useAuth0();

const fetcher = createFetcher();

await fetcher.fetchWithAuth('https://api.example.com/foo', {
  signal: AbortSignal.timeout(2000)
});
```

This works, but if you define your request parameters statically when your app starts and then call `fetchWithAuth()` after an indeterminate amount of time, you'll find that **the request will timeout immediately**. This happens because the `AbortSignal` **starts counting time as soon as it is created**.

To work around this, you can pass a thin wrapper over the native `fetch()` so that a new `AbortSignal` is created each time a request is made:

```js
const { createFetcher } = useAuth0();

const fetcher = createFetcher({
  fetch: (request) => fetch(request, { signal: AbortSignal.timeout(2000) })
});

await fetcher.fetchWithAuth('https://api.example.com/foo');
```

##### Having a base URL

If you need to make requests to different endpoints of the same API, passing a `baseUrl` to `createFetcher()` can be useful:

```js
const { createFetcher } = useAuth0();

const fetcher = createFetcher({
  baseUrl: 'https://api.example.com'
});

await fetcher.fetchWithAuth('/foo'); // => https://api.example.com/foo
await fetcher.fetchWithAuth('/bar'); // => https://api.example.com/bar
await fetcher.fetchWithAuth('/xyz'); // => https://api.example.com/xyz

// If the passed URL is absolute, `baseUrl` will be ignored for convenience:
await fetcher.fetchWithAuth('https://other-api.example.com/foo');
```

##### Passing an access token

The `fetchWithAuth()` method assumes you’re using the SDK to get the access token for the request. This means that by default, it will always call `getAccessTokenSilently()` internally before making the request.

However, if you already have an access token or need to pass specific parameters to `getAccessTokenSilently()`, you can override this behavior with a custom access token factory, like so:

```js
const { createFetcher, getAccessTokenSilently } = useAuth0();

createFetcher({
  getAccessToken: () =>
    getAccessTokenSilently({
      authorizationParams: {
        audience: '<SOME_AUDIENCE>',
        scope: '<SOME_SCOPE>'
        // etc.
      }
    })
});
```

## Using Multi-Resource Refresh Tokens

With **Multi-Resource Refresh Tokens** -or simply **MRRT**- now a refresh token from one API, can be used to request a new access token from another different API. Read more about how MRRT works for browser-based applications to help you decide, wether you need or not, to use this functionality.

- [Multi-Resource Refresh Token](https://auth0.com/docs/secure/tokens/refresh-tokens/multi-resource-refresh-token)

## Enabling MRRT

MRRT is disabled by default. To enable it, set the `useMrrt` option to `true` when invoking the provider. You will need to set `useRefreshTokens` and `useRefreshTokensFallback` to `true` as well For example:

```jsx
<Auth0Provider
  domain="YOUR_AUTH0_DOMAIN"
  clientId="YOUR_AUTH0_CLIENT_ID"
  useRefreshTokens={true}
  useRefreshTokensFallback={true}
  useMrrt={true} // 👈
  authorizationParams={{ redirect_uri: window.location.origin }}
>
```

> [!IMPORTANT]
> In order MRRT to work, it needs a previous configuration setting the refresh token policies.
> Visit [configure and implement MRRT.](https://auth0.com/docs/secure/tokens/refresh-tokens/multi-resource-refresh-token/configure-and-implement-multi-resource-refresh-token)

## Revoke Refresh Token

Invalidate the current refresh token via the `/oauth/revoke` endpoint. Once revoked, the token can no longer be used to obtain new access tokens. This is useful when you want to force re-authentication on the next token request — for example, after a password change or detecting suspicious activity — without performing a full logout.

> [!NOTE]
> This is a no-op if `useRefreshTokens` is not enabled.

```jsx
import { useAuth0 } from '@auth0/auth0-react';

const RevokeTokenButton = () => {
  const { revokeRefreshToken } = useAuth0();

  const handleRevoke = async () => {
    try {
      await revokeRefreshToken();
    } catch (e) {
      console.error(e);
    }
  };

  return <button onClick={handleRevoke}>Revoke Refresh Token</button>;
};

export default RevokeTokenButton;
```

To target a specific audience, pass it as an option:

```jsx
const { revokeRefreshToken } = useAuth0();

await revokeRefreshToken({ audience: 'https://api.example.com' });
```

> [!IMPORTANT]
> With [MRRT](#using-multi-resource-refresh-tokens) enabled, all audiences share the same underlying refresh token — revoking for one audience invalidates it for all of them.

> [!NOTE]
> Revoking the refresh token does not update the React auth state — `isAuthenticated` remains `true` and the current access token stays valid until it expires. The next call to `getAccessTokenSilently` will fail with `login_required`. If you want to immediately tear down the session, call `logout()` after revoking:
> ```js
> const { revokeRefreshToken, logout } = useAuth0();
> await revokeRefreshToken();
> await logout({ openUrl: false });
> ```

## Online Access (Online Refresh Tokens)

> [!NOTE]
> Online Access (Online Refresh Tokens) support via SDKs is currently in Early Access. To request access to this feature, contact your Auth0 representative.

**Online Refresh Tokens (ORTs)** are a refresh token type bound to the lifetime of the user's Auth0 session, unlike the rotating offline refresh tokens described above. An ORT is:

- **Session-bound** — valid only while the underlying Auth0 session is active. When the session ends (logout, idle/absolute session expiry, or an admin revoking the session), the ORT stops working.
- **Non-rotating** — refreshing an access token with an ORT does **not** issue a new refresh token; the same ORT is reused for the life of the session.

Read more about [Online Refresh Tokens](https://auth0.com/docs/secure/tokens/refresh-tokens/online-refresh-tokens/online-refresh-tokens) to decide whether this fits your application.

> [!IMPORTANT]
> Online access requires DPoP. Sender-constraining the token via [DPoP](#device-bound-tokens-with-dpop) is mandatory because the ORT is non-rotating — binding it to the browser's key pair is what mitigates token replay if it is exfiltrated. You must set `useDpop={true}` explicitly; the SDK does not enable it for you.
>
> This also requires `allow_online_access` to be enabled on the resource server you log in with.

> [!WARNING]
> Online Refresh Tokens do not currently support resource servers with **Ephemeral Sessions** enabled. If a resource server has both `allow_online_access` and "Allow for Ephemeral Sessions" enabled, the authorization server issues an Online Refresh Token at login that is then rejected with `invalid_grant` (`"Unknown or invalid refresh token"`) on the very next refresh — this is a known backend limitation, not a client-side defect. Until Ephemeral Sessions support is added for Online Refresh Tokens, disable "Allow for Ephemeral Sessions" on any resource server used with `refreshTokenMode: RefreshTokenMode.Online`.

### Enabling Online Access

Set `refreshTokenMode` to `RefreshTokenMode.Online` together with `useRefreshTokens={true}` and `useDpop={true}`:

```jsx
import { Auth0Provider, RefreshTokenMode } from '@auth0/auth0-react';

<Auth0Provider
  domain="YOUR_AUTH0_DOMAIN"
  clientId="YOUR_AUTH0_CLIENT_ID"
  useRefreshTokens={true} // required — online access is a refresh-token grant
  refreshTokenMode={RefreshTokenMode.Online} // 👈
  useDpop={true} // required — DPoP is mandatory for online access
  authorizationParams={{ redirect_uri: window.location.origin }}
>
```

`refreshTokenMode` defaults to `RefreshTokenMode.Offline` (the rotating refresh tokens described above). Enabling online mode causes the underlying SDK to:

- Send the `online_access` scope to the authorization server (instead of `offline_access`) — you do **not** need to add it to `authorizationParams.scope` yourself.
- Route token renewal through the `refresh_token` grant against `/oauth/token` rather than a hidden iframe.
- Store the non-rotating ORT in the existing cache and reuse it on every refresh, never replacing it.

### Configuration validation

If `refreshTokenMode={RefreshTokenMode.Online}` is set without `useRefreshTokens={true}` and `useDpop={true}`, the underlying `Auth0Client` constructor throws an `InvalidConfigurationError`.

`Auth0Provider` constructs the `Auth0Client` inside `useState()` during render, so this throw surfaces as a React render error — a `try/catch` around `<Auth0Provider />` at the call site will **not** catch it. Wrap `Auth0Provider` in a [React error boundary](https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary) instead:

```jsx
import React from 'react';
import { InvalidConfigurationError } from '@auth0/auth0-react';

class Auth0ConfigErrorBoundary extends React.Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error instanceof InvalidConfigurationError) {
      // this.state.error.error_description includes the suggested fix
      return <div>Auth0 misconfigured: {this.state.error.error_description}</div>;
    }
    if (this.state.error) {
      throw this.state.error;
    }
    return this.props.children;
  }
}

<Auth0ConfigErrorBoundary>
  <Auth0Provider
    domain="YOUR_AUTH0_DOMAIN"
    clientId="YOUR_AUTH0_CLIENT_ID"
    useRefreshTokens={true}
    refreshTokenMode={RefreshTokenMode.Online}
    useDpop={false} // 👈 missing useDpop — throws InvalidConfigurationError, caught by the boundary above
    authorizationParams={{ redirect_uri: window.location.origin }}
  >
    <App />
  </Auth0Provider>
</Auth0ConfigErrorBoundary>
```

### Revoking the Online Refresh Token

Use `revokeRefreshToken()` from the `useAuth0` hook to explicitly revoke the refresh token via the `/oauth/revoke` endpoint:

```jsx
const { revokeRefreshToken } = useAuth0();

await revokeRefreshToken();
// Revoke for a specific audience:
await revokeRefreshToken({ audience: 'https://api.example.com' });
```

> [!WARNING]
> In online mode, `revokeRefreshToken()` behaves differently from offline mode:
> - The ORT **is** revoked at the authorization server, and because it is session-bound, the Auth0 **session is terminated server-side** as part of revocation.
> - The entire local cache is cleared immediately — `isAuthenticated` becomes `false` and `user` becomes `undefined` right away, without waiting for the access token to expire.
>
> In **offline mode**, only the refresh token is invalidated — the cached access token and user profile remain valid until the access token expires.
>
> After calling `revokeRefreshToken()` in online mode, redirect the user to login. For a redirect-based sign-out in either mode, use `logout()` instead.

### Using Online Access with MRRT

Online access is compatible with [MRRT](#using-multi-resource-refresh-tokens): a single ORT can be exchanged for access tokens across the audiences allowed by your refresh-token policies. The ORT remains non-rotating throughout.

```jsx
<Auth0Provider
  domain="YOUR_AUTH0_DOMAIN"
  clientId="YOUR_AUTH0_CLIENT_ID"
  useRefreshTokens={true}
  refreshTokenMode={RefreshTokenMode.Online}
  useDpop={true}
  useMrrt={true} // 👈
  authorizationParams={{
    redirect_uri: window.location.origin,
    audience: 'https://api.example.com'
  }}
>
```

## Connect Accounts for using Token Vault

The Connect Accounts feature uses the Auth0 My Account API to allow users to link multiple third party accounts to a single Auth0 user profile.

When using Connected Accounts, Auth0 acquires tokens from upstream Identity Providers (like Google) and stores them in a secure [Token Vault](https://auth0.com/docs/secure/tokens/token-vault). These tokens can then be used to access third-party APIs (like Google Calendar) on behalf of the user.

The tokens in the Token Vault are then accessible to [Resource Servers](https://auth0.com/docs/get-started/apis) (APIs) configured in Auth0. The SPA application can then issue requests to the API, which can retrieve the tokens from the Token Vault and use them to access the third-party APIs.

This is particularly useful for applications that require access to different resources on behalf of a user, like AI Agents.

### Configure the SDK

The SDK must be configured with an audience (an API Identifier) - this will be the resource server that uses the tokens from the Token Vault.

The SDK must also be configured to use refresh tokens and MRRT ([Multiple Resource Refresh Tokens](https://auth0.com/docs/secure/tokens/refresh-tokens/multi-resource-refresh-token)) since we will use the refresh token grant to get Access Tokens for the My Account API in addition to the API we are calling.

The My Account API requires DPoP tokens, so we also need to enable DPoP.

```jsx
<Auth0Provider
  domain="YOUR_AUTH0_DOMAIN"
  clientId="YOUR_AUTH0_CLIENT_ID"
  authorizationParams={{
    redirect_uri: window.location.origin,
    audience: '<AUTH0 API IDENTIFIER>' // The API that will use the tokens from the Token Vault
  }}
  useRefreshTokens={true}
  useMrrt={true}
  useDpop={true}
>
  <App />
</Auth0Provider>
```

### Login to the application

Use the login methods to authenticate to the application and get a refresh and access token for the API.

```jsx
const Login = () => {
  const { loginWithRedirect } = useAuth0();
  return <button onClick={() => loginWithRedirect({
    authorizationParams: {
      audience: '<AUTH0 API IDENTIFIER>', // The API that will use the tokens from the Token Vault
      scope: 'openid profile email offline_access read:calendar' // Make sure you get a Refresh Token as you're using MRRT to get access to the My Account API
    }
  })}>Login</button>;
};
```

### Connect to a third party account

Use the new `connectAccountWithRedirect` method to redirect the user to the third party Identity Provider to connect their account.

```jsx
const ConnectAccount = () => {
  const { connectAccountWithRedirect } = useAuth0();
  return <button onClick={() => connectAccountWithRedirect({
    connection: '<CONNECTION eg, google-apps-connection>',
    scopes: ['<SCOPE eg https://www.googleapis.com/auth/calendar.acls.readonly>'],
    authorization_params: {
      // additional authorization params to forward to the authorization server
    }
  })}>Connect Google Calendar</button>;
};
```

When the redirect completes, the user will be returned to the application and the tokens from the third party Identity Provider will be stored in the Token Vault.

```jsx
<Auth0Provider
  // ...
  onRedirectCallback={(appState) => {
    if (appState.connectedAccount) {
      console.log(`You've connected to ${appState.connectedAccount.connection}`);
    }
    window.history.replaceState({}, document.title, '/');
  }}
>
  <App />
</Auth0Provider>
```

You can now [call the API](#calling-an-api) with your access token and the API can use [Access Token Exchange with Token Vault](https://auth0.com/docs/secure/tokens/token-vault/access-token-exchange-with-token-vault) to get tokens from the Token Vault to access third party APIs on behalf of the user.

## Access SDK Configuration

Retrieve the Auth0 domain and client ID that were used to configure the SDK:

```jsx
import React from 'react';
import { useAuth0 } from '@auth0/auth0-react';

const ConfigInfo = () => {
  const { getConfiguration } = useAuth0();

  const config = getConfiguration();

  return (
    <div>
      <p>Domain: {config.domain}</p>
      <p>Client ID: {config.clientId}</p>
    </div>
  );
};

export default ConfigInfo;
```

This is useful for debugging, logging, or building custom Auth0-related URLs without duplicating configuration values.

## Multi-Factor Authentication (MFA)

Access MFA operations through the `mfa` property from `useAuth0()`. All operations require an `mfa_token` from the MFA required error.

> [!NOTE]
> Multi Factor Authentication support via SDKs is currently in Early Access. To request access to this feature, contact your Auth0 representative.

- [Setup](#setup)
- [Handling MFA Required Error](#handling-mfa-required-error)
- [Enrolling Authenticators](#enrolling-authenticators)
- [Challenging Authenticators](#challenging-authenticators)
- [Verifying Challenges](#verifying-challenges)
- [Error Handling](#error-handling)

### Setup

Before using the MFA API, configure MFA in your [Auth0 Dashboard](https://manage.auth0.com) under **Security** > **Multi-factor Auth**. For detailed configuration, see the [Auth0 MFA documentation](https://auth0.com/docs/secure/multi-factor-authentication/customize-mfa/customize-mfa-enrollments-universal-login).

#### Understanding the MFA Response

When MFA is required, the error payload contains an `mfa_requirements` object that indicates either a **challenge** flow (user has enrolled authenticators) or an **enroll** flow (user needs to set up MFA).

**Challenge Flow Response** (user has existing authenticators):

```json
{
  "error": "mfa_required",
  "error_description": "Multifactor authentication required",
  "mfa_token": "Fe26.2*...",
  "mfa_requirements": {
    "challenge": [
      { "type": "otp" },
      { "type": "email" }
      ...
    ]
  }
}
```

**Enroll Flow Response** (user needs to enroll an authenticator):

```json
{
  "error": "mfa_required",
  "error_description": "Multifactor authentication required",
  "mfa_token": "Fe26.2*...",
  "mfa_requirements": {
    "enroll": [
      { "type": "otp" },
      { "type": "phone" },
      { "type": "push-notification" }
      ...
    ]
  }
}
```

Based on the response:
- **`mfa_requirements.challenge`**: User has enrolled authenticators → proceed with **List Authenticators → Challenge → Verify** flow
- **`mfa_requirements.enroll`**: User needs to set up MFA → proceed with **Enroll → Verify** flow

> [!NOTE]
> The SDK handles this logic automatically. When you call `getEnrollmentFactors()` or `getAuthenticators()`, the SDK uses the stored context to return the appropriate data.


### Handling MFA Required Error
When MFA is required, the SDK automatically stores the context. You can then call MFA methods with just the token:

```jsx
import { useAuth0, MfaRequiredError } from '@auth0/auth0-react';

try {
  await getAccessTokenSilently();
} catch (error) {
  if (error instanceof MfaRequiredError) {
    const mfaToken = error.mfa_token;
    
    // Check if user needs to enroll
    const factors = await mfa.getEnrollmentFactors(mfaToken);
    if (factors.length > 0) {
      // Show enrollment UI
    } else {
       // User has enrolled authenticators - get the list of enrolled authenticator
      const authenticators = await mfa.getAuthenticators(error.mfa_token);

      // proceed with challenge
    }
  }
}
```

### Enrolling Authenticators

```jsx
const { mfa } = useAuth0();

// Enroll any factor type
const enrollment = await mfa.enroll({
  mfaToken,
  factorType: 'otp'  // 'otp' | 'sms' | 'email' | 'voice' | 'push'
});

// For OTP: Display QR code
console.log('Scan:', enrollment.barcodeUri);
console.log('Recovery codes:', enrollment.recoveryCodes);

// For SMS: Include phone number
await mfa.enroll({
  mfaToken,
  factorType: 'sms',
  phoneNumber: '+12025551234'  // E.164 format
});

// For Voice: Include phone number
await mfa.enroll({
  mfaToken,
  factorType: 'voice',
  phoneNumber: '+12025551234'  // E.164 format
});

// For Email: Include email address
await mfa.enroll({
  mfaToken,
  factorType: 'email',
  email: 'user@example.com'
});

// For Push: Returns authenticator for mobile app
const pushEnrollment = await mfa.enroll({
  mfaToken,
  factorType: 'push'
});
console.log('Authenticator ID:', pushEnrollment.id);  // Use with Guardian app
```

### Challenging Authenticators

```jsx
const { mfa } = useAuth0();

// Get enrolled authenticators
const authenticators = await mfa.getAuthenticators(mfaToken);

// For OTP: Challenge is OPTIONAL - code already available in authenticator app
// Skip directly to verify() with the 6-digit code, or optionally challenge with:
const otpResponse = await mfa.challenge({
  mfaToken,
  challengeType: 'otp',
  authenticatorId: authenticators[0].id
});

// For SMS/Voice/Email/Push: Challenge REQUIRED to send code (use 'oob' type)
const oobResponse = await mfa.challenge({
  mfaToken,
  challengeType: 'oob',  // Use 'oob' for all out-of-band authenticators
  authenticatorId: authenticators[0].id  // ID of SMS/Voice/Email/Push authenticator
});
console.log('OOB Code:', oobResponse.oobCode);  // Code sent via SMS/Voice/Email/Push
```

### Verifying Challenges

```jsx
const { mfa } = useAuth0();

// Verify with OTP code (for OTP authenticators)
const tokens = await mfa.verify({
  mfaToken,
  otp: '123456'  // 6-digit code from authenticator app
});

// Verify with OOB code (for SMS/Voice/Email authenticators)
const tokens = await mfa.verify({
  mfaToken,
  oobCode: smsResponse.oobCode,
  bindingCode: '123456'  // Optional: code shown in challenge
});

// Verify with recovery code (works for any authenticator)
const tokens = await mfa.verify({
  mfaToken,
  recoveryCode: 'recovery-code-here'
});

// Tokens are now cached - user is authenticated
console.log('Access token:', tokens.access_token);
```

### Error Handling

```jsx
import {
  MfaEnrollmentError,
  MfaChallengeError,
  MfaVerifyError
} from '@auth0/auth0-react';

try {
  await mfa.verify({ mfaToken, otp });
} catch (error) {
  if (error instanceof MfaVerifyError) {
    console.error('Invalid code:', error.error_description);
  } else if (error instanceof MfaChallengeError) {
    console.error('Challenge failed:', error.error_description);
  } else if (error instanceof MfaEnrollmentError) {
    console.error('Enrollment failed:', error.error_description);
  }
}
```

## Step-Up Authentication

When a protected API requires MFA (step-up authentication), `getAccessTokenSilently` will receive an `mfa_required` error from Auth0. By configuring the `interactiveErrorHandler` option, the SDK can automatically handle this by opening a Universal Login popup for the user to complete MFA, then return the token transparently. No custom MFA UI is required — the entire flow is handled via Auth0's Universal Login.

If you need full control over the MFA experience (custom UI for enrollment, challenge, and verification), see the [Multi-Factor Authentication (MFA)](#multi-factor-authentication-mfa) section instead.

> [!WARNING]
> This feature only works with the refresh token flow (`useRefreshTokens={true}`) and only handles `mfa_required` errors. Other interactive errors are not intercepted.

### Setup

Configure `Auth0Provider` with `interactiveErrorHandler` set to `"popup"` and refresh tokens enabled:

```jsx
import { Auth0Provider } from '@auth0/auth0-react';

function App() {
  return (
    <Auth0Provider
      domain="YOUR_AUTH0_DOMAIN"
      clientId="YOUR_AUTH0_CLIENT_ID"
      authorizationParams={{
        redirect_uri: window.location.origin,
        audience: 'https://api.example.com/',
      }}
      useRefreshTokens={true}
      interactiveErrorHandler="popup"
    >
      <MyApp />
    </Auth0Provider>
  );
}
```

### Usage

With this configuration, `getAccessTokenSilently` automatically opens a popup when the token request triggers an `mfa_required` error. Once the user completes MFA in the popup, the token is returned as if the call succeeded normally:

```jsx
import React, { useEffect, useState } from 'react';
import { useAuth0 } from '@auth0/auth0-react';

const ProtectedResource = () => {
  const { getAccessTokenSilently } = useAuth0();
  const [data, setData] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        // If MFA is required, a popup opens automatically.
        // The token is returned after the user completes MFA.
        const token = await getAccessTokenSilently({
          authorizationParams: {
            audience: 'https://api.example.com/',
            scope: 'read:sensitive',
          },
        });
        const response = await fetch('https://api.example.com/sensitive', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setData(await response.json());
      } catch (e) {
        console.error(e);
      }
    })();
  }, [getAccessTokenSilently]);

  if (!data) return <div>Loading...</div>;
  return <div>{JSON.stringify(data)}</div>;
};

export default ProtectedResource;
```

### Error Handling

If the popup is blocked, cancelled, or times out, `getAccessTokenSilently` throws `PopupOpenError`, `PopupCancelledError`, or `PopupTimeoutError` respectively. These can be imported from `@auth0/auth0-react`.

## Native to Web SSO

[Native to Web SSO](https://auth0.com/docs/authenticate/single-sign-on/native-to-web) enables seamless single sign-on when users transition from a native mobile app to a web app. The SDK can automatically extract a session transfer token from the URL and include it in the authorization request.

The feature is **disabled by default**. To enable it, set `sessionTransferTokenQueryParamName` on `Auth0Provider` with the name of the query parameter your native app appends to the web app URL:

```jsx
import { Auth0Provider } from '@auth0/auth0-react';

function App() {
  return (
    <Auth0Provider
      domain="YOUR_AUTH0_DOMAIN"
      clientId="YOUR_AUTH0_CLIENT_ID"
      authorizationParams={{
        redirect_uri: window.location.origin,
      }}
      sessionTransferTokenQueryParamName="session_transfer_token"
    >
      <MyApp />
    </Auth0Provider>
  );
}
```

When the web app is opened with `?session_transfer_token=xyz` in the URL, the SDK extracts the token, includes it in the `/authorize` request, and removes it from the URL via `window.history.replaceState()`.

### Using a custom parameter name

If your native app uses a different query parameter name, configure that name instead. The token is always forwarded to Auth0 as `session_transfer_token` regardless:

```jsx
<Auth0Provider
  domain="YOUR_AUTH0_DOMAIN"
  clientId="YOUR_AUTH0_CLIENT_ID"
  authorizationParams={{
    redirect_uri: window.location.origin,
  }}
  sessionTransferTokenQueryParamName="stt"
>
  <MyApp />
</Auth0Provider>
```

### Manually providing the session transfer token

You can pass the token directly via `authorizationParams`. This takes precedence over automatic URL detection:

```jsx
const { loginWithRedirect } = useAuth0();

await loginWithRedirect({
  authorizationParams: {
    session_transfer_token: 'YOUR_SESSION_TRANSFER_TOKEN',
  },
});
```

## Passkeys

Passkeys provide password-less authentication using platform biometrics (Face ID, Touch ID, Windows Hello) or security keys via the WebAuthn standard. The SDK supports two flows:

- **Signup**: Register a new user with a passkey
- **Login**: Authenticate an existing user with a passkey

For full control over the WebAuthn ceremony, you can also use the [granular passkey APIs](#granular-passkey-apis).

- [Setup](#setup)
- [Important: Use Refresh Tokens with Passkeys](#important-use-refresh-tokens-with-passkeys)
- [Signup with Passkey](#signup-with-passkey)
- [Login with Passkey](#login-with-passkey)
- [Granular Passkey APIs](#granular-passkey-apis)
- [Identifier Verification](#identifier-verification)
- [Complete Passkey Flow Example](#complete-passkey-flow-example)
- [Error Handling](#passkey-error-handling)

### Setup

Before using passkeys, ensure the following are configured in your [Auth0 Dashboard](https://manage.auth0.com):

1. **Enable passkey authentication method**: Go to **Authentication** > **Database** > your connection > **Authentication Methods** > **Passkey**.
2. **Enable the WebAuthn passkey grant**: Go to your **Application** > **Advanced Settings** > **Grant Types** and enable the **Passkey** grant.
3. **Custom domain required**: Passkeys are bound to an origin (domain). A [custom domain](https://auth0.com/docs/customize/custom-domains) must be configured — passkeys will not work on the default `*.auth0.com` domain.

### Important: Use Refresh Tokens with Passkeys

> [!IMPORTANT]
> When using passkeys, you **must** configure `Auth0Provider` with `useRefreshTokens={true}`.

Passkey authentication uses a direct token exchange (`/oauth/token` with the WebAuthn grant type) and does **not** create an Auth0 session cookie. Without refresh tokens, `getAccessTokenSilently()` will fail with `login_required` when the access token expires — or worse, silently return tokens for a different user if a prior redirect-based session cookie exists.

```jsx
<Auth0Provider
  domain="YOUR_AUTH0_DOMAIN"
  clientId="YOUR_AUTH0_CLIENT_ID"
  useRefreshTokens={true}
  authorizationParams={{ redirect_uri: window.location.origin }}
>
  <App />
</Auth0Provider>
```

You must also enable **Refresh Token Rotation** in your Auth0 Dashboard under **Applications** > your app > **Settings** > **Refresh Token Rotation**.

### Signup with Passkey

Register a new user with a passkey. The SDK handles the entire flow internally — requesting a challenge from Auth0, triggering the browser's WebAuthn credential creation ceremony, and exchanging the credential for tokens. After a successful call, `isAuthenticated`, `user`, and `getAccessTokenSilently()` all work as expected.

```jsx
const { passkey } = useAuth0();

const tokens = await passkey.signup({
  email: 'user@example.com',
  name: 'Jane Doe' // optional display name
});
```

You can also pass `scope` and `audience` to control the access token:

```jsx
const tokens = await passkey.signup({
  email: 'user@example.com',
  scope: 'openid profile email read:products',
  audience: 'https://api.example.com'
});
```

### Login with Passkey

Authenticate an existing user with their registered passkey. A single call handles the entire assertion flow.

```jsx
const { passkey } = useAuth0();

const tokens = await passkey.login();
// Or with optional params:
const tokens = await passkey.login({ realm, organization, scope, audience });
```

### Granular Passkey APIs

If you need control over the WebAuthn ceremony (for example, to show your own UI between steps), use the granular APIs. Get a challenge, run `navigator.credentials.create()` or `navigator.credentials.get()` yourself, then exchange the credential for tokens with `getTokenWithPasskey()`.

```jsx
import { useAuth0 } from '@auth0/auth0-react';

function GranularPasskey() {
  const { passkey } = useAuth0();

  const granularSignup = async (email) => {
    const challenge = await passkey.getSignupChallenge({ email });
    // If challenge.verificationRequired is set, collect the OTP codes first and pass them as `verification` to getTokenWithPasskey().
    // See Identifier Verification below

    const credential = await navigator.credentials.create({
      publicKey: challenge.publicKey
    });

    if (!credential) {
      throw new Error('Credential creation cancelled');
    }

    await passkey.getTokenWithPasskey({
      authSession: challenge.authSession,
      credential
    });
    // isAuthenticated and user are now updated automatically
  };

  const granularLogin = async () => {
    const challenge = await passkey.getLoginChallenge();

    const credential = await navigator.credentials.get({
      publicKey: challenge.publicKey
    });

    if (!credential) {
      throw new Error('Credential request cancelled');
    }

    await passkey.getTokenWithPasskey({
      authSession: challenge.authSession,
      credential
    });
  };

  // ...
}
```

`getSignupChallenge()` takes the same identifier and context options as `signup()`, and `getLoginChallenge()` the same as `login()`. Pass `realm`, `organization`, `scope` and `audience` to `getTokenWithPasskey()`.

> [!NOTE]
> `getTokenWithPasskey()` updates `isAuthenticated` and `user` just like `signup()` and `login()`. `getSignupChallenge()` and `getLoginChallenge()` do not change the auth state.

In TypeScript, `navigator.credentials.create()` and `navigator.credentials.get()` return `Credential | null`. Cast the result to `PublicKeyCredential` before passing it to `getTokenWithPasskey()`. The challenge and options types (`PasskeySignupChallenge`, `PasskeyLoginChallenge`, `PasskeySignupChallengeOptions`, `PasskeyLoginChallengeOptions`, `PasskeyGetTokenOptions`) are exported from `@auth0/auth0-react`.

### Identifier Verification

Your database connection can ask new users to verify their email or phone number with a one-time code (OTP) during passkey signup. This is off by default and is turned on from the server side. When it's on, the server sends the codes and gives tokens only after they are correct.

The SDK supports this in both signup flows. The codes are collected **before** the passkey prompt, and the user sees the passkey prompt only once, even if they type a wrong code.

#### With `signup()`

`signup()` stops **before** the passkey prompt and throws `PasskeyVerificationRequiredError`. Its `verificationRequired` property lists the identifiers to verify (for example `['email']`). Ask the user for the codes, then call `continueSignup()` with them:

```jsx
import { useState } from 'react';
import {
  useAuth0,
  PasskeyError,
  PasskeyVerificationRequiredError,
  PasskeyGetTokenError
} from '@auth0/auth0-react';

function PasskeySignup() {
  const { passkey } = useAuth0();
  const [required, setRequired] = useState([]); // e.g. ['email']
  const [error, setError] = useState();

  const startSignup = async (email) => {
    setError(undefined);
    try {
      await passkey.signup({ email });
    } catch (e) {
      if (e instanceof PasskeyVerificationRequiredError) {
        setRequired(e.verificationRequired); // show the OTP inputs
      } else {
        setError(e);
      }
    }
  };

  // codes is e.g. { email: '123456' } or { email: '123456', phone: '654321' }
  const submitCodes = async (codes) => {
    setError(undefined);
    try {
      await passkey.continueSignup(codes);
      // isAuthenticated and user are now updated automatically
    } catch (e) {
      if (e instanceof PasskeyGetTokenError && e.isRetryable) {
        // Wrong code and the session is still active: ask again for these
        setRequired(e.verificationRequired);
        setError(e);
      } else if (
        e instanceof PasskeyError &&
        e.code === 'missing_verification_code'
      ) {
        // A code was missing: nothing was sent, so keep the same inputs
        setError(e);
      } else {
        // The session has ended: start the signup again
        setRequired([]);
        setError(e);
      }
    }
  };

  // ...render an email form, then one OTP input per entry in `required`
}
```

The first `continueSignup()` call shows the passkey prompt. Retries reuse the same passkey.

> [!NOTE]
> The pending signup is kept in memory only. If the page reloads, `continueSignup()` throws a `PasskeyError` with code `no_pending_signup`. Call `signup()` again to start over.

#### With the granular APIs

Check `verificationRequired` on the challenge and collect the codes **before** calling `navigator.credentials.create()`. Pass them as `verification` to `getTokenWithPasskey()`. On a retry, send the **same** `credential` with `error.authSession` and new codes for `error.verificationRequired`:

```jsx
import {
  useAuth0,
  PasskeyError,
  PasskeyGetTokenError
} from '@auth0/auth0-react';

function GranularPasskeySignup() {
  const { passkey } = useAuth0();

  const granularSignupWithVerification = async (email) => {
    const challenge = await passkey.getSignupChallenge({ email });

    // Collect codes first, so the passkey prompt shows only once
    let required = challenge.verificationRequired;
    let codes = required
      ? await askUserForCodes(required) // your UI, e.g. { email: '123456' }
      : undefined;

    const credential = await navigator.credentials.create({
      publicKey: challenge.publicKey
    });

    if (!credential) {
      throw new Error('Credential creation cancelled');
    }

    let authSession = challenge.authSession;
    // The server limits the attempts. Retry only while the error is retryable
    for (;;) {
      try {
        // On success, isAuthenticated and user are updated automatically
        return await passkey.getTokenWithPasskey({
          authSession,
          credential, // same credential on every retry
          verification: codes
        });
      } catch (error) {
        if (error instanceof PasskeyGetTokenError && error.isRetryable) {
          // Wrong code: use the new session and ask for these identifiers
          authSession = error.authSession;
          required = error.verificationRequired;
        } else if (
          !(
            error instanceof PasskeyError &&
            error.code === 'missing_verification_code'
          )
        ) {
          throw error;
        }
        // An empty code is never sent, so the same session is still active
        codes = await askUserForCodes(required);
      }
    }
  };

  // ...
}
```

In TypeScript, cast the `navigator.credentials.create()` result to `PublicKeyCredential | null`, as described in [Granular Passkey APIs](#granular-passkey-apis). `error.authSession` and `error.verificationRequired` are typed as optional. Both are set whenever `isRetryable` is `true`, so you can use `error.authSession!` inside the retry branch.

#### Which errors can be retried

| Error | Retry? | What to do |
|---|---|---|
| `PasskeyGetTokenError` with `isRetryable: true` (wrong code, session still active) | Yes | The error has `code`, `authSession` and `verificationRequired`. Ask for new codes for `error.verificationRequired` and call `continueSignup()` again. With the granular APIs, call `getTokenWithPasskey()` again with `error.authSession` and the same `credential` |
| `PasskeyError` with code `missing_verification_code` | Yes | Nothing was sent, so the session is still active. Call the same method again with a code for each identifier. Always send a code for every identifier in `verificationRequired`: `continueSignup()` checks for missing and empty codes, but `getTokenWithPasskey()` only checks for empty ones. If you leave out an identifier, the call goes to the server and the user may have to start over |
| `MfaRequiredError` | No | Finish with MFA using `error.mfa_token`. See [Multi-Factor Authentication](#multi-factor-authentication-mfa) |
| Any other error, for example an expired code or session, or a `PasskeyGetTokenError` with `isRetryable: false` | No | Start the signup again with `signup()`, or with `getSignupChallenge()` for the granular flow |



The server decides how many attempts are allowed, so don't keep your own retry count. Retry for as long as `isRetryable` is `true`. Once the server ends the session, the error no longer has an `authSession`, `isRetryable` is `false`, and you need to call `signup()` (or `getSignupChallenge()`) again.

#### Phone delivery method

For phone verification, pass `deliveryMethod: 'text'` (SMS) or `'voice'` to `signup()` or `getSignupChallenge()` to choose how the code is sent:

```jsx
await passkey.signup({
  phoneNumber: '+14155550100',
  deliveryMethod: 'voice'
});
```

### Complete Passkey Flow Example

```jsx
import {
  useAuth0,
  PasskeyError,
  PasskeyRegisterError,
  PasskeyVerificationRequiredError
} from '@auth0/auth0-react';

function PasskeyAuth() {
  const { passkey, isAuthenticated, user } = useAuth0();

  const handleSignup = async () => {
    try {
      await passkey.signup({ email: 'user@example.com' });
      // isAuthenticated and user are now updated automatically
    } catch (error) {
      if (error instanceof PasskeyVerificationRequiredError) {
        // Collect OTP codes for error.verificationRequired, then call
        // passkey.continueSignup(codes). See Identifier Verification above.
      } else if (error instanceof PasskeyRegisterError) {
        console.error('Registration failed:', error.message);
      } else if (error instanceof PasskeyError) {
        console.error('Passkey error:', error.message);
      }
    }
  };

  const handleLogin = async () => {
    try {
      await passkey.login();
      // isAuthenticated and user are now updated automatically
    } catch (error) {
      if (error instanceof PasskeyError) {
        console.error('Passkey error:', error.message);
      }
    }
  };

  if (isAuthenticated) {
    return <p>Welcome, {user.name}!</p>;
  }

  return (
    <>
      <button onClick={handleSignup}>Sign up with Passkey</button>
      <button onClick={handleLogin}>Sign in with Passkey</button>
    </>
  );
}
```

### Passkey Error Handling

```jsx
import { PasskeyError, PasskeyRegisterError } from '@auth0/auth0-react';

const { passkey } = useAuth0();

try {
  await passkey.signup({ email: 'user@example.com' });
} catch (error) {
  if (error instanceof PasskeyRegisterError) {
    console.error('Registration failed:', error.message);
  } else {
    console.error('Passkey error:', error.message);
  }
}
```

> [!TIP]
> Both `signup()` and `login()` throw an error if the user cancels the biometric prompt. Wrap calls in `try/catch` to handle cancellation, network failures, or misconfigured connections. With the granular APIs, the browser's `navigator.credentials` call throws on cancellation instead (usually a `NotAllowedError` `DOMException`).

When identifier verification is on, `signup()` throws `PasskeyVerificationRequiredError` instead of showing the passkey prompt, and a wrong OTP code makes `continueSignup()` or `getTokenWithPasskey()` throw a `PasskeyGetTokenError` with `isRetryable: true`. Collect new codes for `error.verificationRequired` and call `continueSignup()` again (the same passkey is reused), or call `getTokenWithPasskey()` again with `error.authSession` and the same `credential`. See [Identifier Verification](#identifier-verification). Other token exchange failures throw a `GenericError` as before (or an `MfaRequiredError` for `mfa_required`).

## MyAccount API

The MyAccount API lets you manage the current user's profile, authentication methods, factors, and connected accounts directly from the SPA.

> [!NOTE]
> The MyAccount API requires refresh tokens and MRRT if your app is configured with a custom API audience. DPoP is supported but optional.

### Factors

Get the list of MFA factors and their enabled status for the current user.

```jsx
const { myAccount } = useAuth0();

const factors = await myAccount.getFactors();
// [{ type: 'totp', usage: ['secondary'] }, { type: 'phone', usage: ['secondary'] }]
```

### Authentication Methods

#### List All

```jsx
const { myAccount } = useAuth0();

const methods = await myAccount.getAuthenticationMethods();
```

#### Filter by Type

```jsx
const passkeys = await myAccount.getAuthenticationMethods('passkey');
```

#### Get by ID

```jsx
const method = await myAccount.getAuthenticationMethod('am_abc123');
```

#### Delete

```jsx
await myAccount.deleteAuthenticationMethod('am_abc123');
```

#### Update

```jsx
// Rename any method
const updated = await myAccount.updateAuthenticationMethod('am_abc123', {
  name: 'My Work Laptop'
});
```

```jsx
// Change preferred delivery method for phone
const updated = await myAccount.updateAuthenticationMethod('am_abc123', {
  preferred_authentication_method: 'voice'
});
```

### Enrollment

Enrollment is a two-step flow: get a challenge, then verify the credential.

#### Passkey

```jsx
const { myAccount } = useAuth0();

// Step 1: get the WebAuthn creation challenge
const challenge = await myAccount.enrollmentChallenge({ type: 'passkey' });

// Step 2: trigger the browser ceremony
const credential = await navigator.credentials.create({
  publicKey: {
    ...challenge.authn_params_public_key,
    challenge: base64urlToBuffer(challenge.authn_params_public_key.challenge),
    user: {
      ...challenge.authn_params_public_key.user,
      id: base64urlToBuffer(challenge.authn_params_public_key.user.id)
    }
  }
});

// Step 3: verify and complete enrollment
const method = await myAccount.enrollmentVerify({
  type: 'passkey',
  location: challenge.location,
  auth_session: challenge.auth_session,
  authn_response: serializeCredential(credential)
});
```

#### Phone

```jsx
// Step 1: request OTP to the phone number
const challenge = await myAccount.enrollmentChallenge({
  type: 'phone',
  phone_number: '+15551234567',
  preferred_authentication_method: 'sms'
});

// Step 2: verify with the OTP the user received
await myAccount.enrollmentVerify({
  type: 'phone',
  location: challenge.location,
  auth_session: challenge.auth_session,
  otp_code: '123456'
});
```

#### Email

```jsx
const challenge = await myAccount.enrollmentChallenge({
  type: 'email',
  email: 'user@example.com'
});

await myAccount.enrollmentVerify({
  type: 'email',
  location: challenge.location,
  auth_session: challenge.auth_session,
  otp_code: '123456'
});
```

#### TOTP

```jsx
const challenge = await myAccount.enrollmentChallenge({ type: 'totp' });
// challenge.barcode_uri — show this as a QR code for the user to scan
// challenge.manual_input_code — fallback manual entry code

await myAccount.enrollmentVerify({
  type: 'totp',
  location: challenge.location,
  auth_session: challenge.auth_session,
  otp_code: '123456'
});
```

#### WebAuthn Platform / Roaming

Same flow as [Passkey](#passkey) above — just change the `type`:

```jsx
// Platform authenticator (e.g. Touch ID, Windows Hello)
const challenge = await myAccount.enrollmentChallenge({ type: 'webauthn-platform' });

// Roaming authenticator (e.g. a hardware security key)
const challenge = await myAccount.enrollmentChallenge({ type: 'webauthn-roaming' });

// The credential creation ceremony and verify call are identical to passkey
await myAccount.enrollmentVerify({
  type: 'webauthn-platform', // or 'webauthn-roaming'
  location: challenge.location,
  auth_session: challenge.auth_session,
  authn_response: serializeCredential(credential)
});
```

#### Push Notification

```jsx
const challenge = await myAccount.enrollmentChallenge({ type: 'push-notification' });
// challenge.barcode_uri — show this as a QR code to link the authenticator app

// No OTP needed — user approves on their device
await myAccount.enrollmentVerify({
  type: 'push-notification',
  location: challenge.location,
  auth_session: challenge.auth_session
});
```

#### Recovery Code

```jsx
const challenge = await myAccount.enrollmentChallenge({ type: 'recovery-code' });
// challenge.recovery_code — display this to the user to save securely

// Verify just confirms the user has saved the code
await myAccount.enrollmentVerify({
  type: 'recovery-code',
  location: challenge.location,
  auth_session: challenge.auth_session
});
```

#### Password

> [!NOTE]
> Password management through the My Account API is currently in [Early Access](https://auth0.com/docs/troubleshoot/product-lifecycle/product-release-stages#early-access). The feature must be enabled for your tenant.

Users can set a password, change it, or remove it. The same two steps set a first password and change an existing one, and both need the `create:me:authentication_methods` scope. This works only for database connections, and not when the connection has self-service password changes disabled.

```jsx
import { MyAccountApiError } from '@auth0/auth0-react';

const { myAccount } = useAuth0();

// 1. Start: returns the connection's password policy
let challenge = await myAccount.enrollmentChallenge({
  type: 'password'
  // Optional: connection (the database connection name) and
  // identity_user_id (the identity to update, if the user has linked accounts)
});

// TypeScript needs this check before you can use challenge.policy
if (challenge.type === 'password') {
  // Use challenge.policy to show the rules while the user types, e.g.
  // challenge.policy.complexity.min_length or challenge.policy.history.size
}

// 2. Verify: set the new password
try {
  await myAccount.enrollmentVerify({
    type: 'password',
    location: challenge.location,
    auth_session: challenge.auth_session,
    new_password: newPassword // from your password form
  });
  // To look up or delete the password later, get its ID from
  // getAuthenticationMethods('password')
} catch (err) {
  if (!(err instanceof MyAccountApiError)) throw err;
  // err.detail says why, e.g. 'Password is too weak' or
  // 'Invalid or expired session'. For a policy failure,
  // err.validation_errors lists the rules the password broke.

  // The auth_session works only once, so get a new one before the user
  // retries. Pass the same options as in step 1.
  challenge = await myAccount.enrollmentChallenge({ type: 'password' });
}
```

In a component, the two steps usually run in different handlers: start when the password form opens, so you can show the policy while the user types, and verify on submit. Keep the challenge in state in between. `PasswordEnrollmentChallengeResponse` and `PasswordPolicy` are exported from `@auth0/auth0-react` to type that state and any component that shows the rules.

The `auth_session` is short-lived and works only once. After any failed verify, including a password the policy rejects, call `enrollmentChallenge()` again before the user retries.

Passwords can't be changed with `updateAuthenticationMethod()`; use the two steps above. To remove a password, delete it. This needs the `delete:me:authentication_methods` scope (and `read:me:authentication_methods` to look up the ID). The API rejects the request unless the user has another primary authentication method, such as a passkey, and the database connection doesn't require a password.

```jsx
const [password] = await myAccount.getAuthenticationMethods('password');
if (password) {
  await myAccount.deleteAuthenticationMethod(password.id);
}
```

<a id="profile"></a>

### Profile [Beta]

> [!NOTE]
> The My Account Profile API is currently in [Beta](https://auth0.com/docs/troubleshoot/product-lifecycle/product-release-stages#beta). It might change before General Availability, and Auth0 does not support beta functionality for production use. The feature must be enabled for your tenant.

Read and update the current user's profile. `getUserProfile()` needs the `read:me:profile` scope, and `updateUserProfile()` needs `update:me:profile`.

> [!NOTE]
> The profile endpoints must be enabled for your tenant. If they aren't, or the scopes weren't granted, both methods fail: with a `MyAccountApiError` with `status` `403`, or with a `MissingScopesError` if you use refresh tokens with MRRT.

#### Get Profile

```jsx
const { myAccount } = useAuth0();

const profile = await myAccount.getUserProfile();
// profile.given_name, profile.email, ...
```

The response includes `profile_policy`, which describes each field. Use it to decide which fields the user can edit:

```jsx
for (const [pointer, policy] of Object.entries(profile.profile_policy ?? {})) {
  const field = pointer.slice(1); // '/given_name' -> 'given_name'
  const editable = policy.access === 'read_write';
  // policy.reason — why the field is read-only, e.g. 'managed_by_identity_provider'
}
```

#### Select Fields

When you pass `fields`, `profile_policy` is only returned if you include it, and then only for the selected fields. Call `getUserProfile()` without `fields` to get the full policy.

```jsx
// Only these fields, without profile_policy
const basic = await myAccount.getUserProfile({
  fields: ['given_name', 'family_name', 'picture']
});

// These fields, with profile_policy for just these fields (for an edit form)
const editable = await myAccount.getUserProfile({
  fields: ['given_name', 'family_name', 'profile_policy']
});

// Everything except profile_policy
const withoutPolicy = await myAccount.getUserProfile({
  fields: ['profile_policy'],
  includeFields: false
});
```

#### Update Profile

Only the fields you send are changed. The response is the full updated profile. You can update `given_name`, `family_name`, `name`, `nickname` and `picture`. `email`, `phone_number` and `username` can't be changed here, and `null` isn't accepted for any field.

```jsx
const updated = await myAccount.updateUserProfile({
  given_name: 'Alice',
  nickname: 'wonderland_alice'
});
```

If a field is read-only for this user (for example, `given_name` for a social login user), the request fails with a `MyAccountApiError` and nothing is saved. `err.validation_errors` says which field was rejected:

```jsx
import { MyAccountApiError } from '@auth0/auth0-react';

try {
  await myAccount.updateUserProfile({ given_name: 'Alice' });
} catch (err) {
  if (err instanceof MyAccountApiError) {
    err.validation_errors?.forEach(e => console.error(e.pointer, e.detail));
  }
}
```

`updateUserProfile()` doesn't change `user` from `useAuth0()`. `user` comes from the ID token, so it keeps the old values until the SDK gets a new ID token. To show the new values right away, use the profile that `updateUserProfile()` returns. To update `user`, get new tokens with `getAccessTokenSilently({ cacheMode: 'off' })`:

```jsx
const { myAccount, getAccessTokenSilently } = useAuth0();

const updated = await myAccount.updateUserProfile({ given_name: 'Alice' });
// updated.given_name is 'Alice', but user.given_name still has the old value

await getAccessTokenSilently({ cacheMode: 'off' });
// useAuth0() now returns user from the new ID token
```

### Error Handling

All MyAccount API errors throw `MyAccountApiError` with RFC 7807 fields.

```jsx
import { MyAccountApiError } from '@auth0/auth0-react';

const { myAccount } = useAuth0();

try {
  await myAccount.enrollmentChallenge({ type: 'passkey' });
} catch (err) {
  if (err instanceof MyAccountApiError) {
    console.error(err.status, err.title, err.detail);
    if (err.validation_errors) {
      err.validation_errors.forEach(e => console.error(e.field, e.detail));
    }
  }
}

try {
  await myAccount.deleteAuthenticationMethod('am_abc123');
} catch (err) {
  if (err instanceof MyAccountApiError) {
    console.error(err.status, err.title, err.detail);
  }
}
```

## Session Expiry from Upstream IdP (IPSIE)

When using an Okta or OIDC enterprise connection configured with `id_token_session_expiry_supported: true`, Auth0 includes a `session_expiry` claim in the ID token. This is an absolute Unix timestamp (seconds) that acts as a hard ceiling on the local session — the SDK will not return tokens or a user once this point in time is reached.

You can also emit the claim from a Post-Login Action:

```js
exports.onExecutePostLogin = async (event, api) => {
  // Value must be Unix seconds, not milliseconds.
  api.idToken.setCustomClaim('session_expiry', Math.floor(Date.now() / 1000) + 7200); // 2-hour ceiling
};
```

### Behavior

When the ceiling is reached, `useAuth0()` reflects the expired state on the next call to `getAccessTokenSilently`, `getUser`, or `getIdTokenClaims` — there is no background timer or automatic re-check:

- `isAuthenticated` becomes `false`
- `user` becomes `undefined`
- `getAccessTokenSilently()` returns `undefined` (no error thrown)

If your routes are wrapped with `withAuthenticationRequired`, no code changes are required — the next time a component calls `getAccessTokenSilently` or `getUser`, the state updates and the HOC redirects to login. A user sitting on a page that makes no token or user calls will remain authenticated in the React state until the next such call.

```jsx
// When a token or user call occurs after the ceiling, isAuthenticated becomes false
// and the HOC redirects to login.
export default withAuthenticationRequired(Dashboard);
```

### Reading the claim

`session_expiry` is a standard ID token claim and is available via `getIdTokenClaims()`. Note that `getIdTokenClaims()` returns `undefined` once the ceiling is reached — this is useful for displaying time remaining before expiry, not for detecting expiry itself.

```jsx
import { useEffect } from 'react';
import { useAuth0 } from '@auth0/auth0-react';

function SessionInfo() {
  const { getIdTokenClaims } = useAuth0();

  useEffect(() => {
    getIdTokenClaims().then((claims) => {
      if (claims?.session_expiry) {
        const ceiling = new Date(claims.session_expiry * 1000);
        console.log('Session ceiling:', ceiling.toISOString());
      }
    });
  }, [getIdTokenClaims]);

  return null;
}
```

### Upgrading existing apps

Once the feature is enabled, `user` and `getAccessTokenSilently()` can return `undefined` for a previously authenticated user when the ceiling is reached. Apps that assume these are always set after login should add null checks:

```jsx
function CallApi() {
  const { getAccessTokenSilently } = useAuth0();

  async function fetchData() {
    const token = await getAccessTokenSilently();

    if (!token) {
      // Ceiling was reached — return here and let the re-render cycle handle
      // the redirect via withAuthenticationRequired or your route guard.
      // Calling loginWithRedirect() directly risks a double redirect if a HOC is present.
      return;
    }

    await fetch('/api/data', { headers: { Authorization: `Bearer ${token}` } });
  }

  return <button onClick={fetchData}>Fetch</button>;
}
```

Using `withAuthenticationRequired` on protected routes is the simpler alternative — the redirect happens automatically without the null check.


## Use Suspense for loading state (React 19+)

On React 19 and later, `useAuth0Suspense` lets a `<Suspense>` boundary handle the
auth loading state and an Error Boundary handle initialization errors, so your
component code stays focused on rendering. Unlike `useAuth0`, it does not return
`isLoading` — the component suspends until auth is ready.

```jsx
import { Suspense } from 'react';
import { Auth0Provider, useAuth0Suspense } from '@auth0/auth0-react';

function App() {
  return (
    <Auth0Provider
      domain="YOUR_DOMAIN"
      clientId="YOUR_CLIENT_ID"
      authorizationParams={{ redirect_uri: window.location.origin }}
    >
      <MyErrorBoundary fallback={<p>Could not sign you in.</p>}>
        <Suspense fallback={<p>Loading...</p>}>
          <UserGreeting />
        </Suspense>
      </MyErrorBoundary>
    </Auth0Provider>
  );
}

function UserGreeting() {
  const { user, isAuthenticated } = useAuth0Suspense();
  return isAuthenticated ? <p>Hello, {user?.name}!</p> : <p>Please log in</p>;
}
```

`useAuth0Suspense` requires React 19; calling it on an earlier version throws a
clear error. All the auth methods available on `useAuth0` (`loginWithRedirect`,
`logout`, `getAccessTokenSilently`, etc.) are also available here.

If initialization fails and the user subsequently signs in by some other means —
for example a `loginWithPopup` triggered from outside the boundary — the SDK
re-checks the session once. If that check succeeds, retrying your Error Boundary
renders the subtree normally; if it fails again, the boundary keeps showing the
error.

## Enterprise Connect

> Enterprise Connect is an Early Access feature. Confirm the tenant-side
> requirements with your Auth0 contact.

Enterprise Connect layers enterprise SSO on top of your own auth server. The
`useEnterpriseConnect` hook exposes `isFederatedDomain` (WebFinger domain
discovery against your configured Auth0 domain) and `loginWithSSO` (a
`loginWithRedirect` that sets `login_hint`).

`isFederatedDomain` makes a browser-direct cross-origin WebFinger request to
your Auth0 tenant domain. Configure `domain` to the tenant domain
(`YOUR_TENANT.auth0.com` or a custom domain with the WebFinger route enabled),
not a custom domain that omits it: requests to the wrong host will fail and
`isFederatedDomain` will return `false`.

Set `enterpriseConnect={true}` to put the SDK into this mode.

Enterprise Connect issues no refresh token, so the access token expires at the
configured token lifetime with no silent renewal. Plan to re-authenticate the
user through the login flow when the token expires; `getAccessTokenSilently`
will not refresh it.

Treat Enterprise Connect as identity only: extract the ID token claims after
login and issue your own application session or API tokens from them. Do not
rely on the Auth0 access token for long-lived API authorization.

```jsx
<Auth0Provider
  domain="YOUR_AUTH0_DOMAIN"
  clientId="YOUR_AUTH0_CLIENT_ID"
  enterpriseConnect={true}
  authorizationParams={{ redirect_uri: window.location.origin }}
>
  <App />
</Auth0Provider>
```

Login form: discover the domain, then route to SSO or your own login.

```jsx
import { useEnterpriseConnect } from '@auth0/auth0-react';

export function LoginForm() {
  const { isFederatedDomain, loginWithSSO } = useEnterpriseConnect();

  const handleSubmit = async (event) => {
    event.preventDefault();
    const email = event.target.email.value;
    const emailDomain = email.split('@')[1];

    if (await isFederatedDomain(emailDomain)) {
      await loginWithSSO(email, {
        appState: { returnTo: window.location.pathname },
      });
    } else {
      // Not a federated domain: hand off to your existing login flow
      // (e.g. render your password form). Replace with your own routing.
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input name="email" type="email" required />
      <button type="submit">Continue</button>
    </form>
  );
}
```

After the SSO redirect, `Auth0Provider` completes the token exchange
automatically. Read the settled auth state in your `App` component to validate
the session and navigate.

Validating the `org_id` claim is an **optional** application-level
authorization step, not an SDK requirement. Add it only if your app restricts
access to specific organizations. A federated user on a connection that
predates `org_id` claims will not have one, so treat a missing `org_id` as "not
org-scoped" rather than an automatic failure.

```jsx
import { useAuth0 } from '@auth0/auth0-react';
import { useEffect } from 'react';

// Optional: only if your app restricts access to specific organizations.
const ALLOWED_ORGS = ['org_123'];

export function App() {
  const { isLoading, isAuthenticated, getIdTokenClaims, logout } = useAuth0();

  useEffect(() => {
    if (isLoading || !isAuthenticated) return;

    (async () => {
      const claims = await getIdTokenClaims();

      // Optional org check. Remove this block if you do not gate on org.
      if (claims?.org_id && !ALLOWED_ORGS.includes(claims.org_id)) {
        // Federated logout ends the enterprise IdP session too, so the next
        // login runs email discovery again instead of silently re-using SSO.
        await logout({
          logoutParams: { federated: true, returnTo: window.location.origin },
        });
        return;
      }

      // Session valid. Render your app or navigate to the post-login destination.
    })();
  }, [isLoading, isAuthenticated, getIdTokenClaims, logout]);

  if (isLoading) return <p>Loading...</p>;

  return <div>{/* your app */}</div>;
}
```

Logout must be federated to end the enterprise IdP session:

```jsx
await logout({
  logoutParams: { federated: true, returnTo: window.location.origin },
});
```

The `returnTo` URL must be registered in the application's **Allowed Logout
URLs** in the Auth0 Dashboard, or the logout redirect will be rejected.

## Forcing an Experiment Center variant

> [!NOTE]
> [Experiment Center](https://auth0.com/docs/customize/experiment-center/overview) support via SDKs is currently in Early Access. To request access to this feature, contact your Auth0 representative.

Experiment Center lets you A/B test your login flow. To force a specific variant - for testing or to apply a decision from a feature-flag service - pass `experiment_id` and `variation_id` via `authorizationParams`. Auth0 will use them instead of its server-side deterministic assignment. Both IDs are obtained from your Auth0 Dashboard or the Management API. You can also pass the optional `segment_id` when the experiment uses segment targeting.

```jsx
import { useAuth0 } from '@auth0/auth0-react';

function LoginButton() {
  const { loginWithRedirect } = useAuth0();

  return (
    <button
      onClick={() =>
        loginWithRedirect({
          authorizationParams: {
            experiment_id: '<EXPERIMENT_ID>',
            variation_id: '<VARIATION_ID>',
            // segment_id is optional
            segment_id: '<SEGMENT_ID>',
          },
        })
      }
    >
      Log in
    </button>
  );
}
```

The same params work with `loginWithPopup`:

```jsx
import { useAuth0 } from '@auth0/auth0-react';

function LoginButton() {
  const { loginWithPopup } = useAuth0();

  return (
    <button
      onClick={() =>
        loginWithPopup({
          authorizationParams: {
            experiment_id: '<EXPERIMENT_ID>',
            variation_id: '<VARIATION_ID>',
            // segment_id is optional
            segment_id: '<SEGMENT_ID>',
          },
        })
      }
    >
      Log in
    </button>
  );
}
```

> [!IMPORTANT]
> Pass these parameters per call on `loginWithRedirect` (or `loginWithPopup`), not on `Auth0Provider`'s `authorizationParams`. Setting them on the provider pins every login including silent `prompt=none` token-renewal calls - to the same variation, which cancels the A/B test. Experiment Center does not run on silent checks.

- **Testing:** drive the IDs from test automation (e.g. Cypress/Playwright) using values from a CI environment variable against a staging tenant. Do not hard-code them in shipped app code.
- **Production:** pass the variant decision from a feature-flag tool (e.g. LaunchDarkly) that has already decided which variant the user should see for this request.

The override applies only to this request; the next login without these params reverts to normal server-side assignment.

## Anonymous Sessions

> **Note:** Anonymous Sessions is a feature currently in Early Access. Contact your Auth0 representative to request access.

Anonymous sessions assign a persistent identity to a visitor before they log in. The visitor gets an access token tied to an anonymous identity. You can write a Post-Login Action to link the anonymous identity to the authenticated user after login.

Access anonymous session operations through the `anonymous` property from `useAuth0()`.

- [Automatic creation on init](#automatic-creation-on-init)
- [Getting an access token](#getting-an-anonymous-access-token)
- [Explicit session creation with metadata](#explicit-anonymous-session-creation-with-metadata)
- [Multiple audiences](#multiple-anonymous-audiences)
- [Linking to an authenticated user](#linking-to-an-authenticated-user)
- [Ending the session](#ending-the-anonymous-session)
- [Storage modes](#anonymous-session-storage-modes)

### Automatic creation on init

Set `createAnonymousSessionOnFailedSilentAuth` on `Auth0Provider` to automatically create an anonymous session when no authenticated user is found on load.

```jsx
<Auth0Provider
  domain="<AUTH0_DOMAIN>"
  clientId="<AUTH0_CLIENT_ID>"
  authorizationParams={{ redirect_uri: window.location.origin }}
  createAnonymousSessionOnFailedSilentAuth={true}
>
  <App />
</Auth0Provider>
```

### Getting an anonymous access token

The SDK returns a cached token when still fresh and renews it when the access token expires. If the session itself is expired or invalid, `getTokenSilently()` throws an `AnonymousSessionError` — catch it and call `createSession()` to start a new session.

```jsx
import { useAuth0, AnonymousSessionError } from '@auth0/auth0-react';

function ApiButton() {
  const { anonymous } = useAuth0();

  const callApi = async () => {
    let accessToken;
    try {
      ({ accessToken } = await anonymous.getTokenSilently({
        audience: 'https://api.example.com'
      }));
    } catch (e) {
      if (
        e instanceof AnonymousSessionError &&
        (e.code === 'session_expired' || e.code === 'invalid_session_token')
      ) {
        // Session is permanently gone. Start a new one and retry.
        await anonymous.createSession();
        ({ accessToken } = await anonymous.getTokenSilently({
          audience: 'https://api.example.com'
        }));
      } else {
        throw e;
      }
    }

    await fetch('https://api.example.com/data', {
      headers: { Authorization: `Bearer ${accessToken}` }
    });
  };

  return <button onClick={callApi}>Call API</button>;
}
```

### Explicit anonymous session creation with metadata

Call `anonymous.createSession()` directly to attach metadata at creation time.

```jsx
const { anonymous } = useAuth0();

const session = await anonymous.createSession({
  metadata: { cart: 'cart-123' }
});
```

> **Note:** Metadata can only be set at creation time. Calling `createSession()` again creates a new anonymous identity rather than updating the existing one.

### Multiple anonymous audiences

Each `(audience, scope)` combination gets its own access token. All tokens share the same anonymous identity.

```jsx
const { anonymous } = useAuth0();

const { accessToken: tokenA } = await anonymous.getTokenSilently({
  audience: 'https://api-a.example.com'
});

const { accessToken: tokenB } = await anonymous.getTokenSilently({
  audience: 'https://api-b.example.com'
});
```

### Linking to an authenticated user

When the user logs in, the SDK automatically mints a short-lived transfer ticket from the stored session token and passes it to `/authorize` as `anon_transfer_token`. This works for both `loginWithRedirect()` and `loginWithPopup()` — no extra configuration needed.

Auth0 delivers the anonymous identity to your Post-Login Action as `event.anonymous_session`:

```js
exports.onExecutePostLogin = async (event, api) => {
  if (event.anonymous_session) {
    api.idToken.setCustomClaim('https://anon/metadata', event.anonymous_session.metadata);
    api.idToken.setCustomClaim('https://anon/user_id', event.anonymous_session.user_id);
  }
};
```

The anonymous session is **not** automatically cleared after login. Call `anonymous.logout()` explicitly once you have finished using the session data.

### Ending the anonymous session

```jsx
const { anonymous } = useAuth0();

await anonymous.logout();
```

### Anonymous session storage modes

By default, the anonymous session is stored in `localStorage` and survives page reloads. Set `anonymousSessionsCacheMode` to `'memory'` for stricter security. The session will not persist across page reloads in this mode.

```jsx
<Auth0Provider
  domain="<AUTH0_DOMAIN>"
  clientId="<AUTH0_CLIENT_ID>"
  authorizationParams={{ redirect_uri: window.location.origin }}
  anonymousSessionsCacheMode="memory"
>
  <App />
</Auth0Provider>
```
