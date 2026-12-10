import { useState } from 'react';
import { Calendar, CheckCircle2, MapPin, Ticket } from 'lucide-react';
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
        onNotify('success', 'Signed in to EventPulse Box Office');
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
    <div className="min-h-screen bg-[#F6F4EF] flex flex-col lg:flex-row">
      {/* Left Editorial Poster & Ticket Showcase Panel */}
      <div className="flex-1 bg-[#141413] text-white p-8 sm:p-12 lg:p-16 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-stone-800">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D9381E]">
            <Ticket className="h-5 w-5 text-white" />
          </div>
          <div>
            <span className="font-display text-xl font-bold tracking-tight">EventPulse</span>
            <span className="ml-2 font-mono-code text-[10px] uppercase tracking-widest text-stone-400">
              Box Office
            </span>
          </div>
        </div>

        <div className="my-10 lg:my-0 max-w-xl space-y-8">
          <div className="space-y-4">
            <p className="font-mono-code text-xs uppercase tracking-[0.2em] text-[#FF785A]">
              Concerts · Summits · Stadium Sports · Theatre
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-white leading-[1.08]">
              Front-row seats to India&apos;s finest live shows.
            </h1>
            <p className="text-base text-stone-300 leading-relaxed max-w-lg">
              Browse verified upcoming events, filter by city or Rs. budget, receive instant
              scannable E-Tickets, and cancel anytime before curtain call.
            </p>
          </div>

          {/* Authentic Perforated Sample Ticket Stub */}
          <div className="rounded-2xl bg-[#FAF8F4] text-[#141413] p-5 shadow-2xl max-w-md border border-stone-700/40">
            <div className="flex items-center justify-between text-[11px] font-mono-code uppercase tracking-wider text-stone-500">
              <span>Sample Pass · CON-2026-01</span>
              <span className="rounded bg-emerald-100 px-2 py-0.5 font-semibold text-emerald-800">
                Instant E-Ticket
              </span>
            </div>
            <h2 className="mt-2 font-display text-lg font-bold">
              Indie Horizon &amp; Symphony Live
            </h2>
            <div className="mt-2 flex flex-wrap gap-4 text-xs text-stone-600">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-[#D9381E]" />
                Mumbai Skyline Stage
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[#D9381E]" />
                Jio World Garden
              </span>
            </div>
            <div className="my-3.5 border-t border-dashed border-stone-300" />
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-500">
                  Ticket Fare
                </p>
                <p className="font-display text-xl font-bold text-[#141413]">Rs. 2,499</p>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-700">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Zero Convenience Fee
              </div>
            </div>
          </div>
        </div>

        <p className="text-xs text-stone-500 font-mono-code">
          Verified Real-Time Inventory · All Payments in INR (Rs.)
        </p>
      </div>

      {/* Right Crisp Paper Auth Form */}
      <div className="flex w-full lg:w-[500px] items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-5">
          <div className="flex rounded-xl border border-[#E5E1D8] bg-white p-1 shadow-xs">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`flex-1 rounded-lg py-2 text-sm font-semibold transition-colors cursor-pointer ${
                mode === 'login'
                  ? 'bg-[#141413] text-white'
                  : 'text-stone-600 hover:text-[#141413]'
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
                  ? 'bg-[#141413] text-white'
                  : 'text-stone-600 hover:text-[#141413]'
              }`}
            >
              Create Account
            </button>
          </div>

          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-[#E5E1D8] bg-white p-6 sm:p-7 shadow-[0_4px_20px_rgba(20,20,19,0.05)] space-y-4"
          >
            <div>
              <h2 className="font-display text-xl font-bold text-[#141413]">
                {mode === 'login' ? 'Sign in to your account' : 'Create your account'}
              </h2>
              <p className="text-xs text-stone-500 mt-1">
                {mode === 'login'
                  ? 'Access upcoming events, saved shows, and your E-Tickets.'
                  : 'Register in seconds to reserve seats and manage bookings.'}
              </p>
            </div>

            {mode === 'register' && (
              <div>
                <label htmlFor="auth-name" className="block text-xs font-semibold text-stone-700 mb-1">
                  Full Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  placeholder="Alex Rivera"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-[#E5E1D8] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#141413] placeholder:text-stone-400 focus:border-[#141413] focus:bg-white focus:outline-none"
                />
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-semibold text-stone-700 mb-1">
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-[#E5E1D8] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#141413] placeholder:text-stone-400 focus:border-[#141413] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-semibold text-stone-700 mb-1"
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
                className="w-full rounded-xl border border-[#E5E1D8] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#141413] placeholder:text-stone-400 focus:border-[#141413] focus:bg-white focus:outline-none"
              />
            </div>

            {mode === 'register' && (
              <div className="pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showAdminCode}
                    onChange={(e) => setShowAdminCode(e.target.checked)}
                    className="rounded border-stone-300 text-[#D9381E]"
                  />
                  Register with an Admin Invite Code
                </label>
                {showAdminCode && (
                  <input
                    type="text"
                    placeholder="Admin invite code"
                    value={adminCode}
                    onChange={(e) => setAdminCode(e.target.value)}
                    className="mt-2 w-full rounded-xl border border-[#E5E1D8] bg-[#FAF8F4] px-3.5 py-2 text-sm text-[#141413] placeholder:text-stone-400 focus:border-[#141413] focus:bg-white focus:outline-none"
                  />
                )}
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-sm text-rose-800"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[#D9381E] py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#B82D16] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {submitting
                ? 'Please wait...'
                : mode === 'login'
                  ? 'Sign In'
                  : 'Create Account'}
            </button>
          </form>

          <div className="rounded-2xl border border-[#E5E1D8] bg-white p-4 space-y-2.5">
            <p className="font-mono-code text-[11px] font-semibold uppercase tracking-wider text-stone-500">
              Quick Demo Access
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => quickFillDemo('alex@eventpulse.com', 'User@123')}
                className="rounded-xl border border-[#E5E1D8] bg-[#FAF8F4] px-3 py-2 text-left hover:border-[#141413] transition-colors cursor-pointer"
              >
                <p className="text-xs font-bold text-[#141413]">Demo User</p>
                <p className="text-[11px] text-stone-500 truncate">alex@eventpulse.com</p>
              </button>
              <button
                type="button"
                onClick={() => quickFillDemo('admin@eventpulse.com', 'Admin@123')}
                className="rounded-xl border border-amber-300 bg-amber-50/70 px-3 py-2 text-left hover:border-amber-500 transition-colors cursor-pointer"
              >
                <p className="text-xs font-bold text-amber-900">Demo Admin</p>
                <p className="text-[11px] text-amber-800/80 truncate">admin@eventpulse.com</p>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
