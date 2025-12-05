// import { PublicClientApplication, InteractionRequiredAuthError } from '@azure/msal-browser';

// export interface IAuthSettings {
//   appClientId: string;
//   tenantId: string;
//   currentUserLogin?: string;
//   redirectUri?: string;  
// }

// export async function acquireToken(settings: IAuthSettings): Promise<string | undefined> {
//   if (!settings?.appClientId || !settings?.tenantId) {
//     return undefined;
//   }

//   console.log('using this as a redirect URI: ', settings.redirectUri || window.location.origin);

//   const msalInstance = new PublicClientApplication({
//     auth: {
//       clientId: settings.appClientId,
//       authority: `https://login.microsoftonline.com/${settings.tenantId}`,
//       redirectUri: settings.redirectUri || window.location.origin  
//     },
//     cache: {
//       cacheLocation: "localStorage"
//     }
//   });

//   await msalInstance.initialize();
//   const scopes = ['https://api.powerplatform.com/.default'];

//   try {
//     const accounts = await msalInstance.getAllAccounts();
//     let userAccount = null;

//     if (!accounts || accounts.length === 0) {
//       console.log("No users are signed in");
//     } else if (accounts.length > 1 && settings.currentUserLogin) {
//       userAccount = accounts.find(account => 
//         account.username.toLowerCase() === settings.currentUserLogin?.toLowerCase()
//       ) || null;
//     } else {
//       userAccount = accounts[0];
//     }

//     if (userAccount) {
//       const accessTokenRequest = {
//         scopes: scopes,
//         account: userAccount
//       };

//       try {
//         const response = await msalInstance.acquireTokenSilent(accessTokenRequest);
//         console.log('Token acquired via acquireTokenSilent');
//         return response.accessToken; 
//       } catch (errorInternal) {
//         console.log('acquireTokenSilent failed:', errorInternal);
//         // Fall through to try SSO
//       }
//     }

//     // Only reach here if no account or acquireTokenSilent failed
//     const ssoRequest = {
//       scopes: scopes,
//       loginHint: settings.currentUserLogin
//     };

//     try {
//       const response = await msalInstance.ssoSilent(ssoRequest);
//       console.log('Token acquired via ssoSilent');
//       return response.accessToken;
//     } catch (silentError) {
//       console.log('ssoSilent failed:', silentError);
//       if (silentError instanceof InteractionRequiredAuthError) {
//         try {
//           const response = await msalInstance.loginPopup(ssoRequest); 
//           console.log('Token acquired via loginPopup');
//           return response.accessToken;
//         } catch (popupError) {
//           console.log('loginPopup failed:', popupError);
//           return undefined;
//         }
//       }
//       return undefined;
//     }
//   } catch (e) {
//     console.error('Token acquisition error', e);
//     return undefined;
//   }
// }
// acquireToken.ts
import {
  PublicClientApplication,
  InteractionRequiredAuthError,
  type AccountInfo,
  type AuthenticationResult,
  type AuthError
} from "@azure/msal-browser";

export interface IAuthSettings {
  appClientId: string;
  tenantId: string;
  currentUserLogin?: string;

  redirectUri?: string;
}

/** Create a configured MSAL instance (explicit return type). */
const buildMsal = ({ appClientId, tenantId, redirectUri }: IAuthSettings): PublicClientApplication =>
  new PublicClientApplication({
    auth: {
      clientId: appClientId,
      authority: `https://login.microsoftonline.com/${tenantId}`,
      redirectUri: redirectUri || window.location.origin
    },
    cache: {
      // sessionStorage is safer within SPO pages; cookie flag helps with iframe quirks
      cacheLocation: "sessionStorage",
      storeAuthStateInCookie: true
    },
    system: {
      // give hidden-iframe flows a little more time
      iframeHashTimeout: 15000
    }
  });

/** Narrow error to known MSAL/JS shapes without using `any`. */
type MaybeMsalError = Partial<Pick<AuthError, "errorCode">> &
  Partial<Pick<Error, "name" | "message">>;

/** Decide if an error requires interactive auth (no `any`, explicit return type). */
const needsInteractive = (e: unknown): boolean => {
  const err = e as MaybeMsalError;
  const code = String(err?.errorCode ?? err?.name ?? err?.message ?? "").toLowerCase();

  return (
    e instanceof InteractionRequiredAuthError ||
    code.includes("interaction_required") ||
    code.includes("login_required") ||
    code.includes("consent_required") ||
    code.includes("monitor_window_timeout") ||
    code.includes("token_renewal_error")
  );
};


export async function acquireToken(settings: IAuthSettings): Promise<string | undefined> {
  if (!settings?.appClientId || !settings?.tenantId) return undefined;

  const msal = buildMsal(settings);
  await msal.initialize();

  // Resource & OIDC scopes
  const resourceScopes: string[] = ["https://api.powerplatform.com/.default"];
  const oidcScopes: string[] = ["openid", "profile", "offline_access"];

  // Pick an account (prefer loginHint)
  const accounts: AccountInfo[] = msal.getAllAccounts();
  const account: AccountInfo | undefined =
    (settings.currentUserLogin &&
      accounts.find(a => a.username?.toLowerCase() === settings.currentUserLogin!.toLowerCase())) ||
    accounts[0];

  // 1) Try silent with an existing account
  if (account) {
    try {
      const res: AuthenticationResult = await msal.acquireTokenSilent({
        account,
        scopes: resourceScopes
      });
      return res.accessToken;
    } catch (e) {
      // If it fails for non-interactive reasons, bail early
      if (!needsInteractive(e)) return undefined;
      // else fall through to interactive-capable paths
    }
  }

  // 2) Try SSO silent (hidden iframe) using loginHint
  try {
    const res: AuthenticationResult = await msal.ssoSilent({
      loginHint: settings.currentUserLogin,
      scopes: resourceScopes
    });
    return res.accessToken;
  } catch (e) {
    // 3) Popup fallback for interactive / timeout conditions
    if (needsInteractive(e)) {
      // Establish a session with OIDC scopes first …
      const login: AuthenticationResult = await msal.loginPopup({
        loginHint: settings.currentUserLogin,
        scopes: oidcScopes
      });
      // … then request the resource token silently
      const res: AuthenticationResult = await msal.acquireTokenSilent({
        account: login.account!,
        scopes: resourceScopes
      });
      return res.accessToken;
    }

    // Non-interactive failure – give up
    return undefined;
  }
}
