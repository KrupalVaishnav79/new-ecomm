import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { ArrowLeft, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useBrand } from '@/lib/brand';
import { authApi } from '@/lib/api';

function safeRedirect(url: string | null): string {
  if (!url) return '/';
  if (!url.startsWith('/') || url.startsWith('//')) return '/';
  return url;
}

export default function Auth() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = safeRedirect(searchParams.get('redirect'));
  const { user, login, register } = useAuth();
  const { brandName, resolvedLogo, brandInitial } = useBrand();
  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (user) navigate(redirectTo);
  }, [user, navigate, redirectTo]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    setSuccessMsg(null);
    try {
      if (mode === 'signup') {
        await register(name, email, password);
        navigate(redirectTo);
      } else if (mode === 'forgot') {
        const res = await authApi.forgotPassword(email);
        setSuccessMsg(res.message || 'If an account exists, a reset link has been sent to your email.');
        setMode('signin');
      } else {
        await login(email, password);
        navigate(redirectTo);
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Something went wrong';
      setMsg(message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="bg-[#050807] min-h-[75vh]">
      {/* Breadcrumb Bar (famberzbuilt.in/login style) */}
      <div className="bg-[#0f121a] border-b border-white/[0.06]">
        <div className="container mx-auto flex items-center gap-2 px-4 py-3 text-xs text-[#94a3b8]">
          <Link to="/" className="hover:text-white transition">Home</Link>
          <span>/</span>
          <span className="text-[#f8fafc] font-semibold">Login</span>
        </div>
      </div>

      {/* Centered Login Card */}
      <div className="flex items-center justify-center px-4 py-12 sm:py-16">
        <div
          className="relative w-full max-w-[550px] rounded-[18px] border border-[#2e2e2e] bg-[#1c1c1e] px-6 py-9 sm:px-9 sm:py-10"
          style={{ boxShadow: '0 24px 60px rgba(0, 0, 0, 0.6)' }}
        >
          {mode !== 'signin' && (
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setMsg(null);
              }}
              className="absolute left-6 top-6 flex h-9 w-9 items-center justify-center rounded-full border border-[#3a3a3c] bg-[#2a2a2c] text-[#ccc] hover:border-[#fe0000] hover:text-white transition"
              aria-label="Back to Sign In"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
          )}

          {/* Brand Header */}
          <div className="text-center">
            {resolvedLogo && resolvedLogo !== '/primex-logo.jpeg' ? (
              <img
                src={resolvedLogo}
                alt={brandName}
                className="mx-auto h-16 w-16 rounded-2xl object-cover shadow-[0_8px_25px_rgba(254,0,0,0.4)] ring-2 ring-[#fe0000]/50"
              />
            ) : (
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#fe0000] to-[#990000] text-3xl font-black italic text-white shadow-[0_8px_25px_rgba(254,0,0,0.4)]">
                {brandInitial}
              </div>
            )}
            <h1 className="mt-4 text-[22px] font-extrabold text-white tracking-tight">
              {mode === 'forgot' ? 'Reset Password' : mode === 'signup' ? 'Create Account' : 'Welcome Back'}
            </h1>
            <p className="mt-1 text-[13.5px] text-[#888]">
              {mode === 'forgot'
                ? 'Enter your email to receive a reset link'
                : 'Log in or Sign up to continue'}
            </p>
          </div>

          {successMsg && (
            <div className="mt-5 rounded-[10px] border border-[#00e676]/40 bg-[#00e676]/10 px-3.5 py-2.5 text-xs font-semibold text-[#69f0ae]">
              {successMsg}
            </div>
          )}

          <form onSubmit={submit} className="mt-6 space-y-4">
            {mode === 'signup' && (
              <div className="flex items-center rounded-[10px] border-[1.5px] border-[#3a3a3c] bg-[#2a2a2c] px-3.5 transition focus-within:border-[#fe0000]">
                <User className="h-4 w-4 text-[#888] shrink-0 mr-3" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="h-12 w-full bg-transparent text-sm text-white placeholder-[#666] outline-none"
                />
              </div>
            )}

            <div className="flex items-center rounded-[10px] border-[1.5px] border-[#3a3a3c] bg-[#2a2a2c] px-3.5 transition focus-within:border-[#fe0000]">
              <Mail className="h-4 w-4 text-[#888] shrink-0 mr-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter email address"
                autoComplete="email"
                className="h-12 w-full bg-transparent text-sm text-white placeholder-[#666] outline-none"
              />
            </div>

            {mode !== 'forgot' && (
              <div className="flex items-center rounded-[10px] border-[1.5px] border-[#3a3a3c] bg-[#2a2a2c] px-3.5 transition focus-within:border-[#fe0000]">
                <Lock className="h-4 w-4 text-[#888] shrink-0 mr-3" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  className="h-12 w-full bg-transparent text-sm text-white placeholder-[#666] outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="ml-2 text-[#888] hover:text-white transition"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            )}

            {msg && (
              <div className="rounded-[10px] border border-[#fe0000]/40 bg-[#fe0000]/10 px-3.5 py-2.5 text-xs font-semibold text-[#ff6b78]">
                {msg}
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="h-12 w-full rounded-[10px] bg-[#fe0000] text-[15px] font-bold uppercase tracking-wider text-white transition hover:bg-[#d40000] disabled:opacity-50"
              style={{ boxShadow: '0 6px 20px rgba(254, 0, 0, 0.35)' }}
            >
              {busy
                ? 'PLEASE WAIT…'
                : mode === 'forgot'
                ? 'SEND RESET LINK'
                : mode === 'signup'
                ? 'CREATE ACCOUNT'
                : 'CONTINUE'}
            </button>
          </form>

          {/* Mode Switches */}
          <div className="mt-5 flex flex-col items-center gap-2 text-xs">
            {mode !== 'forgot' && (
              <button
                type="button"
                onClick={() => {
                  setMode(mode === 'signin' ? 'signup' : 'signin');
                  setMsg(null);
                  setSuccessMsg(null);
                }}
                className="font-semibold text-[#cbd5e1] hover:text-[#fe0000] transition"
              >
                {mode === 'signin'
                  ? 'New here? Create an account'
                  : 'Already have an account? Sign in'}
              </button>
            )}
            {mode === 'signin' && (
              <button
                type="button"
                onClick={() => {
                  setMode('forgot');
                  setMsg(null);
                  setSuccessMsg(null);
                }}
                className="text-[#888] hover:text-white transition"
              >
                Forgot your password?
              </button>
            )}
          </div>

          {/* Legal Notice */}
          <p className="mt-6 text-center text-[12px] text-[#555]">
            By continuing, you agree to our{' '}
            <Link to="/page/terms" className="text-[#888] underline hover:text-white">
              Terms of service
            </Link>{' '}
            &amp;{' '}
            <Link to="/page/privacy" className="text-[#888] underline hover:text-white">
              Privacy policy
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
