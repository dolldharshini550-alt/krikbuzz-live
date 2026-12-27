import { GoogleLogin } from '@react-oauth/google';

export default function GoogleAuthButton({ onSuccess, onError }) {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const isConfigured =
    Boolean(clientId) && !clientId.includes('your_google_oauth_client_id');

  if (!isConfigured) {
    return (
      <div className="rounded-xl border border-[#2452C7]/40 bg-[#111C3A] px-4 py-2.5 text-center text-xs font-medium text-white/85">
        Google Sign-In disabled until <code className="font-semibold text-[#60A5FA]">VITE_GOOGLE_CLIENT_ID</code> is set.
      </div>
    );
  }

  return (
    <div className="flex w-full justify-center">
      <div className="inline-flex w-full max-w-[360px] items-center justify-center overflow-hidden rounded-full border border-[#60A5FA]/70 bg-white p-0.5 shadow-teal transition-all duration-300 hover:-translate-y-0.5">
        <GoogleLogin
          onSuccess={(credentialResponse) => {
            if (credentialResponse?.credential) {
              onSuccess?.(credentialResponse.credential);
            } else {
              onError?.('Google did not return a valid credential.');
            }
          }}
          onError={() => onError?.('Google sign-in was cancelled or failed.')}
          text="continue_with"
          logo_alignment="left"
          theme="outline"
          shape="pill"
          size="large"
          width="350"
        />
      </div>
    </div>
  );
}
