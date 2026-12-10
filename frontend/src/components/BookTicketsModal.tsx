import { useState } from 'react';
import { Minus, Plus, Ticket, X } from 'lucide-react';
import { EventItem } from '../types';
import { formatCurrency, formatEventDate } from '../utils/format';

interface BookTicketsModalProps {
  event: EventItem;
  onClose: () => void;
  onConfirm: (tickets: number) => Promise<void>;
}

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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-400">
              <Ticket className="h-3.5 w-3.5" />
              Book Tickets
            </span>
            <h2 id="book-modal-title" className="mt-1 text-xl font-bold text-white">
              {event.name}
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              {formatEventDate(event.dateTime)} · {event.venue}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-400">Price per ticket</span>
              <span className="font-semibold text-white">{formatCurrency(event.ticketPrice)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-400">Seats available</span>
              <span className="font-semibold text-emerald-400">{maxSeats}</span>
            </div>

            <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
              <label htmlFor="ticket-qty" className="text-sm font-medium text-slate-200">
                Number of tickets
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTickets((t) => Math.max(1, t - 1))}
                  disabled={tickets <= 1}
                  aria-label="Decrease tickets"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-white hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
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
                  className="w-16 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-center text-sm font-bold text-white focus:border-indigo-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setTickets((t) => Math.min(maxSeats, t + 1))}
                  disabled={tickets >= maxSeats}
                  aria-label="Increase tickets"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-white hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-indigo-500/10 border border-indigo-500/30 px-4 py-3">
            <span className="text-sm font-medium text-indigo-200">Total Amount</span>
            <span className="text-2xl font-extrabold text-white">{formatCurrency(totalPrice)}</span>
          </div>

          {error && (
            <p className="rounded-xl bg-rose-500/15 border border-rose-500/30 px-3 py-2 text-sm text-rose-300">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 hover:bg-indigo-500 disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'Confirming...' : `Confirm Booking`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

