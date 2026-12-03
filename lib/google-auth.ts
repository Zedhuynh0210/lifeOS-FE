type GoogleCredentialCallback = (credential: string) => void;

interface GoogleGsiWindow extends Window {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  google?: any;
  __googleGsiInitialized?: boolean;
  __googleGsiCallback?: GoogleCredentialCallback | null;
}

export function setGoogleAuthCallback(callback: GoogleCredentialCallback) {
  if (typeof window === "undefined") return;
  (window as GoogleGsiWindow).__googleGsiCallback = callback;
}

export function renderGoogleSignInButton(
  elementId: string,
  onCredential: GoogleCredentialCallback
): boolean {
  if (typeof window === "undefined") return false;

  const win = window as GoogleGsiWindow;
  win.__googleGsiCallback = onCredential;

  const google = win.google;
  if (!google?.accounts?.id) return false;

  // Ensure google.accounts.id.initialize() is only called once per tab (even across StrictMode, route switches, and HMR)
  if (!win.__googleGsiInitialized) {
    google.accounts.id.initialize({
      client_id:
        process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ||
        "538548710835-br9sot2tot9bditoktj1npr1lqe3tpdq.apps.googleusercontent.com",
      callback: (response: { credential?: string }) => {
        if (response?.credential && win.__googleGsiCallback) {
          win.__googleGsiCallback(response.credential);
        }
      },
    });
    win.__googleGsiInitialized = true;
  }

  const element = document.getElementById(elementId);
  if (!element) return false;

  element.innerHTML = "";
  google.accounts.id.renderButton(element, {
    type: "standard",
    theme: "outline",
    size: "large",
    width: 320,
  });

  return true;
}
