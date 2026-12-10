import { Calendar, MapPin, Pencil, PlusCircle, Trash2, Users } from 'lucide-react';
import { EventItem } from '../types';
import { formatCurrency, formatEventDate, getCategoryStyle, isPastEvent } from '../utils/format';

interface EventCardProps {
  event: EventItem;
  isAdmin: boolean;
  onBook: (event: EventItem) => void;
  onEdit: (event: EventItem) => void;
  onAddSeats: (event: EventItem) => void;
  onDelete: (event: EventItem) => void;
}

export function EventCard({
  event,
  isAdmin,
  onBook,
  onEdit,
  onAddSeats,
  onDelete,
}: EventCardProps) {
  const past = isPastEvent(event.dateTime);
  const soldOut = event.seatsAvailable <= 0;
  const bookDisabled = past || soldOut;
  const style = getCategoryStyle(event.category);

  const bookLabel = past ? 'Event Started' : soldOut ? 'Sold Out' : 'Book';

  return (
    <article className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-800/90 bg-slate-900/75 shadow-lg transition-all duration-200 hover:border-indigo-500/40 hover:shadow-indigo-950/40">
      <div className={`bg-gradient-to-br ${style.accent} p-5 pb-4 border-b border-slate-800/70`}>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style.badge}`}
          >
            {style.label}
          </span>
          <span className="rounded-md bg-slate-950/60 px-2 py-0.5 font-mono text-[11px] text-slate-300 border border-slate-700/60">
            {event.eventCode}
          </span>
        </div>

        <h3 className="text-lg font-bold text-white leading-snug line-clamp-2 group-hover:text-indigo-200 transition-colors">
          {event.name}
        </h3>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
        <div className="space-y-2.5 text-sm text-slate-300">
          <div className="flex items-center gap-2.5">
            <Calendar className="h-4 w-4 text-indigo-400 shrink-0" />
            <span>{formatEventDate(event.dateTime)}</span>
          </div>
          <div className="flex items-center gap-2.5">
            <MapPin className="h-4 w-4 text-indigo-400 shrink-0" />
            <span className="truncate">{event.venue}</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Users className="h-4 w-4 text-indigo-400 shrink-0" />
            <span
              className={
                soldOut
                  ? 'font-semibold text-rose-400'
                  : event.seatsAvailable <= 15
                    ? 'font-semibold text-amber-300'
                    : 'text-slate-300'
              }
            >
              {soldOut ? '0 seats left — Sold Out' : `${event.seatsAvailable} seats available`}
            </span>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-800/80 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Ticket Price</p>
              <p className="text-xl font-extrabold text-white">
                {formatCurrency(event.ticketPrice)}
              </p>
            </div>

            <button
              type="button"
              disabled={bookDisabled}
              onClick={() => onBook(event)}
              className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition-all ${
                bookDisabled
                  ? 'cursor-not-allowed bg-slate-800 text-slate-500 border border-slate-700/70'
                  : 'cursor-pointer bg-indigo-600 text-white shadow-lg shadow-indigo-600/25 hover:bg-indigo-500 active:scale-[0.98]'
              }`}
            >
              {bookLabel}
            </button>
          </div>

          {isAdmin && (
            <div className="flex items-center justify-between gap-1.5 pt-2 border-t border-slate-800/60">
              <button
                type="button"
                onClick={() => onAddSeats(event)}
                className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-slate-800/80 px-2.5 py-1.5 text-xs font-medium text-emerald-300 hover:bg-emerald-500/15 transition-colors cursor-pointer"
              >
                <PlusCircle className="h-3.5 w-3.5" />
                Add Seats
              </button>
              <button
                type="button"
                onClick={() => onEdit(event)}
                className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-slate-800/80 px-2.5 py-1.5 text-xs font-medium text-sky-300 hover:bg-sky-500/15 transition-colors cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => onDelete(event)}
                className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-slate-800/80 px-2.5 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/15 transition-colors cursor-pointer"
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

