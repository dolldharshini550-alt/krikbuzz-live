import { useEffect, useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';

const isInAppBrowser = () => {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /WhatsApp|Instagram|FBAN|FBAV|FB_IAB|Messenger|Line\/|Snapchat|BytedanceWebview|TikTok|; wv\)/i.test(
    ua
  );
};

export default function GoogleAuthButton({ onSuccess, onError, isLoading = false }) {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const isConfigured =
    Boolean(clientId) && !clientId.includes('your_google_oauth_client_id');
  const [inApp] = useState(() => isInAppBrowser());
  const [buttonWidth, setButtonWidth] = useState(() =>
    typeof window !== 'undefined' ? Math.min(340, Math.max(230, window.innerWidth - 72)) : 320
  );

  useEffect(() => {
    const onResize = () => {
      setButtonWidth(Math.min(340, Math.max(230, window.innerWidth - 72)));
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  if (!isConfigured) {
    return (
      <div className="rounded-xl border border-[#22D3EE]/40 bg-[#0A1445] px-4 py-2.5 text-center text-xs font-medium text-white/90">
        Google Sign-In disabled until{' '}
        <code className="font-semibold text-[#22D3EE]">VITE_GOOGLE_CLIENT_ID</code> is set.
      </div>
    );
  }

  if (inApp) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-[#22D3EE]/50 bg-[#0A1445]/95 px-3.5 py-2.5 text-center text-xs font-medium text-white"
      >
        Google Sign-In is blocked inside in-app browsers (WhatsApp / Instagram). Please tap the menu
        and choose <strong className="text-[#22D3EE]">Open in Chrome</strong> or Safari, or sign in
        with Email &amp; Password.
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col items-center gap-1.5">
      <div
        className={`inline-flex w-full max-w-[350px] items-center justify-center overflow-hidden rounded-full border border-[#22D3EE]/70 bg-white p-0.5 shadow-teal transition-all duration-300 hover:-translate-y-0.5 ${
          isLoading ? 'pointer-events-none opacity-65' : ''
        }`}
      >
        <GoogleLogin
          onSuccess={(credentialResponse) => {
            if (credentialResponse?.credential) {
              onSuccess?.(credentialResponse.credential);
            } else {
              onError?.('Google did not return a valid credential. Please try again.');
            }
          }}
          onError={() =>
            onError?.(
              'Google sign-in could not complete. If you are on a phone, please open this page in Chrome or Safari and ensure popups are allowed.'
            )
          }
          useOneTap={false}
          auto_select={false}
          ux_mode="popup"
          text="continue_with"
          logo_alignment="left"
          theme="outline"
          shape="pill"
          size="large"
          width={String(buttonWidth)}
        />
      </div>
      {isLoading && (
        <p className="text-center text-[11px] font-semibold text-[#22D3EE]">
          Signing in with Google...
        </p>
      )}
    </div>
  );
}
