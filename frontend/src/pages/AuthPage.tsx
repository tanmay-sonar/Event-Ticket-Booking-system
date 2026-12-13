import { useState } from 'react';
import { AlertTriangle, Calendar, CheckCircle2, MapPin, Ticket, X } from 'lucide-react';
import { PosterArtwork } from '../components/PosterArtwork';
import { useAuth } from '../context/AuthContext';

interface AuthPageProps {
  onNotify: (type: 'success' | 'error', message: string) => void;
  /** True when the user was redirected here because their session token expired. */
  sessionExpired?: boolean;
  /** Called when the user dismisses the session-expired banner. */
  onDismissExpired?: () => void;
}

export function AuthPage({ onNotify, sessionExpired = false, onDismissExpired }: AuthPageProps) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adminCode, setAdminCode] = useState('');
  const [showAdminCode, setShowAdminCode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      if (mode === 'login') {
        await login(email, password);
        onNotify('success', 'Signed in to EventPulse Live');
      } else {
        await register(
          name,
          email,
          password,
          showAdminCode && adminCode.trim() ? adminCode.trim() : undefined
        );
        onNotify('success', 'Account created! Welcome to EventPulse.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  const quickFillDemo = (demoEmail: string, demoPass: string) => {
    setMode('login');
    setEmail(demoEmail);
    setPassword(demoPass);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#09090D] flex flex-col lg:flex-row">
      {/* Left Cinema Poster & Sample Ticket Panel */}
      <div className="relative flex-1 overflow-hidden p-8 sm:p-12 lg:p-16 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-zinc-800/80">
        <div className="absolute inset-0 opacity-75">
          <PosterArtwork category="concert" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-br from-[#09090D]/90 via-[#09090D]/70 to-[#1A0910]/85 pointer-events-none" />

        <div className="relative flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-600 shadow-lg shadow-rose-950/60">
            <Ticket className="h-5 w-5 text-white" />
          </div>
          <div>
            <span className="font-display text-xl font-bold tracking-tight text-white">
              EventPulse
            </span>
            <span className="ml-2 font-mono-code text-[10px] uppercase tracking-widest text-amber-400">
              Live
            </span>
          </div>
        </div>

        <div className="animate-fade-in-up relative my-10 lg:my-0 max-w-xl space-y-8">
          <div className="space-y-4">
            <p className="font-mono-code text-xs uppercase tracking-[0.2em] text-amber-400">
              Concerts · Summits · Stadium Sports · Theatre
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-white leading-[1.08]">
              Front-row seats to India&apos;s finest live shows.
            </h1>
            <p className="text-base text-zinc-300 leading-relaxed max-w-lg">
              Browse live posters, filter by city or Rs. budget, lock in instant scannable
              E-Tickets, and cancel anytime before curtain call.
            </p>
          </div>

          {/* Sample Dark Cinema Ticket Preview */}
          <div className="ticket-shimmer relative overflow-hidden rounded-2xl bg-[#13131A]/95 text-zinc-100 p-5 shadow-2xl max-w-md border border-zinc-800 backdrop-blur-md transition-transform duration-300 hover:-translate-y-1">
            <div className="flex items-center justify-between text-[11px] font-mono-code uppercase tracking-wider text-zinc-400">
              <span>Sample Pass · CON-2026-01</span>
              <span className="rounded bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 font-semibold text-emerald-300">
                Instant E-Ticket
              </span>
            </div>
            <h2 className="mt-2 font-display text-lg font-bold text-white">
              Indie Horizon &amp; Symphony Live
            </h2>
            <div className="mt-2 flex flex-wrap gap-4 text-xs text-zinc-300">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-rose-400" />
                Mumbai Skyline Stage
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-rose-400" />
                Jio World Garden
              </span>
            </div>
            <div className="my-3.5 border-t border-dashed border-zinc-700" />
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                  Ticket Fare
                </p>
                <p className="font-display text-xl font-bold text-amber-400">Rs. 2,499</p>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-300">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Zero Convenience Fee
              </div>
            </div>
          </div>
        </div>

        <p className="relative text-xs text-zinc-500 font-mono-code">
          Verified Real-Time Inventory · All Payments in INR (Rs.)
        </p>
      </div>

      {/* Right Dark Cinema Auth Form */}
      <div className="flex w-full lg:w-[500px] items-center justify-center p-6 sm:p-10 bg-[#09090D]">
        <div className="w-full max-w-md space-y-5">

          {/* Session expired banner */}
          {sessionExpired && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-200"
            >
              <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0 text-amber-400" />
              <span className="flex-1">
                <strong className="font-semibold">Session expired.</strong>{' '}
                Please sign in again to continue.
              </span>
              {onDismissExpired && (
                <button
                  type="button"
                  onClick={onDismissExpired}
                  aria-label="Dismiss session expired message"
                  className="text-amber-400 hover:text-amber-200 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          )}
          <div className="flex rounded-xl border border-zinc-800 bg-[#13131A] p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`flex-1 rounded-lg py-2 text-sm font-semibold transition-colors cursor-pointer ${
                mode === 'login'
                  ? 'bg-rose-600 text-white'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
              }}
              className={`flex-1 rounded-lg py-2 text-sm font-semibold transition-colors cursor-pointer ${
                mode === 'register'
                  ? 'bg-rose-600 text-white'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Create Account
            </button>
          </div>

          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-zinc-800 bg-[#13131A] p-6 sm:p-7 shadow-2xl space-y-4"
          >
            <div>
              <h2 className="font-display text-xl font-bold text-white">
                {mode === 'login' ? 'Sign in to your account' : 'Create your account'}
              </h2>
              <p className="text-xs text-zinc-400 mt-1">
                {mode === 'login'
                  ? 'Access upcoming shows, saved events, and your E-Tickets.'
                  : 'Register in seconds to reserve seats and manage bookings.'}
              </p>
            </div>

            {mode === 'register' && (
              <div>
                <label htmlFor="auth-name" className="block text-xs font-semibold text-zinc-300 mb-1">
                  Full Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  placeholder="Alex Rivera"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-[#09090D] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-rose-500 focus:outline-none"
                />
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-semibold text-zinc-300 mb-1">
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-[#09090D] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-rose-500 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-semibold text-zinc-300 mb-1"
              >
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                required
                minLength={6}
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-[#09090D] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-rose-500 focus:outline-none"
              />
            </div>

            {mode === 'register' && (
              <div className="pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-zinc-400 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showAdminCode}
                    onChange={(e) => setShowAdminCode(e.target.checked)}
                    className="rounded border-zinc-700 bg-zinc-900 text-rose-600"
                  />
                  Register with an Admin Invite Code
                </label>
                {showAdminCode && (
                  <input
                    type="text"
                    placeholder="Admin invite code"
                    value={adminCode}
                    onChange={(e) => setAdminCode(e.target.value)}
                    className="mt-2 w-full rounded-xl border border-zinc-800 bg-[#09090D] px-3.5 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-rose-500 focus:outline-none"
                  />
                )}
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-xl bg-rose-500/15 border border-rose-500/35 px-3.5 py-2.5 text-sm text-rose-300"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-rose-600 py-2.5 text-sm font-semibold text-white shadow-lg shadow-rose-950/60 hover:bg-rose-500 disabled:opacity-50 transition-colors cursor-pointer"
            >
              {submitting
                ? 'Please wait...'
                : mode === 'login'
                  ? 'Sign In'
                  : 'Create Account'}
            </button>
          </form>

          <div className="rounded-2xl border border-zinc-800 bg-[#13131A] p-4 space-y-2.5">
            <p className="font-mono-code text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              Quick Demo Access
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => quickFillDemo('alex@eventpulse.com', 'User@123')}
                className="rounded-xl border border-zinc-800 bg-[#09090D] px-3 py-2 text-left hover:border-rose-500/50 transition-colors cursor-pointer"
              >
                <p className="text-xs font-bold text-white">Demo User</p>
                <p className="text-[11px] text-zinc-400 truncate">alex@eventpulse.com</p>
              </button>
              <button
                type="button"
                onClick={() => quickFillDemo('admin@eventpulse.com', 'Admin@123')}
                className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-left hover:border-amber-400/60 transition-colors cursor-pointer"
              >
                <p className="text-xs font-bold text-amber-300">Demo Admin</p>
                <p className="text-[11px] text-amber-200/70 truncate">admin@eventpulse.com</p>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
