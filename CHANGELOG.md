# Change Log

## [v2.32.0](https://github.com/auth0/auth0-react/tree/v2.32.0) (2026-12-18)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.31.0...v2.32.0)

**Added**
- feat(myaccount): add password management support [\#1351](https://github.com/auth0/auth0-react/pull/1351) ([siddhikotak](https://github.com/siddhikotak))

**Changed**
- docs: improve JSDoc for hooks, HOCs, Auth0Provider and error types [\#1332](https://github.com/auth0/auth0-react/pull/1332) ([cschetan77](https://github.com/cschetan77))

**Note:** an empty, missing or malformed `domain` now throws when the client is created, instead of failing on the first request.

## [v2.31.0](https://github.com/auth0/auth0-react/tree/v2.31.0) (2026-12-01)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.30.0...v2.31.0)

**Added**
- feat: export NetworkError from auth0-spa-js [\#1339](https://github.com/auth0/auth0-react/pull/1339) ([yogeshchoudhary147](https://github.com/yogeshchoudhary147))

**Note:** this release includes auth0-spa-js 2.31.0, so token request timeouts now throw `TimeoutError` with the message `Timeout`. `NetworkError` and `TimeoutError` both extend `GenericError`, so catch-all `instanceof GenericError` checks now match them.

## [v2.30.0](https://github.com/auth0/auth0-react/tree/v2.30.0) (2026-10-30)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.29.0...v2.30.0)

**Added**
- feat(myaccount): add getUserProfile and updateUserProfile methods [\#1315](https://github.com/auth0/auth0-react/pull/1315) ([siddhikotak](https://github.com/siddhikotak))

## [v2.29.0](https://github.com/auth0/auth0-react/tree/v2.29.0) (2026-10-27)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.28.2...v2.29.0)

**Added**
- feat(passkey): update documentation for passkeys with granular APIs [\#1306](https://github.com/auth0/auth0-react/pull/1306) ([siddhikotak](https://github.com/siddhikotak))
- fix(passkey): expose granular passkey methods on useAuth0().passkey [\#1303](https://github.com/auth0/auth0-react/pull/1303) ([RaphaelFakhri](https://github.com/RaphaelFakhri))
- feat: add passkey identifier verification with step-up pattern [\#1299](https://github.com/auth0/auth0-react/pull/1299) ([siddhikotak](https://github.com/siddhikotak))

## [v2.28.2](https://github.com/auth0/auth0-react/tree/v2.28.2) (2026-10-02)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.28.1...v2.28.2)

**Fixed**
- fix(anonymous): bump auth0-spa-js to v2.28.2 to properly handle session expiry errors [\#1271](https://github.com/auth0/auth0-react/pull/1271) ([yogeshchoudhary147](https://github.com/yogeshchoudhary147))

## [v2.28.1](https://github.com/auth0/auth0-react/tree/v2.28.1) (2026-10-02)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.28.0...v2.28.1)

**Fixed**
- fix(anonymous): surface session expiry instead of silently rotating [\#1269](https://github.com/auth0/auth0-react/pull/1269) ([yogeshchoudhary147](https://github.com/yogeshchoudhary147))

## [v2.28.0](https://github.com/auth0/auth0-react/tree/v2.28.0) (2026-10-01)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.27.0...v2.28.0)

**Added**
- feat(anonymous): add Session Transfer Ticket support [\#1266](https://github.com/auth0/auth0-react/pull/1266) ([yogeshchoudhary147](https://github.com/yogeshchoudhary147))

## [v2.27.0](https://github.com/auth0/auth0-react/tree/v2.27.0) (2026-09-18)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.26.0...v2.27.0)

**Added**
- feat(anonymous): expose anonymous session client via useAuth0 [\#1243](https://github.com/auth0/auth0-react/pull/1243) ([yogeshchoudhary147](https://github.com/yogeshchoudhary147))

## [v2.26.0](https://github.com/auth0/auth0-react/tree/v2.26.0) (2026-09-17)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.25.0...v2.26.0)

**Added**
- feat: add Enterprise Connect support [\#1227](https://github.com/auth0/auth0-react/pull/1227) ([gyaneshgouraw](https://github.com/gyaneshgouraw))

## [v2.25.0](https://github.com/auth0/auth0-react/tree/v2.25.0) (2026-09-14)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.24.1...v2.25.0)

**⚠️ BREAKING CHANGES**
- fix: `getAccessTokenSilently()` now returns `Promise<string | undefined>` (was `Promise<string>`) and the verbose overload (`detailedResponse: true`) returns `Promise<GetTokenSilentlyVerboseResponse | undefined>` (was `Promise<GetTokenSilentlyVerboseResponse>`). Guard return values before use. Aligns with the corrected types in `@auth0/auth0-spa-js` v2.25.0. [\#1238](https://github.com/auth0/auth0-react/pull/1238) ([yogeshchoudhary147](https://github.com/yogeshchoudhary147))

## [v2.24.1](https://github.com/auth0/auth0-react/tree/v2.24.1) (2026-08-18)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.24.0...v2.24.1)

**Fixed**
- fix: update import style in useAuth0Suspense for compatibility with React older version [\#1206](https://github.com/auth0/auth0-react/pull/1206) ([gyaneshgouraw-okta](https://github.com/gyaneshgouraw-okta))

## [v2.24.0](https://github.com/auth0/auth0-react/tree/v2.24.0) (2026-08-12)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.23.0...v2.24.0)

**Added**
- feat: add useAuth0Suspense hook for handling auth loading state with React 19+ [\#1184](https://github.com/auth0/auth0-react/pull/1184) ([gyaneshgouraw-okta](https://github.com/gyaneshgouraw-okta))

## [v2.23.0](https://github.com/auth0/auth0-react/tree/v2.23.0) (2026-08-05)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.22.1...v2.23.0)

**Added**
- feat: add 'use client' directive to bundles for RSC support [\#1179](https://github.com/auth0/auth0-react/pull/1179) ([gyaneshgouraw-okta](https://github.com/gyaneshgouraw-okta))

**Fixed**
- fix: prevent open redirect via protocol-relative returnTo [\#1185](https://github.com/auth0/auth0-react/pull/1185) ([yogeshchoudhary147](https://github.com/yogeshchoudhary147))

## [v2.22.1](https://github.com/auth0/auth0-react/tree/v2.22.1) (2026-07-29)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.22.0...v2.22.1)

**Changed**
- chore(deps): bump @auth0/auth0-spa-js minimum version to ^2.24.1 [\#1182](https://github.com/auth0/auth0-react/pull/1182) ([yogeshchoudhary147](https://github.com/yogeshchoudhary147))

## [v2.22.0](https://github.com/auth0/auth0-react/tree/v2.22.0) (2026-07-17)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.21.0...v2.22.0)

**Added**
- feat: add support for Online Access (Online Refresh Tokens) [\#1133](https://github.com/auth0/auth0-react/pull/1133) ([NandanPrabhu](https://github.com/NandanPrabhu))

## [v2.21.0](https://github.com/auth0/auth0-react/tree/v2.21.0) (2026-07-10)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.20.0...v2.21.0)

**Added**
- feat: expose revokeRefreshToken [\#1147](https://github.com/auth0/auth0-react/pull/1147) ([yogeshchoudhary147](https://github.com/yogeshchoudhary147))

## [v2.20.0](https://github.com/auth0/auth0-react/tree/v2.20.0) (2026-07-02)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.19.0...v2.20.0)

**Added**
- feat: enforce IPSIE session_expiry ceiling on local session lifetime [\#1126](https://github.com/auth0/auth0-react/pull/1126) ([yogeshchoudhary147](https://github.com/yogeshchoudhary147))

## [v2.19.0](https://github.com/auth0/auth0-react/tree/v2.19.0) (2026-06-18)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.18.0...v2.19.0)

**Added**
- feat: add MyAccount API client support [\#1121](https://github.com/auth0/auth0-react/pull/1121) ([yogeshchoudhary147](https://github.com/yogeshchoudhary147))

## [v2.18.0](https://github.com/auth0/auth0-react/tree/v2.18.0) (2026-06-10)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.17.0...v2.18.0)

**Added**
- feat: add passkey API support for signup and login methods [\#1114](https://github.com/auth0/auth0-react/pull/1114) ([amitsingh05667](https://github.com/amitsingh05667))

## [v2.17.0](https://github.com/auth0/auth0-react/tree/v2.17.0) (2026-05-22)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.16.2...v2.17.0)

**Added**
- feat: CTE delegation and impersonation support [\#1109](https://github.com/auth0/auth0-react/pull/1109) ([yogeshchoudhary147](https://github.com/yogeshchoudhary147))

## [v2.16.2](https://github.com/auth0/auth0-react/tree/v2.16.2) (2026-04-17)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.16.1...v2.16.2)

**Changed**
- chore(deps): bump @auth0/auth0-spa-js from 2.18.0 to 2.19.2 [\#1093](https://github.com/auth0/auth0-react/pull/1093) ([yogeshchoudhary147](https://github.com/yogeshchoudhary147))

## [v2.16.1](https://github.com/auth0/auth0-react/tree/v2.16.1) (2026-03-31)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.16.0...v2.16.1)

**Changed**
- chore(deps): bump @auth0/auth0-spa-js from 2.18.2 to 2.18.3 [\#1068](https://github.com/auth0/auth0-react/pull/1068) ([dependabot[bot]](https://github.com/apps/dependabot))
- chore(deps): bump @auth0/auth0-spa-js from 2.18.0 to 2.18.2 [\#1065](https://github.com/auth0/auth0-react/pull/1065) ([dependabot[bot]](https://github.com/apps/dependabot))

## [v2.16.0](https://github.com/auth0/auth0-react/tree/v2.16.0) (2026-03-25)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.15.1...v2.16.0)

**Added**
- feat: add client prop to Auth0Provider [\#1041](https://github.com/auth0/auth0-react/pull/1041) ([yogeshchoudhary147](https://github.com/yogeshchoudhary147))
- Native to Web SSO support (via [auth0-spa-js v2.18.0](https://github.com/auth0/auth0-spa-js/releases/tag/v2.18.0))

**Changed**
- chore(deps): bump @auth0/auth0-spa-js from 2.17.1 to 2.18.0 [\#1059](https://github.com/auth0/auth0-react/pull/1059) ([yogeshchoudhary147](https://github.com/yogeshchoudhary147))

## [v2.15.1](https://github.com/auth0/auth0-react/tree/v2.15.1) (2026-03-13)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.15.0...v2.15.1)

**Changed**
- chore(deps): update @auth0/auth0-spa-js to version 2.17.1 [\#1045](https://github.com/auth0/auth0-react/pull/1045) ([gyaneshgouraw-okta](https://github.com/gyaneshgouraw-okta))

## [v2.15.0](https://github.com/auth0/auth0-react/tree/v2.15.0) (2026-02-17)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.14.0...v2.15.0)

**Added**
- feat: add Step-Up Authentication section and related examples to documentation [\#1023](https://github.com/auth0/auth0-react/pull/1023) ([gyaneshgouraw-okta](https://github.com/gyaneshgouraw-okta))

## [v2.14.0](https://github.com/auth0/auth0-react/tree/v2.14.0) (2026-02-13)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.13.0...v2.14.0)

**Added**
- feat: add Multi-Factor Authentication (MFA) support  [\#1014](https://github.com/auth0/auth0-react/pull/1014) ([gyaneshgouraw-okta](https://github.com/gyaneshgouraw-okta))

**Changed**
- chore: bump @auth0/auth0-spa-js to v2.15.0 [\#1017](https://github.com/auth0/auth0-react/pull/1017) ([yogeshchoudhary147](https://github.com/yogeshchoudhary147))

## [v2.13.0](https://github.com/auth0/auth0-react/tree/v2.13.0) (2026-02-05)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.12.0...v2.13.0)

**Added**
- feat: add loginWithCustomTokenExchange and deprecate exchangeToken [\#1010](https://github.com/auth0/auth0-react/pull/1010) ([yogeshchoudhary147](https://github.com/yogeshchoudhary147))

## [v2.12.0](https://github.com/auth0/auth0-react/tree/v2.12.0) (2026-01-28)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.11.0...v2.12.0)

**Added**
- feat: add getConfiguration method to Auth0Client and updated documentation [\#991](https://github.com/auth0/auth0-react/pull/991) ([gyaneshgouraw-okta](https://github.com/gyaneshgouraw-okta))
- Security: Example app update Next.js dependency for CVE-2025-55184 and CVE-2025-55183 [\#951](https://github.com/auth0/auth0-react/pull/951) ([tusharpandey13](https://github.com/tusharpandey13))

## [v2.11.0](https://github.com/auth0/auth0-react/tree/v2.11.0) (2025-12-11)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.10.0...v2.11.0)

**Added**
- chore: upgrade @auth0/auth0-spa-js to v2.11.0 [\#948](https://github.com/auth0/auth0-react/pull/948) ([yogeshchoudhary147](https://github.com/yogeshchoudhary147))

## [v2.10.0](https://github.com/auth0/auth0-react/tree/v2.10.0) (2025-12-05)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.9.0...v2.10.0)

**Added**
- feat: add custom token exchange support [\#928](https://github.com/auth0/auth0-react/pull/928) ([gyaneshgouraw-okta](https://github.com/gyaneshgouraw-okta))

## [v2.9.0](https://github.com/auth0/auth0-react/tree/v2.9.0) (2025-11-18)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.8.0...v2.9.0)

**Added**
- Refactor connectAccountWithRedirect to Use Top-Level Scopes and Upgrade Auth0 SPA JS to v2.9.0 [\#933](https://github.com/auth0/auth0-react/pull/933) ([gyaneshgouraw-okta](https://github.com/gyaneshgouraw-okta))
- docs: Add Ask DeepWiki badge to README [\#922](https://github.com/auth0/auth0-react/pull/922) ([arpit-jn](https://github.com/arpit-jn))

## [v2.8.0](https://github.com/auth0/auth0-react/tree/v2.8.0) (2025-10-17)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.7.0...v2.8.0)

**Added**
- Bump auth0-spa-js for connected account updates [\#923](https://github.com/auth0/auth0-react/pull/923) ([adamjmcgrath](https://github.com/adamjmcgrath))

## [v2.7.0](https://github.com/auth0/auth0-react/tree/v2.7.0) (2025-10-15)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.6.0...v2.7.0)

**Added**
- Add support for connected accounts [\#912](https://github.com/auth0/auth0-react/pull/912) ([adamjmcgrath](https://github.com/adamjmcgrath))

## [v2.6.0](https://github.com/auth0/auth0-react/tree/v2.6.0) (2025-10-06)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.5.0...v2.6.0)

**Added**
- Implement MRRT [\#906](https://github.com/auth0/auth0-react/pull/906) ([aridibag](https://github.com/aridibag))

## [v2.5.0](https://github.com/auth0/auth0-react/tree/v2.5.0) (2025-09-17)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.4.0...v2.5.0)

**Added**
- Add support for DPoP [\#869](https://github.com/auth0/auth0-react/pull/869) ([martinml](https://github.com/martinml))

## [v2.4.0](https://github.com/auth0/auth0-react/tree/v2.4.0) (2025-07-22)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.3.0...v2.4.0)

**Added**
- Bump @auth0/auth0-spa-js from 2.2.0 to 2.3.0 [\#858](https://github.com/auth0/auth0-react/pull/858) ([dependabot[bot]](https://github.com/apps/dependabot))

**Fixed**
- Enhance type safety in Auth0Provider and reducer by introducing generic user type [\#842](https://github.com/auth0/auth0-react/pull/842) ([gyaneshgouraw-okta](https://github.com/gyaneshgouraw-okta))

## [v2.3.0](https://github.com/auth0/auth0-react/tree/v2.3.0) (2025-01-21)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.2.4...v2.3.0)

**Added**
- Release v2.3.0 [\#825](https://github.com/auth0/auth0-react/pull/825) ([tusharpandey13](https://github.com/tusharpandey13))
- Feature/react19 [\#824](https://github.com/auth0/auth0-react/pull/824) ([tusharpandey13](https://github.com/tusharpandey13))
- Add  ReversingLabs Workflow (Don't Merge) [\#782](https://github.com/auth0/auth0-react/pull/782) ([developerkunal](https://github.com/developerkunal))

**Changed**
- ci: changed pull_request_target to pull_request and removed the authorize step [\#796](https://github.com/auth0/auth0-react/pull/796) ([desusai7](https://github.com/desusai7))
- Bump @testing-library/react from 14.1.2 to 14.3.1 [\#757](https://github.com/auth0/auth0-react/pull/757) ([dependabot[bot]](https://github.com/apps/dependabot))
- Bump ts-jest from 29.1.1 to 29.1.5 [\#766](https://github.com/auth0/auth0-react/pull/766) ([dependabot[bot]](https://github.com/apps/dependabot))
- Bump cypress from 13.6.1 to 13.12.0 [\#770](https://github.com/auth0/auth0-react/pull/770) ([dependabot[bot]](https://github.com/apps/dependabot))
- Bump @types/jest from 29.5.11 to 29.5.12 [\#750](https://github.com/auth0/auth0-react/pull/750) ([dependabot[bot]](https://github.com/apps/dependabot))
- Bump @types/react from 18.2.45 to 18.2.64 [\#747](https://github.com/auth0/auth0-react/pull/747) ([dependabot[bot]](https://github.com/apps/dependabot))
- Bump browserstack-cypress-cli from 1.28.0 to 1.28.1 [\#715](https://github.com/auth0/auth0-react/pull/715) ([dependabot[bot]](https://github.com/apps/dependabot))

**Fixed**
- fix npm release workflow [\#826](https://github.com/auth0/auth0-react/pull/826) ([tusharpandey13](https://github.com/tusharpandey13))
- Update codeowner file with new GitHub team name [\#790](https://github.com/auth0/auth0-react/pull/790) ([stevenwong-okta](https://github.com/stevenwong-okta))
- Workaround for failing "integration test (CRA)" [\#769](https://github.com/auth0/auth0-react/pull/769) ([nandan-bhat](https://github.com/nandan-bhat))

**Removed**
- Revert "Release v2.3.0" [\#827](https://github.com/auth0/auth0-react/pull/827) ([tusharpandey13](https://github.com/tusharpandey13))

**Security**
- Bump pretty-quick from 3.1.3 to 3.3.1 [\#736](https://github.com/auth0/auth0-react/pull/736) ([dependabot[bot]](https://github.com/apps/dependabot))
- Bump next from 13.5.6 to 14.1.1 in /examples/nextjs-app [\#761](https://github.com/auth0/auth0-react/pull/761) ([dependabot[bot]](https://github.com/apps/dependabot))
- Bump jose from 4.11.0 to 4.15.5 in /examples/users-api [\#749](https://github.com/auth0/auth0-react/pull/749) ([dependabot[bot]](https://github.com/apps/dependabot))
- Bump express from 4.18.2 to 4.19.2 in /examples/users-api [\#754](https://github.com/auth0/auth0-react/pull/754) ([dependabot[bot]](https://github.com/apps/dependabot))
- Bump follow-redirects from 1.15.3 to 1.15.6 [\#752](https://github.com/auth0/auth0-react/pull/752) ([dependabot[bot]](https://github.com/apps/dependabot))
- Bump ws from 7.5.9 to 7.5.10 [\#768](https://github.com/auth0/auth0-react/pull/768) ([dependabot[bot]](https://github.com/apps/dependabot))
- Bump braces from 3.0.2 to 3.0.3 [\#773](https://github.com/auth0/auth0-react/pull/773) ([dependabot[bot]](https://github.com/apps/dependabot))
- Bump oidc-provider from 8.4.3 to 8.4.5 [\#720](https://github.com/auth0/auth0-react/pull/720) ([dependabot[bot]](https://github.com/apps/dependabot))

## [v2.2.4](https://github.com/auth0/auth0-react/tree/v2.2.4) (2023-12-11)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.2.3...v2.2.4)

**Changed**
- Update Auth0-SPA-JS to latest version [\#690](https://github.com/auth0/auth0-react/pull/690) ([frederikprijck](https://github.com/frederikprijck))

## [v2.2.3](https://github.com/auth0/auth0-react/tree/v2.2.3) (2023-11-02)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.2.2...v2.2.3)

**Fixed**
- Revert "Make OAuthError extend GenericError" [\#646](https://github.com/auth0/auth0-react/pull/646) ([frederikprijck](https://github.com/frederikprijck))

## [v2.2.2](https://github.com/auth0/auth0-react/tree/v2.2.2) (2023-10-31)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.2.1...v2.2.2)

**Fixed**
- Export all errors from SPA-JS [\#637](https://github.com/auth0/auth0-react/pull/637) ([frederikprijck](https://github.com/frederikprijck))

**Changed**
- Make OAuthError extend GenericError [\#638](https://github.com/auth0/auth0-react/pull/638) ([frederikprijck](https://github.com/frederikprijck))

## [v2.2.1](https://github.com/auth0/auth0-react/tree/v2.2.1) (2023-08-22)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.2.0...v2.2.1)

**Fixed**
- bump auth0-spa-js to latest version [\#560](https://github.com/auth0/auth0-react/pull/560) ([frederikprijck](https://github.com/frederikprijck))

## [v2.2.0](https://github.com/auth0/auth0-react/tree/v2.2.0) (2023-07-13)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.1.1...v2.2.0)

**Added**
- Support Organization Name [\#552](https://github.com/auth0/auth0-react/pull/552) ([frederikprijck](https://github.com/frederikprijck))

**Fixed**
- Fix incorrect logout jsdocx example [\#551](https://github.com/auth0/auth0-react/pull/551) ([frederikprijck](https://github.com/frederikprijck))
- Fix inconsistent logout function types [\#548](https://github.com/auth0/auth0-react/pull/548) ([frederikprijck](https://github.com/frederikprijck))

## [v2.1.1](https://github.com/auth0/auth0-react/tree/v2.1.1) (2023-06-14)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.1.0...v2.1.1)

**Changed**
- bump SPA-JS to the latest version [\#543](https://github.com/auth0/auth0-react/pull/543) ([frederikprijck](https://github.com/frederikprijck))

## [v2.1.0](https://github.com/auth0/auth0-react/tree/v2.1.0) (2023-05-05)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.0.2...v2.1.0)

**Added**
- Adding onBeforeAuthentication to the withAuthenticationRequired HOC [\#534](https://github.com/auth0/auth0-react/pull/534) ([stephenkelzer](https://github.com/stephenkelzer))

## [v2.0.2](https://github.com/auth0/auth0-react/tree/v2.0.2) (2023-04-26)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.0.1...v2.0.2)

**Fixed**
- Remove useUnknownInCatchVariables to be compliant with TS ^4.4 [\#511](https://github.com/auth0/auth0-react/pull/511) ([cemercier](https://github.com/cemercier))

## [v2.0.1](https://github.com/auth0/auth0-react/tree/v2.0.1) (2023-02-22)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v2.0.0...v2.0.1)

**Fixed**
- Support redirectUri again in a deprecated way [\#507](https://github.com/auth0/auth0-react/pull/507) ([frederikprijck](https://github.com/frederikprijck))

## [v2.0.0](https://github.com/auth0/auth0-react/tree/v2.0.0) (2023-01-19)

Auth0-React v2 includes many significant changes compared to v1:

- Removal of polyfills from bundles
- Introduction of `authorizationParams` and `logoutParams` for properties sent to Auth0
- Removal of `buildAuthorizeUrl` and `buildLogoutUrl`
- Removal of `redirectMethod` on `loginWithRedirect` in favour of `openUrl`
- Removal of `localOnly` from `logout` in favour of `openUrl`
- Renaming of `ignoreCache` to `cacheMode` and introduction of `cache-only`
- Use `application/x-www-form-urlencoded` by default
- Do not fallback to refreshing tokens via iframe by default
- Changes to default scopes and removal of `advancedOptions.defaultScope`
- Removal of `claimCheck` on `withAuthenticationRequired`

As with any major version bump, v2 of Auth0-React contains a set of breaking changes. **Please review [the migration guide](./MIGRATION_GUIDE.md) thoroughly to understand the changes required to migrate your application to v2.**

## [v2.0.0-beta.0](https://github.com/auth0/auth0-react/tree/v2.0.0-beta.0) (2022-12-12)

Auth0-React v2 includes many significant changes compared to v1:

- Removal of polyfills from bundles
- Introduction of `authorizationParams` and `logoutParams` for properties sent to Auth0
- Removal of `buildAuthorizeUrl` and `buildLogoutUrl`
- Removal of `redirectMethod` on `loginWithRedirect` in favour of `openUrl`
- Removal of `localOnly` from `logout` in favour of `openUrl`
- Renaming of `ignoreCache` to `cacheMode` and introduction of `cache-only`
- Use `application/x-www-form-urlencoded` by default
- Do not fallback to refreshing tokens via iframe by default
- Changes to default scopes and removal of `advancedOptions.defaultScope`
- Removal of `claimCheck` on `withAuthenticationRequired`

As with any major version bump, v2 of Auth0-React contains a set of breaking changes. **Please review [the migration guide](./MIGRATION_GUIDE.md) thoroughly to understand the changes required to migrate your application to v2.**

## [v1.12.1](https://github.com/auth0/auth0-react/tree/v1.12.1) (2023-01-12)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v1.12.0...v1.12.1)

**Security**
- Upgrade @auth0/auth0-spa-js to 1.22.6 [\#468](https://github.com/auth0/auth0-react/pull/468) ([ewanharris](https://github.com/ewanharris))

This patch release is identical to `1.12.0` but has been released to ensure tooling no longer detects a vulnerable version of jsonwebtoken being used by `@auth0/auth0-spa-js`.

Even though `1.22.5` of `@auth0/auth0-spa-js` was not vulnerable for the related [CVE](https://unit42.paloaltonetworks.com/jsonwebtoken-vulnerability-cve-2022-23529/) because of the fact that `jsonwebtoken` is a devDependency of `@auth0/auth0-spa-js`, we are cutting a release to ensure build tools no longer report our SDK's that use `@auth0/auth0-spa-js` as vulnerable to the mentioned CVE.

## [v1.12.0](https://github.com/auth0/auth0-react/tree/v1.12.0) (2022-10-12)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v1.11.0...v1.12.0)

**Added**
- [SDK-3666] Support multiple providers [\#416](https://github.com/auth0/auth0-react/pull/416) ([ewanharris](https://github.com/ewanharris))

## [v1.11.0](https://github.com/auth0/auth0-react/tree/v1.11.0) (2022-09-13)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v1.10.2...v1.11.0)

**Added**
- Enrich onRedirectCallback method with User object (#400) [\#401](https://github.com/auth0/auth0-react/pull/401) ([devjmetivier](https://github.com/devjmetivier))

## [v1.10.2](https://github.com/auth0/auth0-react/tree/v1.10.2) (2022-06-22)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v1.10.1...v1.10.2)

**Fixed**
- Correctly extend Error for OAuthError [\#367](https://github.com/auth0/auth0-react/pull/367) ([mjbcopland](https://github.com/mjbcopland))

## [v1.10.1](https://github.com/auth0/auth0-react/tree/v1.10.1) (2022-04-28)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v1.10.0...v1.10.1)

**Fixed**
- Make sure handleRedirectCallback is only called once in StrictMode React 18 [\#355](https://github.com/auth0/auth0-react/pull/355) ([adamjmcgrath](https://github.com/adamjmcgrath))

## [v1.10.0](https://github.com/auth0/auth0-react/tree/v1.10.0) (2022-04-19)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v1.9.0...v1.10.0)

**Added**
- Update React and other deps [\#350](https://github.com/auth0/auth0-react/pull/350) ([adamjmcgrath](https://github.com/adamjmcgrath))

**Fixed**
- appState is an optional argument [\#341](https://github.com/auth0/auth0-react/pull/341) ([adamjmcgrath](https://github.com/adamjmcgrath))

## [v1.9.0](https://github.com/auth0/auth0-react/tree/v1.9.0) (2022-01-14)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v1.8.0...v1.9.0)

**Added**
- Update to auth0-spa-js@1.19.3 [\#319](https://github.com/auth0/auth0-react/pull/319) ([adamjmcgrath](https://github.com/adamjmcgrath))
- Memoize context value in auth0-provider [\#318](https://github.com/auth0/auth0-react/pull/318) ([claycoleman](https://github.com/claycoleman))

**Fixed**
- Avoid potential multiple invocations of loginWithRedirect [\#311](https://github.com/auth0/auth0-react/pull/311) ([kweiberth](https://github.com/kweiberth))
- Add connection property to Auth0ProviderOptions [\#283](https://github.com/auth0/auth0-react/pull/283) ([stevehobbsdev](https://github.com/stevehobbsdev))

## [v1.8.0](https://github.com/auth0/auth0-react/tree/v1.8.0) (2021-09-20)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v1.7.0...v1.8.0)

**Added**
- Bump Auth0-SPA-JS to 1.18.0 [\#279](https://github.com/auth0/auth0-react/pull/279) ([adamjmcgrath](https://github.com/adamjmcgrath))

## [v1.7.0](https://github.com/auth0/auth0-react/tree/v1.7.0) (2021-09-06)
[Full Changelog](https://github.com/auth0/auth0-react/compare/v1.6.0...v1.7.0)

**Added**
- Bump SPA JS to 1.17.1 [\#270](https://github.com/auth0/auth0-react/pull/270) ([adamjmcgrath](https://github.com/adamjmcgrath))

## [v1.6.0](https://github.com/auth0/auth0-react/tree/v1.6.0) (2021-07-14)

**Added**

- [SDK-2603] Expose custom caching options from Auth0 SPA SDK [\#255](https://github.com/auth0/auth0-react/pull/255) ([stevehobbsdev](https://github.com/stevehobbsdev))

## [v1.5.0](https://github.com/auth0/auth0-react/tree/v1.5.0) (2021-05-05)

**Added**

- Expose `handleRedirectCallback` [\#233](https://github.com/auth0/auth0-react/pull/233) ([stevehobbsdev](https://github.com/stevehobbsdev))
- Add TUser type param to useAuth0 hook [\#230](https://github.com/auth0/auth0-react/pull/230) ([Jameskmonger](https://github.com/Jameskmonger))

**Changed**

- Update User type [\#236](https://github.com/auth0/auth0-react/pull/236) ([tkiryu](https://github.com/tkiryu))

**Fixed**

- Check for state along with error param [\#231](https://github.com/auth0/auth0-react/pull/231) ([adamjmcgrath](https://github.com/adamjmcgrath))

## [v1.4.0](https://github.com/auth0/auth0-react/tree/v1.4.0) (2021-03-26)

**Added**

- Update SPA JS, add organizations docs and example [\#211](https://github.com/auth0/auth0-react/pull/211) ([adamjmcgrath](https://github.com/adamjmcgrath))

**Fixed**

- Update auth state on access token fail [\#219](https://github.com/auth0/auth0-react/pull/219) ([adamjmcgrath](https://github.com/adamjmcgrath))
- Updates to user should not update memoized getAccessToken* methods [\#213](https://github.com/auth0/auth0-react/pull/213) ([adamjmcgrath](https://github.com/adamjmcgrath))

## [v1.3.0](https://github.com/auth0/auth0-react/tree/v1.3.0) (2021-02-16)

**Added**

- Added `buildAuthorizeUrl` and `buildLogoutUrl`  [\#190](https://github.com/auth0/auth0-react/pull/190) ([THISS](https://github.com/THISS))

**Changed**

- `isLoading` should default to `true` even when doing SSR [\#193](https://github.com/auth0/auth0-react/pull/193) ([adamjmcgrath](https://github.com/adamjmcgrath))

## [v1.2.0](https://github.com/auth0/auth0-react/tree/v1.2.0) (2020-11-04)

**Added**

- [SDK-2106] Memoize auth methods [\#150](https://github.com/auth0/auth0-react/pull/150) ([adamjmcgrath](https://github.com/adamjmcgrath))
- Add react fast refresh support [\#151](https://github.com/auth0/auth0-react/pull/151) ([Idered](https://github.com/Idered)) 
- [SDK-2105] Skip redirect callback option [\#148](https://github.com/auth0/auth0-react/pull/148) ([adamjmcgrath](https://github.com/adamjmcgrath))
- [SDK-2104] Update peerDeps to account for react 17 [\#147](https://github.com/auth0/auth0-react/pull/147) ([adamjmcgrath](https://github.com/adamjmcgrath))
- [SDK-1938] Update the user/isAuthenticated state after getting a token  [\#146](https://github.com/auth0/auth0-react/pull/146) ([adamjmcgrath](https://github.com/adamjmcgrath))
- Add config argument to getAccessTokenWithPopup [\#141](https://github.com/auth0/auth0-react/pull/141) ([ygist](https://github.com/ygist))
- Export AppState type for custom onRedirectCallback's [\#120](https://github.com/auth0/auth0-react/pull/120) ([adamjmcgrath](https://github.com/adamjmcgrath))

## [v1.1.0](https://github.com/auth0/auth0-react/tree/v1.1.0) (2020-09-17)

**Added**

- [SDK-1927] Check for state param in callback url [\#107](https://github.com/auth0/auth0-react/pull/107) ([adamjmcgrath](https://github.com/adamjmcgrath))
- Support react v16.11 [\#99](https://github.com/auth0/auth0-react/pull/99) ([tiagob](https://github.com/tiagob))

**Fixed**

- [SDK-1836] Update state for local logouts [\#81](https://github.com/auth0/auth0-react/pull/81) ([adamjmcgrath](https://github.com/adamjmcgrath))
- Add config argument to loginWithPopup [\#77](https://github.com/auth0/auth0-react/pull/77) ([Aulos](https://github.com/Aulos))

## [v1.0.0](https://github.com/auth0/auth0-react/tree/v1.0.0) (2020-06-19)

**Breaking Change**

- Allow custom `returnTo` in `withAuthenticationRequired` [\#41](https://github.com/auth0/auth0-react/pull/41) ([adamjmcgrath](https://github.com/adamjmcgrath))

## [v0.4.0](https://github.com/auth0/auth0-react/tree/v0.4.0) (2020-06-05)

**Added**

- [SDK-1697] Add custom user agent to spa js [\#28](https://github.com/auth0/auth0-react/pull/28) ([adamjmcgrath](https://github.com/adamjmcgrath))
- Use `checkSession` to start login [\#27](https://github.com/auth0/auth0-react/pull/27) ([adamjmcgrath](https://github.com/adamjmcgrath))
- [SDK-1690] Add generated API docs [\#25](https://github.com/auth0/auth0-react/pull/25) ([adamjmcgrath](https://github.com/adamjmcgrath))

## [v0.3.1](https://github.com/auth0/auth0-react/tree/v0.3.1) (2020-06-01)

**Fixed**

- getToken methods were being called in the wrong scope [\#24](https://github.com/auth0/auth0-react/pull/24) ([adamjmcgrath](https://github.com/adamjmcgrath))

## [v0.3.0](https://github.com/auth0/auth0-react/tree/v0.3.0) (2020-05-29)

**Added**

- [SDK-1641] Add SSR support [\#17](https://github.com/auth0/auth0-react/pull/17) ([adamjmcgrath](https://github.com/adamjmcgrath))

**Breaking Changes**

- [SDK-1694] Camel case props [\#22](https://github.com/auth0/auth0-react/pull/22) ([adamjmcgrath](https://github.com/adamjmcgrath))
- [SDK-1693] Renames some init props [\#21](https://github.com/auth0/auth0-react/pull/21) ([adamjmcgrath](https://github.com/adamjmcgrath))

## [v0.2.0](https://github.com/auth0/auth0-react/tree/v0.2.0) (2020-05-20)

**Added**

- [SDK-1642] Add missing methods from SPA JS [\#11](https://github.com/auth0/auth0-react/pull/11) ([adamjmcgrath](https://github.com/adamjmcgrath))
- [SDK-1582] Normalize the auth0 error and add error handling to the basic example [\#10](https://github.com/auth0/auth0-react/pull/10) ([adamjmcgrath](https://github.com/adamjmcgrath))

**Changed**

- Rename auth prop to prevent clashes and align with public api [\#14](https://github.com/auth0/auth0-react/pull/14) ([adamjmcgrath](https://github.com/adamjmcgrath))
- Bundle SPA JS with the SDK for easier install [\#13](https://github.com/auth0/auth0-react/pull/13) ([adamjmcgrath](https://github.com/adamjmcgrath))

## [v0.1.0](https://github.com/auth0/auth0-react/tree/v0.1.0) (2020-05-08)

**Added**

- [SDK-1580][SDK-1581] Add withAuth and withLoginRequired [\#7](https://github.com/auth0/auth0-react/pull/7) ([adamjmcgrath](https://github.com/adamjmcgrath))
- [SDK-1583] Setup basic README for Early Access [\#6](https://github.com/auth0/auth0-react/pull/6) ([adamjmcgrath](https://github.com/adamjmcgrath))
- [SDK-1577][SDK-1578] Add login functionality [\#5](https://github.com/auth0/auth0-react/pull/5) ([adamjmcgrath](https://github.com/adamjmcgrath))
- [SDK-1576] Linting [\#4](https://github.com/auth0/auth0-react/pull/4) ([adamjmcgrath](https://github.com/adamjmcgrath))
- [SDK-1572] Added CircleCI config [\#3](https://github.com/auth0/auth0-react/pull/3) ([Widcket](https://github.com/Widcket))
- [SDK-1568] Set up unit tests [\#2](https://github.com/auth0/auth0-react/pull/2) ([adamjmcgrath](https://github.com/adamjmcgrath))
- [SDK-1570][SDK-1571] Setup dev environment and build targets [\#1](https://github.com/auth0/auth0-react/pull/1) ([adamjmcgrath](https://github.com/adamjmcgrath))
