import { useState } from 'react';
import { CalendarCheck2, Shield, Sparkles, Ticket } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface AuthPageProps {
  onNotify: (type: 'success' | 'error', message: string) => void;
}

export function AuthPage({ onNotify }: AuthPageProps) {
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
        onNotify('success', 'Welcome back to EventPulse!');
      } else {
        await register(name, email, password, showAdminCode && adminCode.trim() ? adminCode.trim() : undefined);
        onNotify('success', 'Account created! You are now signed in.');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Authentication failed';
      setError(msg);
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
    <div className="min-h-screen bg-slate-950 flex flex-col lg:flex-row">
      {/* Left Hero Panel */}
      <div className="relative flex-1 overflow-hidden bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 p-8 sm:p-12 lg:p-16 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-800/80">
        <div className="absolute -top-24 -left-24 h-80 w-80 rounded-full bg-indigo-600/20 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-violet-600/15 blur-3xl pointer-events-none" />

        <div className="relative flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/30">
            <Ticket className="h-6 w-6 text-white" />
          </div>
          <span className="text-2xl font-extrabold tracking-tight text-white">EventPulse</span>
        </div>

        <div className="relative my-10 lg:my-0 max-w-xl space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold text-indigo-300">
            <Sparkles className="h-3.5 w-3.5" />
            Live Concerts · Conferences · Sports · Theatre
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.12]">
            Reserve seats to unforgettable live experiences.
          </h1>
          <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
            Discover upcoming shows, filter by venue, date, or budget, lock in instant ticket
            confirmations, and manage your bookings effortlessly.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
              <CalendarCheck2 className="h-5 w-5 text-emerald-400 mb-2" />
              <h3 className="text-sm font-bold text-white">Real-Time Seat Inventory</h3>
              <p className="text-xs text-slate-400 mt-1">
                Atomic ticket reservations with instant price calculation and zero overbooking.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
              <Shield className="h-5 w-5 text-amber-400 mb-2" />
              <h3 className="text-sm font-bold text-white">Flexible Cancellations</h3>
              <p className="text-xs text-slate-400 mt-1">
                Cancel anytime before an event begins and immediately release seats back.
              </p>
            </div>
          </div>
        </div>

        <p className="relative text-xs text-slate-500">
          Built with TypeScript, Express, SQLite, React, and Tailwind CSS.
        </p>
      </div>

      {/* Right Auth Form Panel */}
      <div className="flex w-full lg:w-[500px] items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-6">
          <div className="flex rounded-xl border border-slate-800 bg-slate-900/80 p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`flex-1 rounded-lg py-2 text-sm font-semibold transition-all cursor-pointer ${
                mode === 'login'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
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
              className={`flex-1 rounded-lg py-2 text-sm font-semibold transition-all cursor-pointer ${
                mode === 'register'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Create Account
            </button>
          </div>

          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 sm:p-7 shadow-2xl space-y-4"
          >
            <div>
              <h2 className="text-xl font-bold text-white">
                {mode === 'login' ? 'Sign in to your account' : 'Create your account'}
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                {mode === 'login'
                  ? 'Enter your credentials to browse and book upcoming events.'
                  : 'Join EventPulse to book tickets and track your reservations.'}
              </p>
            </div>

            {mode === 'register' && (
              <div>
                <label htmlFor="auth-name" className="block text-xs font-medium text-slate-300 mb-1">
                  Full Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  placeholder="Alex Rivera"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-medium text-slate-300 mb-1">
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-medium text-slate-300 mb-1"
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
                className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            {mode === 'register' && (
              <div className="pt-1">
                <label className="inline-flex items-center gap-2 text-xs text-slate-400 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showAdminCode}
                    onChange={(e) => setShowAdminCode(e.target.checked)}
                    className="rounded border-slate-600 bg-slate-900 text-indigo-500"
                  />
                  Register with an Admin Invite Code
                </label>
                {showAdminCode && (
                  <input
                    type="text"
                    placeholder="Admin invite code"
                    value={adminCode}
                    onChange={(e) => setAdminCode(e.target.value)}
                    className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
                  />
                )}
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-xl bg-rose-500/15 border border-rose-500/30 px-3.5 py-2.5 text-sm text-rose-300"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 hover:bg-indigo-500 disabled:opacity-50 transition-colors cursor-pointer"
            >
              {submitting
                ? 'Please wait...'
                : mode === 'login'
                  ? 'Sign In'
                  : 'Create Account'}
            </button>
          </form>

          <div className="rounded-2xl border border-slate-800/80 bg-slate-900/40 p-4 space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Quick Demo Credentials
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => quickFillDemo('alex@eventpulse.com', 'User@123')}
                className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-left hover:border-indigo-500/50 transition-colors cursor-pointer"
              >
                <p className="text-xs font-bold text-white">Demo User</p>
                <p className="text-[11px] text-slate-400 truncate">alex@eventpulse.com</p>
              </button>
              <button
                type="button"
                onClick={() => quickFillDemo('admin@eventpulse.com', 'Admin@123')}
                className="rounded-xl border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-left hover:border-amber-400/60 transition-colors cursor-pointer"
              >
                <p className="text-xs font-bold text-amber-300">Demo Admin</p>
                <p className="text-[11px] text-slate-400 truncate">admin@eventpulse.com</p>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

