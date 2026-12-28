import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  AlertCircle,
  KeyRound,
  X,
  User,
  Shield,
  UserPlus,
  Trophy,
  ShieldCheck,
  Users,
  Database,
  Globe,
} from 'lucide-react';
import AuthSplitLayout from '../layouts/AuthSplitLayout';
import GoogleAuthButton from './GoogleAuthButton';
import { useAuth } from '../hooks/useAuth';

export default function AuthPanel({ initialMode = 'login' }) {
  const { login, signup, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  const [signupForm, setSignupForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    acceptTerms: true,
  });
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showSignupConfirm, setShowSignupConfirm] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [welcomeMsg, setWelcomeMsg] = useState('');
  const [sixBurst, setSixBurst] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);

  useEffect(() => {
    setMode(initialMode);
    setError('');
  }, [initialMode]);

  const switchMode = (nextMode) => {
    setError('');
    setMode(nextMode);
    const targetPath = nextMode === 'signup' ? '/signup' : '/login';
    if (window.location.pathname !== targetPath) {
      window.history.replaceState(null, '', targetPath);
    }
  };

  const triggerSuccessRedirect = (loggedInUser) => {
    const fallback = loggedInUser?.role === 'ADMIN' ? '/admin' : '/dashboard';
    const target = location.state?.from?.pathname || fallback;
    setSixBurst(true);
    setWelcomeMsg(`Welcome back, ${loggedInUser?.name || 'Fan'}`);
    setTimeout(() => {
      navigate(target, { replace: true });
    }, 950);
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    try {
      setSubmitting(true);
      const user = await login({ email: email.trim(), password, remember });
      triggerSuccessRedirect(user);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignupChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSignupForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    if (error) setError('');
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (signupForm.name.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(signupForm.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (signupForm.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (signupForm.password !== signupForm.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!signupForm.acceptTerms) {
      setError('Please accept the Terms & Conditions to continue.');
      return;
    }

    try {
      setSubmitting(true);
      const user = await signup({
        name: signupForm.name.trim(),
        email: signupForm.email.trim(),
        password: signupForm.password,
        confirmPassword: signupForm.confirmPassword,
      });
      triggerSuccessRedirect(user);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to register. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSuccess = async (idToken) => {
    try {
      setError('');
      setSubmitting(true);
      const user = await loginWithGoogle(idToken);
      triggerSuccessRedirect(user);
    } catch (err) {
      const serverMsg = err.response?.data?.message;
      const networkMsg = !err.response
        ? 'Cannot reach the Krikbuzz Live backend server. Please try again.'
        : null;
      setError(serverMsg || networkMsg || 'Google authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const isLogin = mode === 'login';

  return (
    <AuthSplitLayout variant={mode}>
      {welcomeMsg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#030926]/92 backdrop-blur-md">
          <div className="animate-six-burst text-center">
            {sixBurst && (
              <div className="mx-auto mb-3 inline-flex items-center gap-2 rounded-full border-2 border-[#60A5FA] bg-gradient-to-r from-[#60A5FA] to-[#60A5FA] px-6 py-2 font-display text-3xl font-black italic tracking-wider text-[#030926] shadow-lime">
                SIX! 🏏💥
              </div>
            )}
            <Trophy className="mx-auto h-10 w-10 animate-bounce text-[#60A5FA]" />
            <p className="mt-3 font-display text-2xl font-black text-white sm:text-3xl">{welcomeMsg}</p>
          </div>
        </div>
      )}

      {/* PHONE FORM (<= 767px): No tabs, no security footer, fits 400x645 */}
      <div className="space-y-1.5 md:hidden">
        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-[#60A5FA]/60 bg-[#60A5FA]/15 px-2.5 py-1 text-[10px] font-semibold text-white">
            <AlertCircle className="mt-0.5 h-3 w-3 shrink-0 text-[#60A5FA]" />
            <span>{error}</span>
          </div>
        )}

        {isLogin ? (
          <form onSubmit={handleLoginSubmit} className="space-y-1.5" noValidate>
            <div className="relative flex items-center">
              <Mail className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#60A5FA]" />
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Enter your email"
                className="h-9 w-full rounded-xl border border-[#60A5FA]/40 bg-[#030926]/90 pl-9 pr-3 text-xs text-white placeholder:text-white/55 outline-none focus:border-[#60A5FA]"
              />
            </div>

            <div className="relative flex items-center">
              <Lock className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#60A5FA]" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Enter your password"
                className="h-9 w-full rounded-xl border border-[#60A5FA]/40 bg-[#030926]/90 pl-9 pr-9 text-xs text-white placeholder:text-white/55 outline-none focus:border-[#60A5FA]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2 flex h-7 w-7 items-center justify-center text-white/75 hover:text-[#60A5FA]"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              </button>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="phone-btn-gradient flex h-9 w-full items-center justify-center gap-1.5 rounded-full text-xs font-black text-[#030926] disabled:opacity-70"
            >
              {submitting ? (
                <span className="inline-block animate-spin text-sm" aria-hidden="true">🏏</span>
              ) : (
                <LogIn className="h-3.5 w-3.5" />
              )}
              <span>{submitting ? 'Bowling In...' : 'Sign In'}</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleSignupSubmit} className="space-y-1.5" noValidate>
            <div className="relative flex items-center">
              <User className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#60A5FA]" />
              <input
                name="name"
                type="text"
                value={signupForm.name}
                onChange={handleSignupChange}
                placeholder="Full Name"
                className="h-8 w-full rounded-xl border border-[#60A5FA]/40 bg-[#030926]/90 pl-8 pr-3 text-[11px] text-white placeholder:text-white/55 outline-none focus:border-[#60A5FA]"
              />
            </div>

            <div className="relative flex items-center">
              <Mail className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#60A5FA]" />
              <input
                name="email"
                type="email"
                value={signupForm.email}
                onChange={handleSignupChange}
                placeholder="Enter your email"
                className="h-8 w-full rounded-xl border border-[#60A5FA]/40 bg-[#030926]/90 pl-8 pr-3 text-[11px] text-white placeholder:text-white/55 outline-none focus:border-[#60A5FA]"
              />
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <div className="relative flex items-center">
                <Lock className="pointer-events-none absolute left-2.5 h-3 w-3 text-[#60A5FA]" />
                <input
                  name="password"
                  type={showSignupPassword ? 'text' : 'password'}
                  value={signupForm.password}
                  onChange={handleSignupChange}
                  placeholder="Password"
                  className="h-8 w-full rounded-xl border border-[#60A5FA]/40 bg-[#030926]/90 pl-7 pr-7 text-[11px] text-white placeholder:text-white/55 outline-none focus:border-[#60A5FA]"
                />
                <button
                  type="button"
                  onClick={() => setShowSignupPassword((prev) => !prev)}
                  className="absolute right-1.5 flex h-6 w-6 items-center justify-center text-white/75"
                  aria-label="Toggle password visibility"
                >
                  {showSignupPassword ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                </button>
              </div>

              <div className="relative flex items-center">
                <Shield className="pointer-events-none absolute left-2.5 h-3 w-3 text-[#60A5FA]" />
                <input
                  name="confirmPassword"
                  type={showSignupConfirm ? 'text' : 'password'}
                  value={signupForm.confirmPassword}
                  onChange={handleSignupChange}
                  placeholder="Confirm"
                  className="h-8 w-full rounded-xl border border-[#60A5FA]/40 bg-[#030926]/90 pl-7 pr-7 text-[11px] text-white placeholder:text-white/55 outline-none focus:border-[#60A5FA]"
                />
                <button
                  type="button"
                  onClick={() => setShowSignupConfirm((prev) => !prev)}
                  className="absolute right-1.5 flex h-6 w-6 items-center justify-center text-white/75"
                  aria-label="Toggle confirm password visibility"
                >
                  {showSignupConfirm ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="phone-btn-gradient flex h-9 w-full items-center justify-center gap-1.5 rounded-full text-xs font-black disabled:opacity-60"
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
            </button>
          </form>
        )}

        <div className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-widest text-white/60">
          <div className="h-px flex-1 bg-[#081748]/15" />
          <span>OR</span>
          <div className="h-px flex-1 bg-[#081748]/15" />
        </div>

        <GoogleAuthButton onSuccess={handleGoogleSuccess} onError={(msg) => setError(msg)} isLoading={submitting} />

        <p className="text-center text-[10.5px] text-white/85">
          {isLogin ? (
            <>
              New to Krikbuzz Live?{' '}
              <button
                type="button"
                onClick={() => switchMode('signup')}
                className="font-bold text-[#60A5FA] hover:underline"
              >
                Create Account
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="font-bold text-[#60A5FA] hover:underline"
              >
                Sign In
              </button>
            </>
          )}
        </p>
      </div>

      {/* TABLET & LAPTOP FORM (>= 768px) */}
      <div className="hidden w-full space-y-4 md:block">
        {/* Pill Tabs: Sign In | Create Account */}
        <div className="grid grid-cols-2 gap-2 rounded-full border border-[#22D3EE]/30 bg-[#050A2A]/90 p-1">
          <button
            type="button"
            onClick={() => switchMode('login')}
            className={`flex min-h-[42px] items-center justify-center gap-2 rounded-full font-display text-xs font-extrabold uppercase tracking-wider transition sm:text-sm ${
              isLogin
                ? 'bg-[#22D3EE] text-[#050A2A] shadow-[0_6px_18px_rgba(34,211,238,0.4)]'
                : 'text-slate-200 hover:text-[#22D3EE]'
            }`}
          >
            <LogIn className="h-4 w-4" strokeWidth={2.2} />
            <span>Sign In</span>
          </button>

          <button
            type="button"
            onClick={() => switchMode('signup')}
            className={`flex min-h-[42px] items-center justify-center gap-2 rounded-full font-display text-xs font-extrabold uppercase tracking-wider transition sm:text-sm ${
              !isLogin
                ? 'bg-[#22D3EE] text-[#050A2A] shadow-[0_6px_18px_rgba(34,211,238,0.4)]'
                : 'text-slate-200 hover:text-[#22D3EE]'
            }`}
          >
            <UserPlus className="h-4 w-4" strokeWidth={2.2} />
            <span>Create Account</span>
          </button>
        </div>

        <div key={mode} className="animate-auth-morph space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#22D3EE]/15 text-[#22D3EE]">
              <Users className="h-6 w-6" strokeWidth={2.2} />
            </div>
            <div>
              <h1 className="font-display text-xl font-black tracking-tight text-white sm:text-2xl">
                {isLogin ? 'Join the Krikbuzz Arena!' : 'Create Your Fan Account'}
              </h1>
              <p className="text-xs text-white/75">
                {isLogin
                  ? 'Sign in to continue to your cricket dashboard'
                  : 'Join live predictions, chat & AI insights in seconds'}
              </p>
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-[#60A5FA]/50 bg-[#60A5FA]/15 px-3.5 py-2.5 text-xs font-semibold text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#60A5FA]" />
              <span>{error}</span>
            </div>
          )}

          <GoogleAuthButton onSuccess={handleGoogleSuccess} onError={(msg) => setError(msg)} isLoading={submitting} />

          <div className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.2em] text-white/50">
            <div className="h-px flex-1 bg-[#081748]/15" />
            <span>OR</span>
            <div className="h-px flex-1 bg-[#081748]/15" />
          </div>

          {isLogin ? (
            <form onSubmit={handleLoginSubmit} className="space-y-3.5" noValidate>
              <div className="relative flex items-center">
                <Mail className="pointer-events-none absolute left-4 h-4 w-4 text-[#22D3EE]" strokeWidth={2} />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Enter your email"
                  className="min-h-[44px] w-full rounded-full border border-[#22D3EE]/35 bg-[#050A2A]/90 py-3 pl-11 pr-4 text-sm text-white placeholder:text-slate-400 outline-none transition focus:border-[#22D3EE]"
                />
              </div>

              <div className="relative flex items-center">
                <Lock className="pointer-events-none absolute left-4 h-4 w-4 text-[#22D3EE]" strokeWidth={2} />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Enter your password"
                  className="min-h-[44px] w-full rounded-full border border-[#22D3EE]/35 bg-[#050A2A]/90 py-3 pl-11 pr-12 text-sm text-white placeholder:text-slate-400 outline-none transition focus:border-[#22D3EE]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 flex h-9 w-9 items-center justify-center text-slate-300 hover:text-[#22D3EE]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" strokeWidth={2} /> : <Eye className="h-4 w-4" strokeWidth={2} />}
                </button>
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-slate-200">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="h-4 w-4 rounded border-[#22D3EE] bg-[#050A2A] text-[#22D3EE]"
                  />
                  Remember me
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setForgotOpen(true);
                    setResetSent(false);
                  }}
                  className="min-h-[44px] font-semibold text-[#22D3EE] hover:underline"
                >
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="arena-btn-primary flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-black text-[#050A2A] transition hover:-translate-y-0.5 disabled:opacity-70"
              >
                {submitting ? (
                  <span className="inline-block animate-spin text-base" aria-hidden="true">🏏</span>
                ) : (
                  <LogIn className="h-4 w-4" strokeWidth={2.3} />
                )}
                <span>{submitting ? 'Bowling In...' : 'Sign In'}</span>
              </button>

              <p className="text-center text-xs text-slate-300">
                New to Krikbuzz Live?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('signup')}
                  className="font-bold text-[#22D3EE] hover:underline"
                >
                  Create Account
                </button>
              </p>
            </form>
          ) : (
            <form onSubmit={handleSignupSubmit} className="space-y-3" noValidate>
              <div className="relative flex items-center">
                <User className="pointer-events-none absolute left-4 h-4 w-4 text-[#60A5FA]" strokeWidth={2} />
                <input
                  id="name"
                  name="name"
                  type="text"
                  value={signupForm.name}
                  onChange={handleSignupChange}
                  placeholder="Full Name"
                  className="min-h-[44px] w-full rounded-xl border border-[#60A5FA]/45 bg-[#030926]/85 py-2.5 pl-11 pr-4 text-sm text-white placeholder:text-white/45 outline-none focus:border-[#60A5FA]"
                />
              </div>

              <div className="relative flex items-center">
                <Mail className="pointer-events-none absolute left-4 h-4 w-4 text-[#60A5FA]" strokeWidth={2} />
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={signupForm.email}
                  onChange={handleSignupChange}
                  placeholder="Enter your email"
                  className="min-h-[44px] w-full rounded-xl border border-[#60A5FA]/45 bg-[#030926]/85 py-2.5 pl-11 pr-4 text-sm text-white placeholder:text-white/45 outline-none focus:border-[#60A5FA]"
                />
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                <div className="relative flex items-center">
                  <Lock className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#60A5FA]" strokeWidth={2} />
                  <input
                    id="password"
                    name="password"
                    type={showSignupPassword ? 'text' : 'password'}
                    value={signupForm.password}
                    onChange={handleSignupChange}
                    placeholder="Password"
                    className="min-h-[44px] w-full rounded-xl border border-[#60A5FA]/45 bg-[#030926]/85 py-2.5 pl-10 pr-10 text-sm text-white placeholder:text-white/45 outline-none focus:border-[#60A5FA]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSignupPassword((prev) => !prev)}
                    className="absolute right-2.5 flex h-8 w-8 items-center justify-center text-white/70 hover:text-[#60A5FA]"
                    aria-label="Toggle password visibility"
                  >
                    {showSignupPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>

                <div className="relative flex items-center">
                  <Shield className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#60A5FA]" strokeWidth={2} />
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showSignupConfirm ? 'text' : 'password'}
                    value={signupForm.confirmPassword}
                    onChange={handleSignupChange}
                    placeholder="Confirm"
                    className="min-h-[44px] w-full rounded-xl border border-[#60A5FA]/45 bg-[#030926]/85 py-2.5 pl-10 pr-10 text-sm text-white placeholder:text-white/45 outline-none focus:border-[#60A5FA]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSignupConfirm((prev) => !prev)}
                    className="absolute right-2.5 flex h-8 w-8 items-center justify-center text-white/70 hover:text-[#60A5FA]"
                    aria-label="Toggle confirm password visibility"
                  >
                    {showSignupConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-xs text-white/85">
                <input
                  type="checkbox"
                  name="acceptTerms"
                  checked={signupForm.acceptTerms}
                  onChange={handleSignupChange}
                  className="h-4 w-4 rounded border-[#60A5FA] bg-[#030926] text-[#60A5FA]"
                />
                I agree to Terms &amp; Conditions
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="arena-btn-primary flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-black text-white transition hover:-translate-y-0.5 disabled:opacity-60"
              >
                <UserPlus className="h-4 w-4" strokeWidth={2.3} />
                <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
              </button>

              <p className="text-center text-xs text-white/75">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="font-bold text-[#60A5FA] hover:underline"
                >
                  Sign In
                </button>
              </p>
            </form>
          )}

          <div className="grid grid-cols-3 gap-2 border-t border-white/10 pt-3 text-[10px] text-white/80">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#60A5FA]" />
              <span className="leading-tight">Secured by JWT &amp; bcrypt</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Database className="h-4 w-4 shrink-0 text-[#60A5FA]" />
              <span className="leading-tight">MySQL Powered</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Globe className="h-4 w-4 shrink-0 text-[#60A5FA]" />
              <span className="leading-tight">Google OAuth 2.0</span>
            </div>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {forgotOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#030926]/85 p-4 backdrop-blur-md">
          <div className="w-full max-w-sm rounded-2xl border border-[#60A5FA]/50 bg-[#081748] p-6 text-white shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-display text-lg font-bold">
                <KeyRound className="h-5 w-5 text-[#60A5FA]" />
                Forgot Password
              </div>
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                className="rounded-lg p-1 text-white/60 hover:text-[#60A5FA]"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-xs text-white/75">
              Enter your registered email to receive recovery instructions.
            </p>
            {resetSent ? (
              <div className="mt-4 rounded-xl border border-[#60A5FA]/40 bg-[#60A5FA]/10 p-3 text-xs font-semibold text-white">
                If an account exists for {resetEmail}, recovery instructions have been queued.
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (resetEmail.trim()) setResetSent(true);
                }}
                className="mt-4 space-y-3"
              >
                <input
                  type="email"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="fan@krikbuzz.live"
                  className="min-h-[44px] w-full rounded-xl border border-[#60A5FA]/50 bg-[#030926] px-4 py-2.5 text-sm text-white outline-none focus:border-[#60A5FA]"
                />
                <button
                  type="submit"
                  className="arena-btn-primary min-h-[44px] w-full rounded-full px-4 py-2.5 text-sm font-black text-white"
                >
                  Send Reset Link
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </AuthSplitLayout>
  );
}
