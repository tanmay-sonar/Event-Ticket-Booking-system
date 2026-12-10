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

  const handleCancel = async (booking: BookingItem) => {
    if (!token) return;
    setCancellingId(booking.id);
    try {
      await apiClient.cancelBooking(token, booking.id);
      onNotify('success', `Cancelled booking for ${booking.event.name}`);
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
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E5E1D8]">
        <div>
          <p className="font-mono-code text-xs font-semibold uppercase tracking-widest text-[#D9381E]">
            Reservations &amp; Passes
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#141413]">
            My Bookings
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Access your scannable E-Tickets or cancel confirmed passes before an event begins.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-[#E5E1D8] bg-white px-4 py-2.5 text-center shadow-2xs">
            <p className="font-display text-xl font-bold text-[#141413]">{totalTickets}</p>
            <p className="font-mono-code text-[10px] uppercase tracking-wider text-stone-500">
              Active Tickets
            </p>
          </div>
          <div className="rounded-xl border border-[#E5E1D8] bg-white px-4 py-2.5 text-center shadow-2xs">
            <p className="font-display text-xl font-bold text-emerald-700">
              {formatCurrency(totalSpent)}
            </p>
            <p className="font-mono-code text-[10px] uppercase tracking-wider text-stone-500">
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
                    ? 'bg-[#141413] text-white border-[#141413]'
                    : 'bg-white text-stone-700 border-[#E5E1D8] hover:border-stone-400'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              placeholder="Filter your bookings..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-xl border border-[#E5E1D8] bg-white pl-9 pr-3 py-2 text-sm text-[#141413] placeholder:text-stone-400 focus:border-[#141413] focus:outline-none"
            />
          </div>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-32 rounded-2xl border border-[#E5E1D8] bg-white/70 animate-pulse"
            />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center space-y-4">
          <Ticket className="mx-auto h-10 w-10 text-stone-400" />
          <div>
            <h2 className="font-display text-lg font-bold text-[#141413]">
              You have no bookings yet
            </h2>
            <p className="mt-1 text-sm text-stone-500">
              Explore upcoming concerts, conferences, sports, and theatre shows to reserve seats.
            </p>
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl bg-[#D9381E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#B82D16] transition-colors"
          >
            Browse Upcoming Events
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center text-sm text-stone-500">
          No bookings match the selected filter.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              cancelling={cancellingId === booking.id}
              onCancel={handleCancel}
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
    </main>
  );
}
