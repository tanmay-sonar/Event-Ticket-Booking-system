import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowRight, Search, Ticket } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiClient } from '../api/client';
import { BookingCard } from '../components/BookingCard';
import { TicketPassModal } from '../components/TicketPassModal';
import { useAuth } from '../context/AuthContext';
import { BookingItem } from '../types';
import { formatCurrency, isPastEvent } from '../utils/format';

interface MyBookingsPageProps {
  onNotify: (type: 'success' | 'error', message: string) => void;
}

type BookingFilterTab = 'all' | 'upcoming' | 'cancelled';

export function MyBookingsPage({ onNotify }: MyBookingsPageProps) {
  const { token, user } = useAuth();
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [statusTab, setStatusTab] = useState<BookingFilterTab>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [passTarget, setPassTarget] = useState<BookingItem | null>(null);
  const [cancelTarget, setCancelTarget] = useState<BookingItem | null>(null);

  const loadBookings = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await apiClient.getMyBookings(token);
      setBookings(res.bookings);
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  }, [token, onNotify]);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  const handleConfirmCancel = async () => {
    if (!token || !cancelTarget) return;
    setCancellingId(cancelTarget.id);
    try {
      await apiClient.cancelBooking(token, cancelTarget.id);
      onNotify('success', `Cancelled booking for ${cancelTarget.event.name}`);
      setCancelTarget(null);
      await loadBookings();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Could not cancel booking');
    } finally {
      setCancellingId(null);
    }
  };

  const confirmed = bookings.filter((b) => b.status === 'confirmed');
  const totalTickets = confirmed.reduce((sum, b) => sum + b.tickets, 0);
  const totalSpent = confirmed.reduce((sum, b) => sum + b.totalPrice, 0);

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (statusTab === 'upcoming' && (b.status !== 'confirmed' || isPastEvent(b.event.dateTime))) {
        return false;
      }
      if (statusTab === 'cancelled' && b.status !== 'cancelled') {
        return false;
      }
      if (searchTerm.trim()) {
        const q = searchTerm.trim().toLowerCase();
        return (
          b.event.name.toLowerCase().includes(q) ||
          b.event.eventCode.toLowerCase().includes(q) ||
          b.event.venue.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [bookings, statusTab, searchTerm]);

  return (
    <main className="animate-page-enter mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-zinc-800">
        <div>
          <p className="font-mono-code text-xs font-semibold uppercase tracking-widest text-rose-400">
            Reservations &amp; Passes
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-white">
            My Bookings
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Access your scannable E-Tickets or cancel confirmed passes before an event begins.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-zinc-800 bg-[#13131A] px-4 py-2.5 text-center">
            <p className="font-display text-xl font-bold text-white">{totalTickets}</p>
            <p className="font-mono-code text-[10px] uppercase tracking-wider text-zinc-400">
              Active Tickets
            </p>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-[#13131A] px-4 py-2.5 text-center">
            <p className="font-display text-xl font-bold text-amber-400">
              {formatCurrency(totalSpent)}
            </p>
            <p className="font-mono-code text-[10px] uppercase tracking-wider text-zinc-400">
              Confirmed Paid
            </p>
          </div>
        </div>
      </div>

      {bookings.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {(
              [
                { key: 'all', label: `All (${bookings.length})` },
                {
                  key: 'upcoming',
                  label: `Upcoming (${confirmed.filter((b) => !isPastEvent(b.event.dateTime)).length})`,
                },
                {
                  key: 'cancelled',
                  label: `Cancelled (${bookings.filter((b) => b.status === 'cancelled').length})`,
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusTab(tab.key)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                  statusTab === tab.key
                    ? 'bg-rose-600 text-white border-rose-500'
                    : 'bg-[#13131A] text-zinc-300 border-zinc-800 hover:border-zinc-600'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              placeholder="Filter your bookings..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-xl border border-zinc-800 bg-[#13131A] pl-9 pr-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-rose-500 focus:outline-none"
            />
          </div>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-32 rounded-2xl border border-zinc-800 bg-[#13131A]/70 animate-pulse"
            />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-800 bg-[#13131A]/50 p-12 text-center space-y-4">
          <Ticket className="mx-auto h-10 w-10 text-zinc-500" />
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              You have no bookings yet
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              Explore upcoming concerts, conferences, sports, and theatre shows to reserve seats.
            </p>
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-500 transition-colors"
          >
            Browse Upcoming Events
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-800 bg-[#13131A]/50 p-10 text-center text-sm text-zinc-400">
          No bookings match the selected filter.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking, idx) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              index={idx}
              cancelling={cancellingId === booking.id}
              onCancel={setCancelTarget}
              onViewPass={setPassTarget}
            />
          ))}
        </div>
      )}

      {passTarget && (
        <TicketPassModal
          booking={passTarget}
          attendeeName={user?.name ?? 'Guest'}
          onClose={() => setPassTarget(null)}
        />
      )}

      {cancelTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-booking-title"
        >
          <div className="w-full max-w-sm rounded-2xl border border-zinc-800 bg-[#13131A] p-6 shadow-2xl space-y-4">
            <h2 id="cancel-booking-title" className="font-display text-lg font-bold text-white">
              Cancel Booking?
            </h2>
            <p className="text-sm text-zinc-300">
              Are you sure you want to cancel your{' '}
              <strong>
                {cancelTarget.tickets} {cancelTarget.tickets === 1 ? 'ticket' : 'tickets'}
              </strong>{' '}
              for <strong>{cancelTarget.event.name}</strong> ({formatCurrency(cancelTarget.totalPrice)})?
              Your seats will be returned to the event.
            </p>
            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                disabled={cancellingId === cancelTarget.id}
                className="rounded-xl border border-zinc-700 px-4 py-2 text-sm font-semibold text-zinc-300 hover:bg-zinc-800 cursor-pointer"
              >
                Keep Booking
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                disabled={cancellingId === cancelTarget.id}
                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-500 disabled:opacity-50 cursor-pointer"
              >
                {cancellingId === cancelTarget.id ? 'Cancelling...' : 'Confirm Cancellation'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
