import { GoogleOAuthProvider } from '@react-oauth/google';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import PhoneIntroOverlay from './components/PhoneIntroOverlay';
import AppRoutes from './routes/AppRoutes';

export default function App() {
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || 'unconfigured-client-id';

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <ThemeProvider>
        <AuthProvider>
          <PhoneIntroOverlay />
          <AppRoutes />
        </AuthProvider>
      </ThemeProvider>
    </GoogleOAuthProvider>
  );
}
