import { useState } from 'react';
import { Bookmark, Calendar, Check, Copy, MapPin, Ticket, Users, X } from 'lucide-react';
import { EventItem } from '../types';
import { formatCurrency, formatEventDate, getCategoryStyle, isPastEvent } from '../utils/format';
import { PosterArtwork } from './PosterArtwork';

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
      className="animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
    >
      <div className="animate-modal-pop w-full max-w-xl overflow-hidden rounded-2xl border border-zinc-800 bg-[#13131A] shadow-2xl">
        <div className="relative">
          <PosterArtwork category={event.category} compact />
          <div className="absolute inset-x-5 top-4 flex items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide backdrop-blur-md ${theme.pill}`}
              >
                {theme.label}
              </span>
              <button
                type="button"
                onClick={copyCode}
                className="inline-flex items-center gap-1 rounded-md border border-zinc-700 bg-black/60 px-2 py-0.5 font-mono-code text-xs text-zinc-200 hover:border-zinc-500 cursor-pointer"
              >
                {event.eventCode}
                {copied ? (
                  <Check className="h-3 w-3 text-emerald-400" />
                ) : (
                  <Copy className="h-3 w-3 text-zinc-400" />
                )}
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onToggleSave(event.id)}
                aria-label={saved ? 'Remove from saved events' : 'Save event'}
                className="rounded-lg border border-zinc-700 bg-black/55 p-2 text-zinc-200 hover:text-amber-300 cursor-pointer"
              >
                <Bookmark className={`h-4 w-4 ${saved ? 'fill-amber-400 text-amber-400' : ''}`} />
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="rounded-lg border border-zinc-700 bg-black/55 p-2 text-zinc-300 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="absolute inset-x-6 bottom-3">
            <h2 id="detail-modal-title" className="font-display text-2xl font-bold text-white">
              {event.name}
            </h2>
          </div>
        </div>

        <div className="p-6 space-y-5">
          <p className="text-sm leading-relaxed text-zinc-300">
            {event.description ||
              'Reserve your verified seats now for instant digital pass issuance and flexible pre-event cancellation.'}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-zinc-800 bg-[#09090D] p-4">
            <div className="flex items-start gap-2.5">
              <Calendar className="h-4 w-4 text-rose-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                  Date &amp; Time
                </p>
                <p className="text-sm font-semibold text-white">
                  {formatEventDate(event.dateTime)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <MapPin className="h-4 w-4 text-rose-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                  Venue
                </p>
                <p className="text-sm font-semibold text-white">{event.venue}</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Users className="h-4 w-4 text-rose-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                  Availability
                </p>
                <p className="text-sm font-semibold text-white">
                  {soldOut ? 'Sold Out (0 seats)' : `${event.seatsAvailable} seats remaining`}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Ticket className="h-4 w-4 text-rose-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                  Ticket Price
                </p>
                <p className="text-sm font-bold text-amber-400">
                  {formatCurrency(event.ticketPrice)}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2 border-t border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-zinc-700 px-4 py-2.5 text-sm font-semibold text-zinc-300 hover:bg-zinc-800 cursor-pointer"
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
                  ? 'cursor-not-allowed bg-zinc-800 text-zinc-500 border border-zinc-700'
                  : 'cursor-pointer bg-rose-600 text-white hover:bg-rose-500'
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
