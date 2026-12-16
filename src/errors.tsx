/**
 * An OAuth2 error will come from the authorization server and will have at least an `error` property which will
 * be the error code. And possibly an `error_description` property
 *
 * See: https://openid.net/specs/openid-connect-core-1_0.html#rfc.section.3.1.2.6
 *
 * @category Errors
 */
export class OAuthError extends Error {
  /**
   * @param error - The OAuth2 error code.
   * @param error_description - A description of the error. When it is set it is also used as the error message, otherwise the error code is.
   */
  constructor(public error: string, public error_description?: string) {
    super(error_description ?? error);

    // https://github.com/Microsoft/TypeScript-wiki/blob/master/Breaking-Changes.md#extending-built-ins-like-error-array-and-map-may-no-longer-work
    Object.setPrototypeOf(this, OAuthError.prototype);
  }
}
