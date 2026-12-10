import { Calendar, Clock, MapPin, Ticket, XCircle } from 'lucide-react';
import { BookingItem } from '../types';
import { formatCurrency, formatEventDate, getCategoryStyle, isPastEvent } from '../utils/format';

interface BookingCardProps {
  booking: BookingItem;
  cancelling: boolean;
  onCancel: (booking: BookingItem) => void;
}

export function BookingCard({ booking, cancelling, onCancel }: BookingCardProps) {
  const past = isPastEvent(booking.event.dateTime);
  const canCancel = booking.status === 'confirmed' && !past;
  const style = getCategoryStyle(booking.event.category);

  return (
    <article className="flex flex-col sm:flex-row justify-between gap-5 rounded-2xl border border-slate-800/90 bg-slate-900/75 p-5 shadow-lg">
      <div className="space-y-3 flex-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
              booking.status === 'confirmed'
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                : 'bg-slate-700/40 text-slate-400 border-slate-600/50'
            }`}
          >
            {booking.status === 'confirmed' ? 'Confirmed' : 'Cancelled'}
          </span>
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style.badge}`}
          >
            {style.label}
          </span>
          <span className="font-mono text-xs text-slate-400">{booking.event.eventCode}</span>
        </div>

        <h3 className="text-lg font-bold text-white">{booking.event.name}</h3>

        <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-4 w-4 text-indigo-400" />
            {formatEventDate(booking.event.dateTime)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-indigo-400" />
            {booking.event.venue}
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-400 text-xs">
            <Clock className="h-3.5 w-3.5" />
            Booked {formatEventDate(booking.bookedAt)}
          </span>
        </div>
      </div>

      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 border-t sm:border-t-0 sm:border-l border-slate-800 pt-4 sm:pt-0 sm:pl-6 min-w-[170px]">
        <div className="sm:text-right">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
            <Ticket className="h-3.5 w-3.5 text-indigo-400" />
            <span>
              {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}
            </span>
          </div>
          <p className="text-xl font-extrabold text-white mt-0.5">
            {formatCurrency(booking.totalPrice)}
          </p>
        </div>

        {canCancel ? (
          <button
            type="button"
            disabled={cancelling}
            onClick={() => onCancel(booking)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 disabled:opacity-50 transition-colors cursor-pointer"
          >
            <XCircle className="h-4 w-4" />
            {cancelling ? 'Cancelling...' : 'Cancel Booking'}
          </button>
        ) : (
          <span className="text-xs text-slate-500">
            {booking.status === 'cancelled' ? 'Tickets refunded' : 'Event already started'}
          </span>
        )}
      </div>
    </article>
  );
}

