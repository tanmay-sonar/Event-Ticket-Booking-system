import { Bookmark, Clock, Info, MapPin, Pencil, PlusCircle, Trash2 } from 'lucide-react';
import { EventItem } from '../types';
import { formatCurrency, getCalendarParts, getCategoryStyle, isPastEvent } from '../utils/format';
import { PosterArtwork } from './PosterArtwork';

interface EventCardProps {
  event: EventItem;
  index?: number;
  isAdmin: boolean;
  saved: boolean;
  onToggleSave: (eventId: string) => void;
  onViewDetails: (event: EventItem) => void;
  onBook: (event: EventItem) => void;
  onEdit: (event: EventItem) => void;
  onAddSeats: (event: EventItem) => void;
  onDelete: (event: EventItem) => void;
}

export function EventCard({
  event,
  index = 0,
  isAdmin,
  saved,
  onToggleSave,
  onViewDetails,
  onBook,
  onEdit,
  onAddSeats,
  onDelete,
}: EventCardProps) {
  const past = isPastEvent(event.dateTime);
  const soldOut = event.seatsAvailable <= 0;
  const lowSeats = !soldOut && event.seatsAvailable <= 20;
  const bookDisabled = past || soldOut;
  const theme = getCategoryStyle(event.category);
  const cal = getCalendarParts(event.dateTime);

  const bookLabel = past ? 'Event Started' : soldOut ? 'Sold Out' : 'Book';

  return (
    <article
      style={{ animationDelay: `${Math.min(index * 55, 330)}ms` }}
      className="animate-fade-in-up group flex flex-col justify-between overflow-hidden rounded-2xl border border-zinc-800/90 bg-[#13131A] shadow-lg transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-rose-500/40 hover:shadow-[0_16px_36px_rgba(225,29,72,0.12)]"
    >
      {/* Visual Poster Header */}
      <div className="relative overflow-hidden">
        <div className="transition-transform duration-500 ease-out group-hover:scale-105">
          <PosterArtwork category={event.category} compact />
        </div>

        {/* Overlay Badges on Poster */}
        <div className="absolute inset-x-4 top-3.5 flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide backdrop-blur-md transition-transform duration-200 group-hover:scale-[1.03] ${theme.pill}`}
          >
            {theme.label}
          </span>

          <button
            type="button"
            onClick={() => onToggleSave(event.id)}
            aria-label={saved ? 'Remove from saved events' : 'Save event'}
            title={saved ? 'Remove from saved' : 'Save event'}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/45 text-zinc-200 backdrop-blur-md hover:border-amber-400 hover:text-amber-300 active:scale-125 transition-all duration-200 cursor-pointer"
          >
            <Bookmark
              className={`h-4 w-4 transition-transform duration-200 ${
                saved ? 'fill-amber-400 text-amber-400 scale-110' : ''
              }`}
            />
          </button>
        </div>

        {/* Overlaid Date Badge + Event Code */}
        <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex flex-col items-center justify-center rounded-xl border border-zinc-700/80 bg-[#09090D]/90 px-2.5 py-1 min-w-[48px] text-center backdrop-blur-md">
              <span className="font-mono-code text-[10px] font-bold uppercase tracking-widest text-rose-400">
                {cal.month}
              </span>
              <span className="font-display text-lg font-bold leading-tight text-white">
                {cal.day}
              </span>
            </div>
            <span className="inline-flex items-center gap-1 rounded-lg bg-black/60 px-2 py-1 text-[11px] font-medium text-zinc-200 backdrop-blur-sm">
              <Clock className="h-3 w-3 text-amber-400" />
              {cal.time}
            </span>
          </div>

          <span className="rounded-md border border-zinc-700/80 bg-[#09090D]/85 px-2 py-0.5 font-mono-code text-[11px] text-zinc-300">
            {event.eventCode}
          </span>
        </div>
      </div>

      {/* Poster Card Body */}
      <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() => onViewDetails(event)}
            className="text-left cursor-pointer group/title block w-full"
          >
            <h3 className="font-display text-lg font-bold text-white leading-snug line-clamp-2 group-hover/title:text-rose-400 transition-colors duration-200">
              {event.name}
            </h3>
          </button>

          {event.description && (
            <p className="text-xs leading-relaxed text-zinc-400 line-clamp-2">
              {event.description}
            </p>
          )}

          <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-300 pt-0.5">
            <MapPin className="h-3.5 w-3.5 text-rose-400 shrink-0" />
            <span className="truncate">{event.venue}</span>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                soldOut
                  ? 'text-rose-400'
                  : lowSeats
                    ? 'text-amber-400'
                    : 'text-emerald-400'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  soldOut
                    ? 'bg-rose-500'
                    : lowSeats
                      ? 'bg-amber-400 animate-pulse'
                      : 'bg-emerald-400'
                }`}
              />
              {soldOut
                ? 'Sold Out'
                : lowSeats
                  ? `Only ${event.seatsAvailable} seats left`
                  : `${event.seatsAvailable} seats available`}
            </span>

            <button
              type="button"
              onClick={() => onViewDetails(event)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-400 hover:text-white transition-colors cursor-pointer"
            >
              <Info className="h-3.5 w-3.5" />
              Details
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-3.5 border-t border-zinc-800/90 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                Per Ticket
              </p>
              <p className="font-display text-xl font-bold text-white">
                {formatCurrency(event.ticketPrice)}
              </p>
            </div>

            <button
              type="button"
              disabled={bookDisabled}
              onClick={() => onBook(event)}
              className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition-all duration-200 ${
                bookDisabled
                  ? 'cursor-not-allowed bg-zinc-800/80 text-zinc-500 border border-zinc-700/60'
                  : 'cursor-pointer bg-rose-600 text-white shadow-lg shadow-rose-950/50 hover:bg-rose-500 hover:shadow-rose-900/60 active:scale-95'
              }`}
            >
              {bookLabel}
            </button>
          </div>

          {isAdmin && (
            <div className="flex items-center justify-between gap-1.5 pt-2.5 border-t border-zinc-800/70">
              <button
                type="button"
                onClick={() => onAddSeats(event)}
                className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-emerald-500/10 border border-emerald-500/25 px-2 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 active:scale-95 transition-all cursor-pointer"
              >
                <PlusCircle className="h-3.5 w-3.5" />
                Add Seats
              </button>
              <button
                type="button"
                onClick={() => onEdit(event)}
                className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-zinc-800/80 border border-zinc-700/70 px-2 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-zinc-700 active:scale-95 transition-all cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => onDelete(event)}
                className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-rose-500/10 border border-rose-500/25 px-2 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 active:scale-95 transition-all cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
