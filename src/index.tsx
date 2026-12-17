/**
 * @module
 *
 * @categoryDescription Reference
 * Supporting option, claim and parameter types that come from the underlying
 * `@auth0/auth0-spa-js` SDK. You arrive at one of these from the hook or context
 * member that uses it, rather than by browsing this section. For deeper
 * documentation on each, see the
 * [@auth0/auth0-spa-js reference](https://auth0.github.io/auth0-spa-js/).
 */

export {
  default as Auth0Provider,
  Auth0ProviderOptions,
  Auth0ProviderWithConfigOptions,
  Auth0ProviderWithClientOptions,
  AppState,
  ConnectedAccount
} from './auth0-provider';
export { default as useAuth0 } from './use-auth0';
export {
  default as useAuth0Suspense,
  Auth0SuspenseContextInterface,
} from './use-auth0-suspense';
export {
  default as useEnterpriseConnect,
  UseEnterpriseConnect,
} from './use-enterprise-connect';
export { default as withAuth0, WithAuth0Props } from './with-auth0';
export {
  default as withAuthenticationRequired,
  WithAuthenticationRequiredOptions,
} from './with-authentication-required';
export {
  default as Auth0Context,
  Auth0ContextInterface,
  initialContext,
  LogoutOptions,
  RedirectLoginOptions,
} from './auth0-context';
export {
  AuthorizationParams,
  PopupLoginOptions,
  PopupConfigOptions,
  GetTokenWithPopupOptions,
  LogoutUrlOptions,
  CacheLocation,
  GetTokenSilentlyOptions,
  IdToken,
  User,
  ICache,
  InMemoryCache,
  LocalStorageCache,
  Cacheable,
  TimeoutError,
  MfaRequiredError,
  PopupCancelledError,
  PopupTimeoutError,
  PopupOpenError,
  AuthenticationError,
  MissingRefreshTokenError,
  MissingScopesError,
  InvalidConfigurationError,
  GenericError,
  UseDpopNonceError,
  NetworkError,
  RedirectConnectAccountOptions,
  ConnectAccountRedirectResult,
  ResponseType,
  ConnectError,
  CustomTokenExchangeOptions,
  TokenEndpointResponse,
  ActClaim,
  ClientConfiguration,
  RefreshTokenMode,
  // MFA Errors
  MfaError,
  MfaListAuthenticatorsError,
  MfaEnrollmentError,
  MfaChallengeError,
  MfaVerifyError,
  MfaEnrollmentFactorsError,
  // Passkey Errors
  PasskeyError,
  PasskeyRegisterError,
  PasskeyChallengeError,
  PasskeyGetTokenError,
  PasskeyVerificationRequiredError,
  // MyAccount Errors
  MyAccountApiError,
  // Anonymous Session Errors
  AnonymousSessionError,
} from '@auth0/auth0-spa-js';
export type {
  RevokeRefreshTokenOptions,
  FetcherConfig,
  InteractiveErrorHandler,
  IsFederatedDomainOptions,
  // MFA Types
  MfaApiClient,
  Authenticator,
  MfaFactorType,
  EnrollParams,
  EnrollOtpParams,
  EnrollSmsParams,
  EnrollVoiceParams,
  EnrollEmailParams,
  EnrollPushParams,
  EnrollmentResponse,
  ChallengeAuthenticatorParams,
  ChallengeResponse,
  VerifyParams,
  EnrollmentFactor,
  // Passkey Types
  PasskeyApiClient,
  PasskeySignupOptions,
  PasskeyLoginOptions,
  PasskeySignupChallengeOptions,
  PasskeyLoginChallengeOptions,
  PasskeySignupChallenge,
  PasskeyLoginChallenge,
  PasskeyGetTokenOptions,
  // MyAccount Types
  MyAccountApiClient,
  AuthenticationMethod,
  AuthenticationMethodType,
  Factor,
  UpdateAuthenticationMethodRequest,
  EnrollmentChallengeOptions,
  EnrollmentChallengeResponse,
  EnrollmentVerifyOptions,
  PasswordAuthenticationMethod,
  PasswordEnrollmentChallengeOptions,
  PasswordEnrollmentChallengeResponse,
  PasswordPolicy,
  PasswordEnrollmentVerifyOptions,
  UserProfile,
  ProfileFieldPolicy,
  GetUserProfileOptions,
  UpdateUserProfileRequest,
  // Anonymous Session Types
  AnonymousSessionApiClient,
  AnonymousGetTokenSilentlyOptions,
  AnonymousSession,
  AnonymousSessionClaims,
  AnonymousSessionErrorCode,
  CreateAnonymousSessionOptions,
} from '@auth0/auth0-spa-js';
export { OAuthError } from './errors';
