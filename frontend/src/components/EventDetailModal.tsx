import { useState } from 'react';
import { Bookmark, Calendar, Check, Copy, MapPin, Ticket, Users, X } from 'lucide-react';
import { EventItem } from '../types';
import { formatCurrency, formatEventDate, getCategoryStyle, isPastEvent } from '../utils/format';

interface EventDetailModalProps {
  event: EventItem;
  saved: boolean;
  onToggleSave: (eventId: string) => void;
  onClose: () => void;
  onBook: (event: EventItem) => void;
}

export function EventDetailModal({
  event,
  saved,
  onToggleSave,
  onClose,
  onBook,
}: EventDetailModalProps) {
  const [copied, setCopied] = useState(false);
  const theme = getCategoryStyle(event.category);
  const past = isPastEvent(event.dateTime);
  const soldOut = event.seatsAvailable <= 0;
  const bookDisabled = past || soldOut;

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(event.eventCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable in non-HTTPS test context
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#141413]/55 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
    >
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-[#E5E1D8] bg-white shadow-2xl">
        <div className={`${theme.stripBg} px-6 py-5 border-b border-[#E5E1D8]`}>
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide ${theme.pill}`}
                >
                  {theme.label}
                </span>
                <button
                  type="button"
                  onClick={copyCode}
                  className="inline-flex items-center gap-1 rounded-md border border-stone-300 bg-white px-2 py-0.5 font-mono-code text-xs text-stone-700 hover:border-stone-500 cursor-pointer"
                >
                  {event.eventCode}
                  {copied ? (
                    <Check className="h-3 w-3 text-emerald-600" />
                  ) : (
                    <Copy className="h-3 w-3 text-stone-400" />
                  )}
                </button>
              </div>
              <h2 id="detail-modal-title" className="font-display text-2xl font-bold text-[#141413]">
                {event.name}
              </h2>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onToggleSave(event.id)}
                aria-label={saved ? 'Remove from saved events' : 'Save event'}
                className="rounded-lg border border-[#E5E1D8] bg-white p-2 text-stone-600 hover:text-[#D9381E] cursor-pointer"
              >
                <Bookmark className={`h-4 w-4 ${saved ? 'fill-[#D9381E] text-[#D9381E]' : ''}`} />
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="rounded-lg border border-[#E5E1D8] bg-white p-2 text-stone-500 hover:text-[#141413] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-5">
          <p className="text-sm leading-relaxed text-stone-700">
            {event.description ||
              'Reserve your verified seats now for instant digital pass issuance and flexible pre-event cancellation.'}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-[#E5E1D8] bg-[#FAF8F4] p-4">
            <div className="flex items-start gap-2.5">
              <Calendar className="h-4 w-4 text-[#D9381E] mt-0.5 shrink-0" />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                  Date &amp; Time
                </p>
                <p className="text-sm font-semibold text-[#141413]">
                  {formatEventDate(event.dateTime)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <MapPin className="h-4 w-4 text-[#D9381E] mt-0.5 shrink-0" />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                  Venue
                </p>
                <p className="text-sm font-semibold text-[#141413]">{event.venue}</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Users className="h-4 w-4 text-[#D9381E] mt-0.5 shrink-0" />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                  Availability
                </p>
                <p className="text-sm font-semibold text-[#141413]">
                  {soldOut ? 'Sold Out (0 seats)' : `${event.seatsAvailable} seats remaining`}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Ticket className="h-4 w-4 text-[#D9381E] mt-0.5 shrink-0" />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                  Ticket Price
                </p>
                <p className="text-sm font-bold text-[#141413]">
                  {formatCurrency(event.ticketPrice)}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#EFECE4]">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#E5E1D8] px-4 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              disabled={bookDisabled}
              onClick={() => {
                onClose();
                onBook(event);
              }}
              className={`rounded-xl px-6 py-2.5 text-sm font-semibold transition-colors ${
                bookDisabled
                  ? 'cursor-not-allowed bg-stone-100 text-stone-400 border border-stone-200'
                  : 'cursor-pointer bg-[#D9381E] text-white hover:bg-[#B82D16]'
              }`}
            >
              {past ? 'Event Started' : soldOut ? 'Sold Out' : 'Book Tickets'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

