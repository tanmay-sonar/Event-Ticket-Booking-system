import { Calendar, Clock, MapPin, QrCode, Ticket, XCircle } from 'lucide-react';
import { BookingItem } from '../types';
import { formatCurrency, formatEventDate, getCategoryStyle, isPastEvent } from '../utils/format';

interface BookingCardProps {
  booking: BookingItem;
  cancelling: boolean;
  onCancel: (booking: BookingItem) => void;
  onViewPass?: (booking: BookingItem) => void;
}

export function BookingCard({ booking, cancelling, onCancel, onViewPass }: BookingCardProps) {
  const past = isPastEvent(booking.event.dateTime);
  const canCancel = booking.status === 'confirmed' && !past;
  const theme = getCategoryStyle(booking.event.category);

  return (
    <article className="flex flex-col sm:flex-row justify-between gap-5 rounded-2xl border border-[#E5E1D8] bg-white p-5 shadow-[0_1px_3px_rgba(20,20,19,0.04)]">
      <div className="space-y-3 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold ${
              booking.status === 'confirmed'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-stone-100 text-stone-600 border-stone-300'
            }`}
          >
            {booking.status === 'confirmed' ? 'Confirmed' : 'Cancelled'}
          </span>
          <span
            className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold ${theme.pill}`}
          >
            {theme.label}
          </span>
          <span className="font-mono-code text-xs text-stone-500">{booking.event.eventCode}</span>
        </div>

        <h3 className="font-display text-lg font-bold text-[#141413]">{booking.event.name}</h3>

        <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-stone-600">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-4 w-4 text-[#D9381E]" />
            {formatEventDate(booking.event.dateTime)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-[#D9381E]" />
            {booking.event.venue}
          </span>
          <span className="inline-flex items-center gap-1.5 text-stone-500 text-xs">
            <Clock className="h-3.5 w-3.5" />
            Booked {formatEventDate(booking.bookedAt)}
          </span>
        </div>
      </div>

      {/* Perforated Stub Right Section */}
      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 border-t sm:border-t-0 sm:border-l border-dashed border-[#D6D0C4] pt-4 sm:pt-0 sm:pl-6 min-w-[200px]">
        <div className="sm:text-right">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500">
            <Ticket className="h-3.5 w-3.5 text-[#D9381E]" />
            <span>
              {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}
            </span>
          </div>
          <p className="font-display text-xl font-bold text-[#141413] mt-0.5">
            {formatCurrency(booking.totalPrice)}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2">
          {booking.status === 'confirmed' && onViewPass && (
            <button
              type="button"
              onClick={() => onViewPass(booking)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#141413] px-3.5 py-2 text-xs font-semibold text-white hover:bg-stone-800 transition-colors cursor-pointer"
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
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-800 hover:bg-rose-100 disabled:opacity-50 transition-colors cursor-pointer"
            >
              <XCircle className="h-3.5 w-3.5" />
              {cancelling ? 'Cancelling...' : 'Cancel Booking'}
            </button>
          ) : (
            <span className="text-xs font-medium text-stone-500">
              {booking.status === 'cancelled' ? 'Tickets refunded' : 'Event already started'}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
