import { useState } from 'react';
import { Minus, Plus, ShieldCheck, Ticket, X } from 'lucide-react';
import { EventItem } from '../types';
import { formatCurrency, formatEventDate } from '../utils/format';

interface BookTicketsModalProps {
  event: EventItem;
  onClose: () => void;
  onConfirm: (tickets: number) => Promise<void>;
}

const QUICK_PICKS = [1, 2, 4, 6];

export function BookTicketsModal({ event, onClose, onConfirm }: BookTicketsModalProps) {
  const [tickets, setTickets] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const maxSeats = event.seatsAvailable;
  const totalPrice = event.ticketPrice * tickets;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!Number.isInteger(tickets) || tickets < 1 || tickets > maxSeats) {
      setError(`Please select between 1 and ${maxSeats} tickets.`);
      return;
    }

    setSubmitting(true);
    try {
      await onConfirm(tickets);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Booking failed');
      setSubmitting(false);
    }
  };

  return (
    <div
      className="animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-modal-title"
    >
      <div className="animate-modal-pop w-full max-w-md overflow-hidden rounded-2xl border border-zinc-800 bg-[#13131A] shadow-2xl">
        <div className="bg-[#09090D] px-6 py-4 border-b border-zinc-800 flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono-code text-[11px] font-bold uppercase tracking-wider text-rose-400">
              <Ticket className="h-3.5 w-3.5" />
              Box Office Checkout
            </span>
            <h2 id="book-modal-title" className="mt-1 font-display text-xl font-bold text-white">
              {event.name}
            </h2>
            <p className="mt-0.5 text-xs text-zinc-400">
              {formatEventDate(event.dateTime)} · {event.venue}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Quick Ticket Count Selector */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label htmlFor="ticket-qty" className="text-sm font-semibold text-zinc-100">
                Select Tickets
              </label>
              <span className="text-xs font-semibold text-emerald-400">
                {maxSeats} seats available
              </span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-1.5">
                {QUICK_PICKS.filter((q) => q <= maxSeats).map((qty) => (
                  <button
                    key={qty}
                    type="button"
                    onClick={() => setTickets(qty)}
                    className={`h-9 w-9 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                      tickets === qty
                        ? 'border-rose-500 bg-rose-600 text-white'
                        : 'border-zinc-800 bg-[#09090D] text-zinc-300 hover:border-zinc-600'
                    }`}
                  >
                    {qty}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setTickets((t) => Math.max(1, t - 1))}
                  disabled={tickets <= 1}
                  aria-label="Decrease tickets"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-700 bg-zinc-900 text-white hover:bg-zinc-800 disabled:opacity-40 cursor-pointer"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <input
                  id="ticket-qty"
                  type="number"
                  min={1}
                  max={maxSeats}
                  value={tickets}
                  onChange={(e) => setTickets(Math.max(1, Number(e.target.value) || 1))}
                  className="w-14 rounded-lg border border-zinc-700 bg-[#09090D] px-2 py-1.5 text-center font-mono-code text-sm font-bold text-white focus:border-rose-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setTickets((t) => Math.min(maxSeats, t + 1))}
                  disabled={tickets >= maxSeats}
                  aria-label="Increase tickets"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-700 bg-zinc-900 text-white hover:bg-zinc-800 disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Itemized Rupee Receipt */}
          <div className="rounded-xl border border-zinc-800 bg-[#09090D] p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>
                Ticket price ({tickets} × {formatCurrency(event.ticketPrice)})
              </span>
              <span className="font-semibold text-zinc-100">{formatCurrency(totalPrice)}</span>
            </div>
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Booking &amp; convenience fee</span>
              <span className="font-semibold text-emerald-400">Rs. 0 (Free)</span>
            </div>
            <div className="pt-2.5 border-t border-dashed border-zinc-700 flex items-center justify-between">
              <span className="text-sm font-bold text-white">Total Payable</span>
              <span className="font-display text-2xl font-bold text-amber-400">
                {formatCurrency(totalPrice)}
              </span>
            </div>
          </div>

          <p className="flex items-center gap-1.5 text-[11px] text-zinc-400">
            <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
            Free cancellation anytime before the event starts.
          </p>

          {error && (
            <p className="rounded-xl bg-rose-500/15 border border-rose-500/35 px-3 py-2 text-sm text-rose-300">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-zinc-700 px-4 py-2.5 text-sm font-semibold text-zinc-300 hover:bg-zinc-800 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-rose-950/60 hover:bg-rose-500 disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'Confirming...' : `Pay ${formatCurrency(totalPrice)} & Confirm`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
