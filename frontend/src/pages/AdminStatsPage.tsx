import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, BarChart3, RefreshCw, Ticket, Wallet } from 'lucide-react';
import { Navigate } from 'react-router-dom';
import { apiClient } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { AdminStats } from '../types';
import { formatCurrency } from '../utils/format';

export function AdminStatsPage() {
  const { token, isAdmin } = useAuth();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadStats = useCallback(async () => {
    if (!token || !isAdmin) return;
    setLoading(true);
    setError(null);
    try {
      const data = await apiClient.getAdminStats(token);
      setStats(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load admin analytics');
    } finally {
      setLoading(false);
    }
  }, [token, isAdmin]);

  useEffect(() => {
    if (isAdmin) {
      void loadStats();
    }
  }, [isAdmin, loadStats]);

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  const maxSeats =
    stats && stats.seatsSoldPerEvent.length > 0
      ? Math.max(...stats.seatsSoldPerEvent.map((e) => e.seatsSold), 1)
      : 1;

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-zinc-800">
        <div>
          <p className="font-mono-code text-xs font-semibold uppercase tracking-widest text-rose-400">
            Admin Operations
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-white">
            Admin Analytics
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Confirmed ticket volume, box-office revenue in Rs., and seats sold per event.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadStats()}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-[#13131A] px-4 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800 disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="space-y-4">
          <p className="text-sm font-medium text-zinc-400">Loading analytics...</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="h-28 rounded-2xl border border-zinc-800 bg-[#13131A] animate-pulse" />
            <div className="h-28 rounded-2xl border border-zinc-800 bg-[#13131A] animate-pulse" />
          </div>
          <div className="h-64 rounded-2xl border border-zinc-800 bg-[#13131A] animate-pulse" />
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-2xl border border-rose-500/40 bg-[#13131A] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display text-base font-bold text-white">
                Unable to load analytics
              </h2>
              <p className="text-sm text-rose-300 mt-0.5">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void loadStats()}
            className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-500 cursor-pointer shrink-0"
          >
            Retry
          </button>
        </div>
      ) : stats ? (
        <div className="space-y-6">
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-zinc-800 bg-[#13131A] p-5 flex items-center justify-between">
              <div>
                <p className="font-mono-code text-xs uppercase tracking-wider text-zinc-400">
                  Confirmed Bookings
                </p>
                <p className="mt-1 font-display text-3xl font-bold text-white">
                  {stats.totalBookings}
                </p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-zinc-900 border border-zinc-800 text-rose-400">
                <Ticket className="h-5 w-5" />
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-[#13131A] p-5 flex items-center justify-between">
              <div>
                <p className="font-mono-code text-xs uppercase tracking-wider text-zinc-400">
                  Total Revenue (Confirmed)
                </p>
                <p className="mt-1 font-display text-3xl font-bold text-white">
                  {formatCurrency(stats.totalRevenue)}
                </p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-zinc-900 border border-zinc-800 text-rose-400">
                <Wallet className="h-5 w-5" />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-zinc-800 bg-[#13131A] p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-rose-400" />
                <h2 className="font-display text-lg font-bold text-white">
                  Seats Sold per Event
                </h2>
              </div>
              <span className="font-mono-code text-xs text-zinc-400">
                {stats.seatsSoldPerEvent.length} events
              </span>
            </div>

            {stats.seatsSoldPerEvent.length === 0 ? (
              <p className="py-8 text-center text-sm text-zinc-400">
                No confirmed ticket sales recorded yet.
              </p>
            ) : (
              <div data-testid="seats-bar-chart" className="space-y-4">
                {stats.seatsSoldPerEvent.map((item) => {
                  const pct = Math.max(4, Math.round((item.seatsSold / maxSeats) * 100));
                  return (
                    <div key={item.eventId} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-3 text-sm">
                        <div className="min-w-0 flex items-center gap-2">
                          <span className="font-mono-code text-xs text-zinc-400 shrink-0">
                            {item.eventCode}
                          </span>
                          <span className="font-medium text-zinc-100 truncate">
                            {item.eventName}
                          </span>
                        </div>
                        <span className="font-mono-code text-xs font-semibold text-zinc-200 shrink-0">
                          {item.seatsSold} seats
                        </span>
                      </div>
                      <div className="h-3 w-full overflow-hidden rounded-full bg-zinc-900 border border-zinc-800">
                        <div
                          className="h-full rounded-full bg-rose-600 transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      ) : null}
    </main>
  );
}
