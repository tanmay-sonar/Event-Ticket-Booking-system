import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, Ticket } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiClient } from '../api/client';
import { BookingCard } from '../components/BookingCard';
import { useAuth } from '../context/AuthContext';
import { BookingItem } from '../types';
import { formatCurrency } from '../utils/format';

interface MyBookingsPageProps {
  onNotify: (type: 'success' | 'error', message: string) => void;
}

export function MyBookingsPage({ onNotify }: MyBookingsPageProps) {
  const { token } = useAuth();
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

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

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            My Bookings
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            View your confirmed reservations and cancel tickets before an event starts.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-2 text-center">
            <p className="text-lg font-bold text-white">{totalTickets}</p>
            <p className="text-[11px] text-slate-400">Active Tickets</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-2 text-center">
            <p className="text-lg font-bold text-emerald-400">{formatCurrency(totalSpent)}</p>
            <p className="text-[11px] text-slate-400">Confirmed Total</p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-32 rounded-2xl border border-slate-800 bg-slate-900/50 animate-pulse"
            />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/30 p-12 text-center space-y-4">
          <Ticket className="mx-auto h-10 w-10 text-slate-500" />
          <div>
            <h2 className="text-lg font-bold text-white">You have no bookings yet</h2>
            <p className="mt-1 text-sm text-slate-400">
              Explore upcoming concerts, conferences, sports, and theatre shows to reserve seats.
            </p>
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors"
          >
            Browse Upcoming Events
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              cancelling={cancellingId === booking.id}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </main>
  );
}

