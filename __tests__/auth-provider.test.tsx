import {
  Auth0Client, ConnectAccountRedirectResult,
  GetTokenSilentlyVerboseResponse,
  ResponseType,
  RefreshTokenMode
} from '@auth0/auth0-spa-js';
import '@testing-library/jest-dom';
import { act, render, renderHook, screen, waitFor } from '@testing-library/react';
import React, { StrictMode, useContext } from 'react';
import pkg from '../package.json';
import {
  Auth0Provider,
  Auth0ProviderOptions,
  NetworkError,
  useAuth0,
} from '../src';
import Auth0Context, {
  Auth0ContextInterface,
  initialContext,
} from '../src/auth0-context';
import { createWrapper } from './helpers';

const clientMock = jest.mocked(new Auth0Client({ clientId: '', domain: '' }));

describe('Auth0Provider', () => {
  afterEach(() => {
    window.history.pushState({}, document.title, '/');
  });

  it('should provide the Auth0Provider result', async () => {
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(() => {
      expect(result.current).toBeDefined();
    });
  });

  it('should configure an instance of the Auth0Client', async () => {
    const opts = {
      clientId: 'foo',
      domain: 'bar',
      authorizationParams: {
        redirect_uri: 'baz',
        max_age: 'qux',
        extra_param: '__test_extra_param__',
      },
    };
    const wrapper = createWrapper(opts);
    renderHook(() => useContext(Auth0Context), {
      wrapper,
    });
    await waitFor(() => {
      expect(Auth0Client).toHaveBeenCalledWith(
        expect.objectContaining({
          clientId: 'foo',
          domain: 'bar',
          authorizationParams: {
            redirect_uri: 'baz',
            max_age: 'qux',
            extra_param: '__test_extra_param__',
          },
        })
      );
    });
  });

  it('should forward online-access options to Auth0Client', async () => {
    const opts = {
      clientId: 'foo',
      domain: 'bar',
      useRefreshTokens: true,
      useDpop: true,
      useMrrt: true,
      refreshTokenMode: RefreshTokenMode.Online,
    };
    const wrapper = createWrapper(opts);
    renderHook(() => useContext(Auth0Context), {
      wrapper,
    });
    await waitFor(() => {
      expect(Auth0Client).toHaveBeenCalledWith(
        expect.objectContaining({
          clientId: 'foo',
          domain: 'bar',
          useRefreshTokens: true,
          useDpop: true,
          useMrrt: true,
          refreshTokenMode: 'online',
        })
      );
    });
  });

  it('should forward the enterpriseConnect flag to Auth0Client', async () => {
    const opts = {
      clientId: 'foo',
      domain: 'bar',
      enterpriseConnect: true,
    };
    const wrapper = createWrapper(opts);
    renderHook(() => useContext(Auth0Context), {
      wrapper,
    });
    await waitFor(() => {
      expect(Auth0Client).toHaveBeenCalledWith(
        expect.objectContaining({
          clientId: 'foo',
          domain: 'bar',
          enterpriseConnect: true,
        })
      );
    });
  });

  it('should support redirectUri', async () => {
    const warn = jest.spyOn(console, "warn").mockImplementation(() => undefined);
    const opts = {
      clientId: 'foo',
      domain: 'bar',
      redirectUri: 'baz',
    };
    const wrapper = createWrapper(opts);
    renderHook(() => useContext(Auth0Context), {
      wrapper,
    });
    await waitFor(() => {
      expect(Auth0Client).toHaveBeenCalledWith(
        expect.objectContaining({
          clientId: 'foo',
          domain: 'bar',
          authorizationParams: {
            redirect_uri: 'baz',
          },
        })
      );
      expect(warn).toHaveBeenCalled();
    });
  });

  it('should support authorizationParams.redirectUri', async () => {
    const warn = jest.spyOn(console, "warn").mockImplementation(() => undefined);
    const opts = {
      clientId: 'foo',
      domain: 'bar',
      authorizationParams: {
        redirectUri: 'baz',
      },
    };
    const wrapper = createWrapper(opts);
    renderHook(() => useContext(Auth0Context), {
      wrapper,
    });
    await waitFor(() => {
      expect(Auth0Client).toHaveBeenCalledWith(
        expect.objectContaining({
          clientId: 'foo',
          domain: 'bar',
          authorizationParams: {
            redirect_uri: 'baz',
          },
        })
      );
      expect(warn).toHaveBeenCalled();
    });
  });

  it('should pass user agent to Auth0Client', async () => {
    const opts = {
      clientId: 'foo',
      domain: 'bar',
    };
    const wrapper = createWrapper(opts);
    renderHook(() => useContext(Auth0Context), {
      wrapper,
    });
    await waitFor(() => {
      expect(Auth0Client).toHaveBeenCalledWith(
        expect.objectContaining({
          auth0Client: {
            name: 'auth0-react',
            version: pkg.version,
          },
        })
      );
    });
  });

  it('should use provided client instance without creating a new one', async () => {
    const wrapper = createWrapper({ client: clientMock });
    renderHook(() => useContext(Auth0Context), { wrapper });
    await waitFor(() => {
      expect(Auth0Client).not.toHaveBeenCalled();
      expect(clientMock.checkSession).toHaveBeenCalled();
    });
  });

  it('should warn when client prop is used alongside domain or clientId', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    const wrapper = createWrapper({ client: clientMock, domain: 'foo', clientId: 'bar' } as unknown as Partial<Auth0ProviderOptions>);
    renderHook(() => useContext(Auth0Context), { wrapper });
    await waitFor(() => {
      expect(warn).toHaveBeenCalledWith(
        expect.stringContaining('the `client` prop takes precedence')
      );
    });
    warn.mockRestore();
  });

  it('should not warn when only client prop is provided', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    const wrapper = createWrapper({ client: clientMock });
    renderHook(() => useContext(Auth0Context), { wrapper });
    await waitFor(() => {
      expect(clientMock.checkSession).toHaveBeenCalled();
    });
    expect(warn).not.toHaveBeenCalledWith(
      expect.stringContaining('the `client` prop takes precedence')
    );
    warn.mockRestore();
  });

  it('should check session when logged out', async () => {
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    expect(result.current.isLoading).toBe(true);
    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
      expect(clientMock.checkSession).toHaveBeenCalled();
      expect(result.current.isAuthenticated).toBe(false);
    });
  });

  it('should check session when logged in', async () => {
    const user = { name: '__test_user__' };
    clientMock.getUser.mockResolvedValue(user);
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(() => {
      expect(clientMock.checkSession).toHaveBeenCalled();
      expect(result.current.isAuthenticated).toBe(true);
      expect(result.current.user).toBe(user);
    });
  });

  it('should handle errors when checking session', async () => {
    clientMock.checkSession.mockRejectedValueOnce({
      error: '__test_error__',
      error_description: '__test_error_description__',
    });
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(() => {
      expect(clientMock.checkSession).toHaveBeenCalled();
      expect(() => {
        throw result.current.error;
      }).toThrowError('__test_error_description__');
      expect(result.current.isAuthenticated).toBe(false);
    });
  });

  it('should handle redirect callback success and clear the url', async () => {
    window.history.pushState(
      {},
      document.title,
      '/?code=__test_code__&state=__test_state__'
    );
    expect(window.location.href).toBe(
      'https://www.example.com/?code=__test_code__&state=__test_state__'
    );
    clientMock.handleRedirectCallback.mockResolvedValueOnce({
      appState: undefined,
      response_type: ResponseType.Code
    });
    const wrapper = createWrapper();
    renderHook(() => useContext(Auth0Context), {
      wrapper,
    });
    await waitFor(() => {
      expect(clientMock.handleRedirectCallback).toHaveBeenCalled();
      expect(window.location.href).toBe('https://www.example.com/');
    });
  });

  it('should handle redirect callback success and return to app state param', async () => {
    window.history.pushState(
      {},
      document.title,
      '/?code=__test_code__&state=__test_state__'
    );
    expect(window.location.href).toBe(
      'https://www.example.com/?code=__test_code__&state=__test_state__'
    );
    clientMock.handleRedirectCallback.mockResolvedValueOnce({
      appState: { returnTo: '/foo' },
      response_type: ResponseType.Code
    });
    const wrapper = createWrapper();
    renderHook(() => useContext(Auth0Context), {
      wrapper,
    });
    await waitFor(() => {
      expect(clientMock.handleRedirectCallback).toHaveBeenCalled();
      expect(window.location.href).toBe('https://www.example.com/foo');
    });
  });

  it('should handle redirect callback errors', async () => {
    window.history.pushState(
      {},
      document.title,
      '/?error=__test_error__&state=__test_state__'
    );
    clientMock.handleRedirectCallback.mockRejectedValue(
      new Error('__test_error__')
    );
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(() => {
      expect(clientMock.handleRedirectCallback).toHaveBeenCalled();
      expect(() => {
        throw result.current.error;
      }).toThrowError('__test_error__');
    });
  });

  it('should handle redirect and call a custom handler', async () => {
    window.history.pushState(
      {},
      document.title,
      '/?code=__test_code__&state=__test_state__'
    );
    const user = { name: '__test_user__' };
    clientMock.getUser.mockResolvedValue(user);
    clientMock.handleRedirectCallback.mockResolvedValue({
      appState: { foo: 'bar' },
      response_type: ResponseType.Code
    });
    const onRedirectCallback = jest.fn();
    const wrapper = createWrapper({
      onRedirectCallback,
    });
    renderHook(() => useContext(Auth0Context), {
      wrapper,
    });
    await waitFor(() => {
      expect(onRedirectCallback).toHaveBeenCalledWith({ foo: 'bar', response_type: ResponseType.Code }, user);
    });
  });

  it('should handle connect account redirect and call a custom handler', async () => {
    window.history.pushState(
      {},
      document.title,
      '/?connect_code=__test_code__&state=__test_state__'
    );
    const user = { name: '__test_user__' };
    const connectedAccount = {
      id: 'abc123',
      connection: 'google-oauth2',
      access_type: 'offline' as ConnectAccountRedirectResult['access_type'],
      created_at: '2024-01-01T00:00:00.000Z',
      expires_at: '2024-01-02T00:00:00.000Z',
    }
    clientMock.getUser.mockResolvedValue(user);
    clientMock.handleRedirectCallback.mockResolvedValue({
      appState: { foo: 'bar' },
      response_type: ResponseType.ConnectCode,
      ...connectedAccount,
    });
    const onRedirectCallback = jest.fn();
    const wrapper = createWrapper({
      onRedirectCallback,
    });
    renderHook(() => useContext(Auth0Context), {
      wrapper,
    });
    await waitFor(() => {
      expect(onRedirectCallback).toHaveBeenCalledWith({
        foo: 'bar',
        response_type: ResponseType.ConnectCode,
        connectedAccount
      }, user);
    });
  });

  it('should skip redirect callback for non auth0 redirect callback handlers', async () => {
    clientMock.isAuthenticated.mockResolvedValue(true);
    window.history.pushState(
      {},
      document.title,
      '/?code=__some_non_auth0_code__&state=__test_state__'
    );
    clientMock.handleRedirectCallback.mockRejectedValue(
      new Error('__test_error__')
    );
    const wrapper = createWrapper({
      skipRedirectCallback: true,
    });
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(() => {
      expect(clientMock.handleRedirectCallback).not.toHaveBeenCalled();
      expect(result.current.isAuthenticated).toBe(true);
      expect(result.current.error).not.toBeDefined();
    });
  });

  it('should login with a popup', async () => {
    clientMock.getUser.mockResolvedValue(undefined);
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(() => {
      expect(result.current.user).toBeUndefined();
    });
    const user = { name: '__test_user__' };
    clientMock.getUser.mockResolvedValue(user);
    act(() => {
      result.current.loginWithPopup();
    });
    expect(result.current.isLoading).toBe(true);
    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
      expect(clientMock.loginWithPopup).toHaveBeenCalled();
      expect(result.current.isAuthenticated).toBe(true);
      expect(result.current.user).toBe(user);
    });
  });

  it('should handle errors when logging in with a popup', async () => {
    clientMock.getUser.mockResolvedValue(undefined);
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(() => {
      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.user).toBeUndefined();
    });
    clientMock.getUser.mockResolvedValue(undefined);
    clientMock.loginWithPopup.mockRejectedValue(new Error('__test_error__'));
    act(() => {
      result.current.loginWithPopup();
    });
    expect(result.current.isLoading).toBe(true);
    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
      expect(clientMock.loginWithPopup).toHaveBeenCalled();
      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.user).toBeUndefined();
      expect(() => {
        throw result.current.error;
      }).toThrowError('__test_error__');
    });
  });

  it('should provide a login method', async () => {
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(() => {

      expect(result.current.loginWithRedirect).toBeInstanceOf(Function);
    });
    await result.current.loginWithRedirect({
      authorizationParams: {
        redirect_uri: '__redirect_uri__',
      },
    });
    expect(clientMock.loginWithRedirect).toHaveBeenCalledWith({
      authorizationParams: {
        redirect_uri: '__redirect_uri__',
      },
    });
  });

  it('should forward Experiment Center params through loginWithRedirect', async () => {
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(() => {
      expect(result.current.loginWithRedirect).toBeInstanceOf(Function);
    });
    await result.current.loginWithRedirect({
      authorizationParams: {
        redirect_uri: '__redirect_uri__',
        experiment_id: '__experiment_id__',
        variation_id: '__variation_id__',
        segment_id: '__segment_id__',
      },
    });
    expect(clientMock.loginWithRedirect).toHaveBeenCalledWith({
      authorizationParams: {
        redirect_uri: '__redirect_uri__',
        experiment_id: '__experiment_id__',
        variation_id: '__variation_id__',
        segment_id: '__segment_id__',
      },
    });
  });

  it('should forward Experiment Center params through loginWithRedirect when segment_id is omitted', async () => {
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(() => {
      expect(result.current.loginWithRedirect).toBeInstanceOf(Function);
    });
    await result.current.loginWithRedirect({
      authorizationParams: {
        experiment_id: '__experiment_id__',
        variation_id: '__variation_id__',
      },
    });
    expect(clientMock.loginWithRedirect).toHaveBeenCalledWith({
      authorizationParams: {
        experiment_id: '__experiment_id__',
        variation_id: '__variation_id__',
      },
    });
  });

  it('should forward Experiment Center params through loginWithPopup', async () => {
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(() => {
      expect(result.current.loginWithPopup).toBeInstanceOf(Function);
    });
    await result.current.loginWithPopup({
      authorizationParams: {
        experiment_id: '__experiment_id__',
        variation_id: '__variation_id__',
        segment_id: '__segment_id__',
      },
    });
    expect(clientMock.loginWithPopup).toHaveBeenCalledWith(
      {
        authorizationParams: {
          experiment_id: '__experiment_id__',
          variation_id: '__variation_id__',
          segment_id: '__segment_id__',
        },
      },
      undefined
    );
  });

  it('should forward Experiment Center params through loginWithPopup when segment_id is omitted', async () => {
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(() => {
      expect(result.current.loginWithPopup).toBeInstanceOf(Function);
    });
    await result.current.loginWithPopup({
      authorizationParams: {
        experiment_id: '__experiment_id__',
        variation_id: '__variation_id__',
      },
    });
    expect(clientMock.loginWithPopup).toHaveBeenCalledWith(
      {
        authorizationParams: {
          experiment_id: '__experiment_id__',
          variation_id: '__variation_id__',
        },
      },
      undefined
    );
  });

  it('should provide a login method supporting redirectUri', async () => {
    const warn = jest.spyOn(console, "warn").mockImplementation(() => undefined);
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(() => {
      expect(result.current.loginWithRedirect).toBeInstanceOf(Function);
    });
    await result.current.loginWithRedirect({
      redirectUri: '__redirect_uri__',
    } as never);
    expect(clientMock.loginWithRedirect).toHaveBeenCalledWith({
      authorizationParams: {
        redirect_uri: '__redirect_uri__',
      },
    });
    expect(warn).toHaveBeenCalled();
  });

  it('should provide a login method supporting authorizationParams.redirectUri', async () => {
    const warn = jest.spyOn(console, "warn").mockImplementation(() => undefined);
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(() => {
      expect(result.current.loginWithRedirect).toBeInstanceOf(Function);
    });
    await result.current.loginWithRedirect({
      authorizationParams: {
        redirectUri: '__redirect_uri__',
      },
    });
    expect(clientMock.loginWithRedirect).toHaveBeenCalledWith({
      authorizationParams: {
        redirect_uri: '__redirect_uri__',
      },
    });
    expect(warn).toHaveBeenCalled();
  });

  it('should provide a connectAccountWithRedirect method', async () => {
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(() => {
      expect(result.current.connectAccountWithRedirect).toBeInstanceOf(Function);
    });
    await result.current.connectAccountWithRedirect({
      connection: 'google-apps'
    });
    expect(clientMock.connectAccountWithRedirect).toHaveBeenCalledWith({
      connection: 'google-apps',
    });
  });

  it('should handle errors from connectAccountWithRedirect', async () => {
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    clientMock.connectAccountWithRedirect.mockRejectedValue(new Error('__test_error__'));
    await act(async () => {
      await expect(result.current.connectAccountWithRedirect).rejects.toThrow('__test_error__');
    });
  });

  it('should provide a logout method', async () => {
    const user = { name: '__test_user__' };
    clientMock.getUser.mockResolvedValue(user);
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(() => {
      expect(result.current.logout).toBeInstanceOf(Function);
      expect(result.current.isAuthenticated).toBe(true);
    });
    await act(() => {
      result.current.logout();
    });
    expect(clientMock.logout).toHaveBeenCalled();
    // Should not update state until returned from idp
    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.user).toBe(user);
  });

  it('should update state when using openUrl', async () => {
    const user = { name: '__test_user__' };
    clientMock.getUser.mockResolvedValue(user);
    // get logout to return a Promise to simulate async cache.
    clientMock.logout.mockResolvedValue();
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(() => {
      expect(result.current.isAuthenticated).toBe(true);
    });
    await act(async () => {
      // eslint-disable-next-line @typescript-eslint/no-empty-function
      await result.current.logout({ openUrl: async () => { } });
    });
    expect(result.current.isAuthenticated).toBe(false);
  });

  it('should wait for logout with async cache', async () => {
    const user = { name: '__test_user__' };
    const logoutSpy = jest.fn();
    clientMock.getUser.mockResolvedValue(user);
    // get logout to return a Promise to simulate async cache.
    clientMock.logout.mockImplementation(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
      logoutSpy();
    });
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(() => {
      expect(result.current.isAuthenticated).toBe(true);
    });
    await act(async () => {
      await result.current.logout();
    });
    expect(logoutSpy).toHaveBeenCalled();
  });

  it('should update state for openUrl false', async () => {
    const user = { name: '__test_user__' };
    clientMock.getUser.mockResolvedValue(user);
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(() => {
      expect(result.current.isAuthenticated).toBe(true);
      expect(result.current.user).toBe(user);
    });
    act(() => {
      result.current.logout({ openUrl: false });
    });
    expect(clientMock.logout).toHaveBeenCalledWith({
      openUrl: false,
    });
    await waitFor(() => {
      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.user).toBeUndefined();
    });
  });

  it('should provide a revokeRefreshToken method', async () => {
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(() => {
      expect(result.current.revokeRefreshToken).toBeInstanceOf(Function);
    });
    await act(async () => {
      await result.current.revokeRefreshToken({ audience: 'https://api.example.com' });
    });
    expect(clientMock.revokeRefreshToken).toHaveBeenCalledWith({
      audience: 'https://api.example.com',
    });
  });

  it('should reflect cleared session state after revokeRefreshToken in online mode', async () => {
    // In online mode, revokeRefreshToken() clears the entire local session server-side.
    // getUser() reflects this by resolving to undefined afterward.
    const user = { name: '__test_user__' };
    clientMock.getUser.mockResolvedValueOnce(user);
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(() => {
      expect(result.current.isAuthenticated).toBe(true);
      expect(result.current.user).toBe(user);
    });
    clientMock.getUser.mockResolvedValueOnce(undefined);
    await act(async () => {
      await result.current.revokeRefreshToken();
    });
    await waitFor(() => {
      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.user).toBeUndefined();
    });
  });

  it('should rethrow errors from revokeRefreshToken', async () => {
    const user = { name: '__test_user__' };
    clientMock.getUser.mockResolvedValue(user);
    clientMock.revokeRefreshToken.mockRejectedValueOnce(
      new Error('The token has been revoked')
    );
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(() => {
      expect(result.current.isAuthenticated).toBe(true);
    });
    await expect(
      act(async () => {
        await result.current.revokeRefreshToken();
      })
    ).rejects.toThrow('The token has been revoked');
    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.user).toBe(user);
  });

  it('should memoize the revokeRefreshToken method', async () => {
    const wrapper = createWrapper();
    const { result, rerender } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(() => {
      const memoized = result.current.revokeRefreshToken;
      rerender();
      expect(result.current.revokeRefreshToken).toBe(memoized);
    });
  });

  it('should provide a getAccessTokenSilently method', async () => {
    clientMock.getTokenSilently.mockResolvedValue('token');
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(() => {
      expect(result.current.getAccessTokenSilently).toBeInstanceOf(Function);
    });
    await act(async () => {
      const token = await result.current.getAccessTokenSilently();
      expect(token).toBe('token');
    });

    expect(clientMock.getTokenSilently).toHaveBeenCalled();
  });

  it('should get the full token response from getAccessTokenSilently when detailedResponse is true', async () => {
    const tokenResponse: GetTokenSilentlyVerboseResponse = {
      access_token: '123',
      id_token: '456',
      expires_in: 2,
      token_type: 'Bearer',
    };
    (clientMock.getTokenSilently as jest.Mock).mockResolvedValue(tokenResponse);
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await act(async () => {
      const token = await result.current.getAccessTokenSilently({
        detailedResponse: true,
      });
      expect(token).toBe(tokenResponse);
    });
    expect(clientMock.getTokenSilently).toHaveBeenCalled();
  });

  it('should normalize errors from getAccessTokenSilently method', async () => {
    clientMock.getTokenSilently.mockRejectedValue(new ProgressEvent('error'));
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await act(async () => {
      await expect(result.current.getAccessTokenSilently).rejects.toThrowError(
        'Get access token failed'
      );
    });
  });

  it('should rethrow a NetworkError from getAccessTokenSilently unchanged', async () => {
    const error = new NetworkError('Failed to fetch');
    clientMock.getTokenSilently.mockRejectedValue(error);
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await act(async () => {
      await expect(result.current.getAccessTokenSilently).rejects.toBe(error);
    });
  });

  it('should call getAccessTokenSilently in the scope of the Auth0 client', async () => {
    clientMock.getTokenSilently.mockReturnThis();
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );

    await act(async () => {
      const returnedThis = await result.current.getAccessTokenSilently();
      expect(returnedThis).toStrictEqual(clientMock);
    });
  });

  it('should update auth state after getAccessTokenSilently', async () => {
    clientMock.getTokenSilently.mockReturnThis();
    clientMock.getUser.mockResolvedValue({ name: 'foo' });
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(async () => {
      expect(result.current.user?.name).toEqual('foo');
    });
    clientMock.getUser.mockResolvedValue({ name: 'bar' });
    await act(async () => {
      await result.current.getAccessTokenSilently();
    });
    expect(result.current.user?.name).toEqual('bar');
  });

  it('should update auth state after getAccessTokenSilently fails', async () => {
    clientMock.getTokenSilently.mockReturnThis();
    clientMock.getUser.mockResolvedValue({ name: 'foo' });
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(() => {
      expect(result.current.isAuthenticated).toBeTruthy();
    });

    clientMock.getTokenSilently.mockRejectedValue({ error: 'login_required' });
    clientMock.getUser.mockResolvedValue(undefined);
    await act(async () => {
      await expect(() =>
        result.current.getAccessTokenSilently()
      ).rejects.toThrowError('login_required');
    });
    expect(result.current.isAuthenticated).toBeFalsy();
  });

  it('should ignore same user after getAccessTokenSilently', async () => {
    clientMock.getTokenSilently.mockReturnThis();
    const userObject = { name: 'foo' };
    clientMock.getUser.mockResolvedValue(userObject);
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(async () => {
      const prevUser = result.current.user;
      clientMock.getUser.mockResolvedValue(userObject);
      await act(async () => {
        await result.current.getAccessTokenSilently();
      });
      expect(result.current.user).toBe(prevUser);
    });
  });

  it('should not update getAccessTokenSilently after auth state change', async () => {
    clientMock.getTokenSilently.mockReturnThis();
    clientMock.getUser.mockResolvedValue({ name: 'foo' });
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    let memoized
    await waitFor(async () => {
      memoized = result.current.getAccessTokenSilently;
      expect(result.current.user?.name).toEqual('foo');
      clientMock.getUser.mockResolvedValue({ name: 'bar' });
    });
    await act(async () => {
      await result.current.getAccessTokenSilently();
    });
    expect(result.current.user?.name).toEqual('bar');
    expect(result.current.getAccessTokenSilently).toBe(memoized);
  });

  it('should handle not having a user while calling getAccessTokenSilently', async () => {
    const token = '__test_token__';
    clientMock.getTokenSilently.mockResolvedValue(token);
    clientMock.getUser.mockResolvedValue(undefined);
    const wrapper = createWrapper();
    const { result } = renderHook(() => useContext(Auth0Context), { wrapper });
    let returnedToken;
    await act(async () => {
      returnedToken = await result.current.getAccessTokenSilently();
    });
    expect(returnedToken).toBe(token);
  });

  it('should return undefined from getAccessTokenSilently when spa-js returns undefined (e.g. cache-only miss)', async () => {
    clientMock.getTokenSilently.mockResolvedValue(undefined);
    const wrapper = createWrapper();
    const { result } = renderHook(() => useContext(Auth0Context), { wrapper });
    let returnedToken: string | undefined = 'initial';
    await act(async () => {
      returnedToken = await result.current.getAccessTokenSilently();
    });
    expect(returnedToken).toBeUndefined();
  });

  it('should provide a getAccessTokenWithPopup method', async () => {
    clientMock.getTokenWithPopup.mockResolvedValue('token');
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    expect(result.current.getAccessTokenWithPopup).toBeInstanceOf(Function);
    await act(async () => {
      const token = await result.current.getAccessTokenWithPopup();
      expect(token).toBe('token');
    });
    expect(clientMock.getTokenWithPopup).toHaveBeenCalled();
  });

  it('should call getAccessTokenWithPopup in the scope of the Auth0 client', async () => {
    clientMock.getTokenWithPopup.mockReturnThis();
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await act(async () => {
      const returnedThis = await result.current.getAccessTokenWithPopup();
      expect(returnedThis).toStrictEqual(clientMock);
    });
  });

  it('should update auth state after getAccessTokenWithPopup', async () => {
    clientMock.getTokenSilently.mockReturnThis();
    clientMock.getUser.mockResolvedValue({ name: 'foo' });
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );

    const prevUser = result.current.user;
    clientMock.getUser.mockResolvedValue({ name: 'foo' });
    await act(async () => {
      await result.current.getAccessTokenWithPopup();
    });
    expect(result.current.user).not.toBe(prevUser);
  });

  it('should update auth state after getAccessTokenWithPopup fails', async () => {
    clientMock.getTokenSilently.mockReturnThis();
    clientMock.getUser.mockResolvedValue({ name: 'foo' });
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(() => {
      expect(result.current.isAuthenticated).toBeTruthy();
    });

    clientMock.getTokenWithPopup.mockRejectedValueOnce({
      error: 'login_required',
    });
    clientMock.getUser.mockResolvedValue(undefined);
    await act(async () => {
      await expect(() =>
        result.current.getAccessTokenWithPopup()
      ).rejects.toThrowError('login_required');
    });
    expect(result.current.isAuthenticated).toBeFalsy();
  });

  it('should ignore same auth state after getAccessTokenWithPopup', async () => {
    clientMock.getTokenSilently.mockReturnThis();
    const userObject = { name: 'foo' };
    clientMock.getUser.mockResolvedValue(userObject);
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(async () => {
      const prevState = result.current;
      clientMock.getUser.mockResolvedValue(userObject);
      await act(async () => {
        await result.current.getAccessTokenWithPopup();
      });
      expect(result.current).toBe(prevState);
    });
  });

  it('should normalize errors from getAccessTokenWithPopup method', async () => {
    clientMock.getTokenWithPopup.mockRejectedValue(new ProgressEvent('error'));
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await act(async () => {
      await expect(result.current.getAccessTokenWithPopup).rejects.toThrowError(
        'Get access token failed'
      );
    });
  });

  it('should handle not having a user while calling getAccessTokenWithPopup', async () => {
    const token = '__test_token__';
    clientMock.getTokenWithPopup.mockResolvedValue(token);
    clientMock.getUser.mockResolvedValue(undefined);
    const wrapper = createWrapper();
    const { result } = renderHook(() => useContext(Auth0Context), { wrapper });
    let returnedToken;
    await act(async () => {
      returnedToken = await result.current.getAccessTokenWithPopup();
    });
    expect(returnedToken).toBe(token);
  });

  it('should provide a getIdTokenClaims method', async () => {
    clientMock.getIdTokenClaims.mockResolvedValue({
      claim: '__test_claim__',
      __raw: '__test_raw_token__',
    });
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );

    expect(result.current.getIdTokenClaims).toBeInstanceOf(Function);
    let claims;
    await act(async () => {
      claims = await result.current.getIdTokenClaims();
    })
    expect(clientMock.getIdTokenClaims).toHaveBeenCalled();
    expect(claims).toStrictEqual({
      claim: '__test_claim__',
      __raw: '__test_raw_token__',
    });
  });

  it('should memoize the getIdTokenClaims method', async () => {
    const wrapper = createWrapper();
    const { result, rerender } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(() => {
      const memoized = result.current.getIdTokenClaims;
      rerender();
      expect(result.current.getIdTokenClaims).toBe(memoized);
    });
  });

  it('should provide a loginWithCustomTokenExchange method', async () => {
    const tokenResponse = {
      access_token: '__test_access_token__',
      id_token: '__test_id_token__',
      token_type: 'Bearer',
      expires_in: 86400,
      scope: 'openid profile email',
    };
    clientMock.loginWithCustomTokenExchange.mockResolvedValue(tokenResponse);
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(() => {
      expect(result.current.loginWithCustomTokenExchange).toBeInstanceOf(Function);
    });
    let response;
    await act(async () => {
      response = await result.current.loginWithCustomTokenExchange({
        subject_token: '__test_token__',
        subject_token_type: 'urn:test:token-type',
        scope: 'openid profile email',
        organization: 'org_123',
      });
    });
    expect(clientMock.loginWithCustomTokenExchange).toHaveBeenCalledWith({
      subject_token: '__test_token__',
      subject_token_type: 'urn:test:token-type',
      scope: 'openid profile email',
      organization: 'org_123',
    });
    expect(response).toStrictEqual(tokenResponse);
  });

  it('should handle errors when using loginWithCustomTokenExchange', async () => {
    clientMock.loginWithCustomTokenExchange.mockRejectedValue(new Error('__test_error__'));
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(() => {
      expect(result.current.loginWithCustomTokenExchange).toBeInstanceOf(Function);
    });
    await act(async () => {
      await expect(
        result.current.loginWithCustomTokenExchange({
          subject_token: '__test_token__',
          subject_token_type: 'urn:test:token-type',
        })
      ).rejects.toThrow('__test_error__');
    });
    expect(clientMock.loginWithCustomTokenExchange).toHaveBeenCalled();
  });

  it('should update auth state after successful loginWithCustomTokenExchange', async () => {
    const user = { name: '__test_user__' };
    const tokenResponse = {
      access_token: '__test_access_token__',
      id_token: '__test_id_token__',
      token_type: 'Bearer',
      expires_in: 86400,
    };
    clientMock.loginWithCustomTokenExchange.mockResolvedValue(tokenResponse);
    clientMock.getUser.mockResolvedValue(user);
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(() => {
      expect(result.current.loginWithCustomTokenExchange).toBeInstanceOf(Function);
    });
    await act(async () => {
      await result.current.loginWithCustomTokenExchange({
        subject_token: '__test_token__',
        subject_token_type: 'urn:test:token-type',
      });
    });
    expect(clientMock.getUser).toHaveBeenCalled();
    expect(result.current.user).toStrictEqual(user);
  });

  it('should memoize the loginWithCustomTokenExchange method', async () => {
    const wrapper = createWrapper();
    const { result, rerender } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(() => {
      const memoized = result.current.loginWithCustomTokenExchange;
      rerender();
      expect(result.current.loginWithCustomTokenExchange).toBe(memoized);
    });
  });

  it('should provide an exchangeToken method', async () => {
    const tokenResponse = {
      access_token: '__test_access_token__',
      id_token: '__test_id_token__',
      token_type: 'Bearer',
      expires_in: 86400,
      scope: 'openid profile email',
    };
    clientMock.loginWithCustomTokenExchange.mockResolvedValue(tokenResponse);
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(() => {
      expect(result.current.exchangeToken).toBeInstanceOf(Function);
    });
    let response;
    await act(async () => {
      response = await result.current.exchangeToken({
        subject_token: '__test_token__',
        subject_token_type: 'urn:test:token-type',
        scope: 'openid profile email',
        organization: 'org_123',
      });
    });
    expect(clientMock.loginWithCustomTokenExchange).toHaveBeenCalledWith({
      subject_token: '__test_token__',
      subject_token_type: 'urn:test:token-type',
      scope: 'openid profile email',
      organization: 'org_123',
    });
    expect(response).toStrictEqual(tokenResponse);
  });

  it('should handle errors when exchanging tokens (deprecated method)', async () => {
    clientMock.loginWithCustomTokenExchange.mockRejectedValue(new Error('__test_error__'));
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(() => {
      expect(result.current.exchangeToken).toBeInstanceOf(Function);
    });
    await act(async () => {
      await expect(
        result.current.exchangeToken({
          subject_token: '__test_token__',
          subject_token_type: 'urn:test:token-type',
        })
      ).rejects.toThrow('__test_error__');
    });
    expect(clientMock.loginWithCustomTokenExchange).toHaveBeenCalled();
  });

  it('should update auth state after successful token exchange (deprecated method)', async () => {
    const user = { name: '__test_user__' };
    const tokenResponse = {
      access_token: '__test_access_token__',
      id_token: '__test_id_token__',
      token_type: 'Bearer',
      expires_in: 86400,
    };
    clientMock.loginWithCustomTokenExchange.mockResolvedValue(tokenResponse);
    clientMock.getUser.mockResolvedValue(user);
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(() => {
      expect(result.current.exchangeToken).toBeInstanceOf(Function);
    });
    await act(async () => {
      await result.current.exchangeToken({
        subject_token: '__test_token__',
        subject_token_type: 'urn:test:token-type',
      });
    });
    expect(clientMock.getUser).toHaveBeenCalled();
    expect(result.current.user).toStrictEqual(user);
  });

  it('should memoize the exchangeToken method', async () => {
    const wrapper = createWrapper();
    const { result, rerender } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(() => {
      const memoized = result.current.exchangeToken;
      rerender();
      expect(result.current.exchangeToken).toBe(memoized);
    });
  });

  it('should provide a customTokenExchange method', async () => {
    const tokenResponse = {
      access_token: '__test_access_token__',
      id_token: '__test_id_token__',
      token_type: 'Bearer',
      expires_in: 86400,
    };
    clientMock.customTokenExchange.mockResolvedValue(tokenResponse);
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(() => {
      expect(result.current.customTokenExchange).toBeInstanceOf(Function);
    });
    let response;
    await act(async () => {
      response = await result.current.customTokenExchange({
        subject_token: '__test_token__',
        subject_token_type: 'urn:test:token-type',
        actor_token: '__test_actor_token__',
        actor_token_type: 'https://idp.example.com/token-type/agent',
      });
    });
    expect(clientMock.customTokenExchange).toHaveBeenCalledWith({
      subject_token: '__test_token__',
      subject_token_type: 'urn:test:token-type',
      actor_token: '__test_actor_token__',
      actor_token_type: 'https://idp.example.com/token-type/agent',
    });
    expect(response).toStrictEqual(tokenResponse);
  });

  it('should not update auth state after customTokenExchange', async () => {
    const tokenResponse = {
      access_token: '__test_access_token__',
      id_token: '__test_id_token__',
      token_type: 'Bearer',
      expires_in: 86400,
    };
    clientMock.customTokenExchange.mockResolvedValue(tokenResponse);
    clientMock.getUser.mockResolvedValue(undefined);
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(() => {
      expect(result.current.customTokenExchange).toBeInstanceOf(Function);
    });
    await act(async () => {
      await result.current.customTokenExchange({
        subject_token: '__test_token__',
        subject_token_type: 'urn:test:token-type',
      });
    });
    expect(result.current.isAuthenticated).toBe(false);
  });

  it('should propagate errors from customTokenExchange', async () => {
    clientMock.customTokenExchange.mockRejectedValue(new Error('__test_error__'));
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(() => {
      expect(result.current.customTokenExchange).toBeInstanceOf(Function);
    });
    await act(async () => {
      await expect(
        result.current.customTokenExchange({
          subject_token: '__test_token__',
          subject_token_type: 'urn:test:token-type',
        })
      ).rejects.toThrow('__test_error__');
    });
  });

  it('should memoize the customTokenExchange method', async () => {
    const wrapper = createWrapper();
    const { result, rerender } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(() => {
      const memoized = result.current.customTokenExchange;
      rerender();
      expect(result.current.customTokenExchange).toBe(memoized);
    });
  });

  it('should provide a handleRedirectCallback method', async () => {
    clientMock.handleRedirectCallback.mockResolvedValue({
      appState: { redirectUri: '/' },
      response_type: ResponseType.Code
    });
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    expect(result.current.handleRedirectCallback).toBeInstanceOf(Function);
    await act(async () => {
      const response = await result.current.handleRedirectCallback();
      expect(response).toStrictEqual({
        appState: {
          redirectUri: '/',
        },
        response_type: ResponseType.Code
      });
    });
    expect(clientMock.handleRedirectCallback).toHaveBeenCalled();
  });

  it('should call handleRedirectCallback in the scope of the Auth0 client', async () => {
    clientMock.handleRedirectCallback.mockReturnThis();
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await act(async () => {
      const returnedThis = await result.current.handleRedirectCallback();
      expect(returnedThis).toStrictEqual(clientMock);
    });
  });

  it('should update auth state after handleRedirectCallback', async () => {
    clientMock.handleRedirectCallback.mockReturnThis();
    clientMock.getUser.mockResolvedValue({ name: 'foo' });
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );

    const prevUser = result.current.user;
    clientMock.getUser.mockResolvedValue({ name: 'foo' });
    await act(async () => {
      await result.current.handleRedirectCallback();
    });
    expect(result.current.user).not.toBe(prevUser);
  });

  it('should update auth state after handleRedirectCallback fails', async () => {
    clientMock.handleRedirectCallback.mockReturnThis();
    clientMock.getUser.mockResolvedValue({ name: 'foo' });
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(async () => {
      expect(result.current.isAuthenticated).toBeTruthy();
    });
    clientMock.handleRedirectCallback.mockRejectedValueOnce({
      error: 'login_required',
    });
    clientMock.getUser.mockResolvedValue(undefined);
    await act(async () => {
      await expect(() =>
        result.current.handleRedirectCallback()
      ).rejects.toThrowError('login_required');
    });
    expect(result.current.isAuthenticated).toBeFalsy();
  });

  it('should ignore same auth state after handleRedirectCallback', async () => {
    clientMock.handleRedirectCallback.mockReturnThis();
    const userObject = { name: 'foo' };
    clientMock.getUser.mockResolvedValue(userObject);
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(async () => {
      const prevState = result.current;
      clientMock.getUser.mockResolvedValue(userObject);
      await act(async () => {
        await result.current.handleRedirectCallback();
      });
      expect(result.current).toBe(prevState);
    });

  });

  it('should normalize errors from handleRedirectCallback method', async () => {
    clientMock.handleRedirectCallback.mockRejectedValue(
      new ProgressEvent('error')
    );
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await act(async () => {
      await expect(result.current.handleRedirectCallback).rejects.toThrowError(
        'Get access token failed'
      );
    });
  });

  it('should handle not having a user while calling handleRedirectCallback', async () => {
    clientMock.handleRedirectCallback.mockResolvedValue({
      appState: {
        redirectUri: '/',
      },
      response_type: ResponseType.Code
    });
    clientMock.getUser.mockResolvedValue(undefined);
    const wrapper = createWrapper();
    const { result } = renderHook(() => useContext(Auth0Context), { wrapper });
    let returnedToken;
    await act(async () => {
      returnedToken = await result.current.handleRedirectCallback();
    });
    expect(returnedToken).toStrictEqual({
      appState: {
        redirectUri: '/',
      },
      response_type: ResponseType.Code
    });
  });

  it('should provide a getDpopNonce method', async () => {
    const wrapper = createWrapper();
    const { result } = renderHook(() => useContext(Auth0Context), { wrapper });

    expect(result.current.getDpopNonce).toBeInstanceOf(Function);
    await act(() => result.current.getDpopNonce());
    expect(clientMock.getDpopNonce).toHaveBeenCalled();
  });

  it('should provide a setDpopNonce method', async () => {
    const wrapper = createWrapper();
    const { result } = renderHook(() => useContext(Auth0Context), { wrapper });

    const nonce = 'n-123456';
    const id = 'my-nonce';

    expect(result.current.setDpopNonce).toBeInstanceOf(Function);
    await act(() => result.current.setDpopNonce(nonce, id));
    expect(clientMock.setDpopNonce).toHaveBeenCalledWith(nonce, id);
  });

  it('should provide a generateDpopProof method', async () => {
    const wrapper = createWrapper();
    const { result } = renderHook(() => useContext(Auth0Context), { wrapper });

    const params = {
      url: 'https://api.example.com/foo',
      method: 'GET',
      nonce: 'n-123456',
      accessToken: 'at-123456',
    };

    expect(result.current.generateDpopProof).toBeInstanceOf(Function);
    await act(() => result.current.generateDpopProof(params));
    expect(clientMock.generateDpopProof).toHaveBeenCalledWith(params);
  });

  it('should provide a createFetcher method', async () => {
    const wrapper = createWrapper();
    const { result } = renderHook(() => useContext(Auth0Context), { wrapper });

    const config = { dpopNonceId: 'my_dpop_nonce_test_id' };

    expect(result.current.createFetcher).toBeInstanceOf(Function);
    await act(() => result.current.createFetcher(config));
    expect(clientMock.createFetcher).toHaveBeenCalledWith(config);
  });

  it('should not update context value after rerender with no state change', async () => {
    clientMock.getTokenSilently.mockReturnThis();
    clientMock.getUser.mockResolvedValue({ name: 'foo' });
    const wrapper = createWrapper();
    const { result, rerender } = renderHook(
      () => useContext(Auth0Context),
      { wrapper }
    );
    await waitFor(() => {
      const memoized = result.current;
      rerender();
      expect(result.current).toBe(memoized);
    });
  });

  it('should only handle redirect callback once', async () => {
    window.history.pushState(
      {},
      document.title,
      '/?code=__test_code__&state=__test_state__'
    );
    clientMock.handleRedirectCallback.mockResolvedValue({
      appState: undefined,
      response_type: ResponseType.Code
    });
    render(
      <StrictMode>
        <Auth0Provider clientId="__test_client_id__" domain="__test_domain__" />
      </StrictMode>
    );
    await waitFor(() => {
      expect(clientMock.handleRedirectCallback).toHaveBeenCalledTimes(1);
      expect(clientMock.getUser).toHaveBeenCalled();
    });
  });

  it('should allow passing a custom context', async () => {
    const context = React.createContext<Auth0ContextInterface>(initialContext);
    clientMock.getIdTokenClaims.mockResolvedValue({
      claim: '__test_claim__',
      __raw: '__test_raw_token__',
    });
    const wrapper = createWrapper({ context });
    // Test not associated with Auth0Context
    const auth0ContextRender = renderHook(() => useContext(Auth0Context), {
      wrapper,
    });

    await act(async () => {
      await expect(
        auth0ContextRender.result.current.getIdTokenClaims
      ).toThrowError('You forgot to wrap your component in <Auth0Provider>.');
    });

    const customContextRender = renderHook(() => useContext(context), {
      wrapper,
    });

    let claims;
    await act(async () => {
      claims = await customContextRender.result.current.getIdTokenClaims();
    });
    expect(clientMock.getIdTokenClaims).toHaveBeenCalled();
    expect(claims).toStrictEqual({
      claim: '__test_claim__',
      __raw: '__test_raw_token__',
    });
  });

  it('should allow nesting providers', async () => {
    // Calls happen up the tree, i.e the nested Auth0Provider will get undefined and the top level will get a return value
    clientMock.getUser.mockResolvedValueOnce({ name: '__custom_user__' });
    clientMock.getUser.mockResolvedValueOnce({ name: '__main_user__' });
    const context = React.createContext<Auth0ContextInterface>(initialContext);

    const MyComponent = () => {
      const { user } = useAuth0(context);
      return <div>{user?.name}</div>;
    };

    await act(() => {
      render(
        <Auth0Provider clientId="__test_client_id__" domain="__test_domain__">
          <Auth0Provider
            clientId="__test_client_id__"
            domain="__test_domain__"
            context={context}
          >
            <MyComponent />
          </Auth0Provider>
        </Auth0Provider>
      );
    });

    expect(clientMock.getUser).toHaveBeenCalledTimes(2);
    expect(screen.queryByText('__custom_user__')).toBeInTheDocument();
    expect(screen.queryByText('__main_user__')).not.toBeInTheDocument();
  });

  describe('getConfiguration', () => {
    it('should return configuration from Auth0Client', async () => {
      clientMock.getConfiguration.mockReturnValue({
        domain: 'test.auth0.com',
        clientId: 'test-client-id'
      });

      const wrapper = createWrapper();
      const { result } = renderHook(() => useContext(Auth0Context), { wrapper });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      const config = result.current.getConfiguration();

      expect(clientMock.getConfiguration).toHaveBeenCalled();
      expect(config).toEqual({
        domain: 'test.auth0.com',
        clientId: 'test-client-id'
      });
    });
  });

  describe('when getTokenSilently returns undefined', () => {
    it('should call getTokenSilently, return undefined, and clear auth state', async () => {
      clientMock.getUser.mockResolvedValue({ sub: '__test_user__', name: 'Test User' });
      const wrapper = createWrapper();
      const { result } = renderHook(() => useAuth0(), { wrapper });

      await waitFor(() => expect(result.current.isAuthenticated).toBe(true));

      (clientMock.getTokenSilently as jest.Mock).mockResolvedValue(undefined);
      clientMock.getUser.mockResolvedValue(undefined);

      let token: string | undefined;
      await act(async () => {
        token = await result.current.getAccessTokenSilently();
      });

      expect(clientMock.getTokenSilently).toHaveBeenCalled();
      expect(token).toBeUndefined();
      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.user).toBeUndefined();
      expect(result.current.error).toBeUndefined();
    });
  });

  describe('Auth0Provider _initPromise', () => {
    it('exposes an _initPromise that resolves after successful init', async () => {
      clientMock.getUser.mockResolvedValue({ name: 'Bob' });
      const wrapper = createWrapper();
      const { result } = renderHook(() => useContext(Auth0Context), { wrapper });

      expect(result.current._initPromise).toBeInstanceOf(Promise);
      // resolves (not rejects) once init completes
      await expect(result.current._initPromise).resolves.toBeUndefined();
      await waitFor(() => expect(result.current.isLoading).toBe(false));
    });

    it('rejects _initPromise when init fails', async () => {
      clientMock.checkSession.mockRejectedValueOnce({
        error: '__test_error__',
        error_description: '__test_error_description__',
      });
      const wrapper = createWrapper();
      const { result } = renderHook(() => useContext(Auth0Context), { wrapper });

      await expect(result.current._initPromise).rejects.toThrowError(
        '__test_error_description__'
      );
    });

    it('keeps a stable _initPromise reference across re-renders', async () => {
      clientMock.getUser.mockResolvedValue({ name: 'Bob' });
      const wrapper = createWrapper();
      const { result, rerender } = renderHook(() => useContext(Auth0Context), { wrapper });
      const first = result.current._initPromise;
      await waitFor(() => expect(result.current.isLoading).toBe(false));
      rerender();
      expect(result.current._initPromise).toBe(first);
    });
  });
});
