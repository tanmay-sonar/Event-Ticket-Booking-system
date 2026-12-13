import { Calendar, Clock, MapPin, QrCode, Ticket, XCircle } from 'lucide-react';
import { BookingItem } from '../types';
import { formatCurrency, formatEventDate, getCategoryStyle, isPastEvent } from '../utils/format';

interface BookingCardProps {
  booking: BookingItem;
  index?: number;
  cancelling: boolean;
  onCancel: (booking: BookingItem) => void;
  onViewPass?: (booking: BookingItem) => void;
}

export function BookingCard({
  booking,
  index = 0,
  cancelling,
  onCancel,
  onViewPass,
}: BookingCardProps) {
  const past = isPastEvent(booking.event.dateTime);
  const canCancel = booking.status === 'confirmed' && !past;
  const theme = getCategoryStyle(booking.event.category);

  return (
    <article
      style={{ animationDelay: `${Math.min(index * 60, 300)}ms` }}
      className="animate-fade-in-up flex flex-col sm:flex-row justify-between gap-5 rounded-2xl border border-zinc-800/90 bg-[#13131A] p-5 shadow-lg transition-all duration-200 hover:border-zinc-700"
    >
      <div className="space-y-3 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold ${
              booking.status === 'confirmed'
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                : 'bg-zinc-800 text-zinc-400 border-zinc-700'
            }`}
          >
            {booking.status === 'confirmed' ? 'Confirmed' : 'Cancelled'}
          </span>
          <span
            className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold ${theme.pill}`}
          >
            {theme.label}
          </span>
          <span className="font-mono-code text-xs text-zinc-400">{booking.event.eventCode}</span>
        </div>

        <h3 className="font-display text-lg font-bold text-white">{booking.event.name}</h3>

        <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-zinc-300">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-4 w-4 text-rose-400" />
            {formatEventDate(booking.event.dateTime)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-rose-400" />
            {booking.event.venue}
          </span>
          <span className="inline-flex items-center gap-1.5 text-zinc-500 text-xs">
            <Clock className="h-3.5 w-3.5" />
            Booked {formatEventDate(booking.bookedAt)}
          </span>
        </div>
      </div>

      {/* Perforated Stub Right Section */}
      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 border-t sm:border-t-0 sm:border-l border-dashed border-zinc-700 pt-4 sm:pt-0 sm:pl-6 min-w-[205px]">
        <div className="sm:text-right">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400">
            <Ticket className="h-3.5 w-3.5 text-rose-400" />
            <span>
              {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}
            </span>
          </div>
          <p className="font-display text-xl font-bold text-amber-400 mt-0.5">
            {formatCurrency(booking.totalPrice)}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2">
          {booking.status === 'confirmed' && onViewPass && (
            <button
              type="button"
              onClick={() => onViewPass(booking)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-100 px-3.5 py-2 text-xs font-semibold text-zinc-950 hover:bg-white transition-colors cursor-pointer"
            >
              <QrCode className="h-3.5 w-3.5" />
              View E-Ticket
            </button>
          )}

          {canCancel ? (
            <button
              type="button"
              disabled={cancelling}
              onClick={() => onCancel(booking)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 disabled:opacity-50 transition-colors cursor-pointer"
            >
              <XCircle className="h-3.5 w-3.5" />
              {cancelling ? 'Cancelling...' : 'Cancel Booking'}
            </button>
          ) : (
            <span className="text-xs font-medium text-zinc-500">
              {booking.status === 'cancelled' ? 'Tickets refunded' : 'Event already started'}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
