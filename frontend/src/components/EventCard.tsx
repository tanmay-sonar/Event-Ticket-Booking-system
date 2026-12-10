import { Bookmark, Clock, Info, MapPin, Pencil, PlusCircle, Trash2 } from 'lucide-react';
import { EventItem } from '../types';
import { formatCurrency, getCalendarParts, getCategoryStyle, isPastEvent } from '../utils/format';

interface EventCardProps {
  event: EventItem;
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
    <article className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E5E1D8] bg-white shadow-[0_1px_3px_rgba(20,20,19,0.04)] transition-all duration-200 hover:border-stone-400 hover:shadow-[0_10px_28px_rgba(20,20,19,0.08)]">
      {/* Category Header Strip */}
      <div className={`${theme.stripBg} px-5 py-3 border-b border-[#EFECE4] flex items-center justify-between gap-2`}>
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${theme.pill}`}
          >
            {theme.label}
          </span>
          <span className="font-mono-code text-[11px] font-medium text-stone-500">
            {event.eventCode}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onToggleSave(event.id)}
          aria-label={saved ? 'Remove from saved events' : 'Save event'}
          title={saved ? 'Remove from saved' : 'Save event'}
          className="rounded-lg p-1.5 text-stone-500 hover:bg-white/80 hover:text-[#D9381E] transition-colors cursor-pointer"
        >
          <Bookmark className={`h-4 w-4 ${saved ? 'fill-[#D9381E] text-[#D9381E]' : ''}`} />
        </button>
      </div>

      {/* Main Content */}
      <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
        <div className="space-y-3">
          <div className="flex items-start gap-3.5">
            {/* Editorial Tear-off Calendar Block */}
            <div className="flex flex-col items-center justify-center rounded-xl border border-[#E5E1D8] bg-[#FAF8F4] px-2.5 py-1.5 min-w-[54px] shrink-0 text-center">
              <span className="font-mono-code text-[10px] font-bold uppercase tracking-widest text-[#D9381E]">
                {cal.month}
              </span>
              <span className="font-display text-xl font-bold leading-tight text-[#141413]">
                {cal.day}
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <button
                type="button"
                onClick={() => onViewDetails(event)}
                className="text-left cursor-pointer group/title"
              >
                <h3 className="font-display text-lg font-bold text-[#141413] leading-snug line-clamp-2 group-hover/title:text-[#D9381E] transition-colors">
                  {event.name}
                </h3>
              </button>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-stone-500">
                <Clock className="h-3.5 w-3.5 shrink-0" />
                <span>{cal.time}</span>
              </p>
            </div>
          </div>

          {event.description && (
            <p className="text-xs leading-relaxed text-stone-600 line-clamp-2">
              {event.description}
            </p>
          )}

          <div className="flex items-center gap-1.5 text-xs font-medium text-stone-700">
            <MapPin className="h-3.5 w-3.5 text-stone-400 shrink-0" />
            <span className="truncate">{event.venue}</span>
          </div>

          {/* Seat Availability Pill */}
          <div className="flex items-center justify-between gap-2 pt-1">
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                soldOut
                  ? 'text-rose-700'
                  : lowSeats
                    ? 'text-amber-700'
                    : 'text-emerald-700'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  soldOut ? 'bg-rose-600' : lowSeats ? 'bg-amber-500' : 'bg-emerald-600'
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
              className="inline-flex items-center gap-1 text-xs font-semibold text-stone-500 hover:text-[#141413] transition-colors cursor-pointer"
            >
              <Info className="h-3.5 w-3.5" />
              Details
            </button>
          </div>
        </div>

        {/* Ticket Stub Footer */}
        <div className="pt-3.5 border-t border-dashed border-[#DDD8CE] space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-500">
                Per Ticket
              </p>
              <p className="font-display text-xl font-bold text-[#141413]">
                {formatCurrency(event.ticketPrice)}
              </p>
            </div>

            <button
              type="button"
              disabled={bookDisabled}
              onClick={() => onBook(event)}
              className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition-all ${
                bookDisabled
                  ? 'cursor-not-allowed bg-stone-100 text-stone-400 border border-stone-200'
                  : 'cursor-pointer bg-[#D9381E] text-white shadow-sm hover:bg-[#B82D16] active:scale-[0.98]'
              }`}
            >
              {bookLabel}
            </button>
          </div>

          {isAdmin && (
            <div className="flex items-center justify-between gap-1.5 pt-2.5 border-t border-[#EFECE4]">
              <button
                type="button"
                onClick={() => onAddSeats(event)}
                className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-2 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors cursor-pointer"
              >
                <PlusCircle className="h-3.5 w-3.5" />
                Add Seats
              </button>
              <button
                type="button"
                onClick={() => onEdit(event)}
                className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-stone-100 border border-stone-200 px-2 py-1.5 text-xs font-semibold text-stone-800 hover:bg-stone-200 transition-colors cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => onDelete(event)}
                className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-rose-50 border border-rose-200 px-2 py-1.5 text-xs font-semibold text-rose-800 hover:bg-rose-100 transition-colors cursor-pointer"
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
