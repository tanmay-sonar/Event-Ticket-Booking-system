import { useState } from 'react';
import { PlusCircle, X } from 'lucide-react';
import { EventItem } from '../types';

interface AddSeatsModalProps {
  event: EventItem;
  onClose: () => void;
  onConfirm: (seats: number) => Promise<void>;
}

const PRESETS = [10, 25, 50, 100];

export function AddSeatsModal({ event, onClose, onConfirm }: AddSeatsModalProps) {
  const [seats, setSeats] = useState('25');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = Number(seats);
    if (!Number.isInteger(parsed) || parsed < 1) {
      setError('Please enter a whole number of at least 1 seat.');
      return;
    }

    setSubmitting(true);
    try {
      await onConfirm(parsed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add seats');
      setSubmitting(false);
    }
  };

  return (
    <div
      className="animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-seats-modal-title"
    >
      <div className="animate-modal-pop w-full max-w-sm rounded-2xl border border-zinc-800 bg-[#13131A] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono-code text-[11px] font-bold uppercase tracking-wider text-emerald-400">
              <PlusCircle className="h-3.5 w-3.5" />
              Seat Inventory
            </span>
            <h2 id="add-seats-modal-title" className="mt-1 font-display text-lg font-bold text-white">
              Add Seats — {event.name}
            </h2>
            <p className="mt-1 text-xs text-zinc-400">
              Current seats available:{' '}
              <strong className="text-white">{event.seatsAvailable}</strong>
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

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center gap-2">
            {PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setSeats(String(preset))}
                className={`flex-1 rounded-lg border py-1.5 text-xs font-semibold cursor-pointer ${
                  seats === String(preset)
                    ? 'border-emerald-500 bg-emerald-600 text-white'
                    : 'border-zinc-800 bg-[#09090D] text-zinc-300 hover:border-zinc-600'
                }`}
              >
                +{preset}
              </button>
            ))}
          </div>

          <div>
            <label htmlFor="seats-to-add" className="block text-xs font-semibold text-zinc-300 mb-1">
              Additional Seats
            </label>
            <input
              id="seats-to-add"
              type="number"
              min="1"
              step="1"
              required
              value={seats}
              onChange={(e) => setSeats(e.target.value)}
              className="w-full rounded-xl border border-zinc-800 bg-[#09090D] px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>

          {error && (
            <p className="rounded-xl bg-rose-500/15 border border-rose-500/35 px-3 py-2 text-sm text-rose-300">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-zinc-700 px-4 py-2 text-sm font-semibold text-zinc-300 hover:bg-zinc-800 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'Updating...' : 'Add Seats'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
