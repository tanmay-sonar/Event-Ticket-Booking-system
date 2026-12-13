import { useState } from 'react';
import { X } from 'lucide-react';
import { EventFormInput, EventItem } from '../types';

interface AdminEventModalProps {
  initialEvent?: EventItem | null;
  onClose: () => void;
  onSubmit: (payload: EventFormInput) => Promise<void>;
}

function toLocalDateTimeInput(isoString?: string): string {
  const date = isoString ? new Date(isoString) : new Date(Date.now() + 7 * 86400_000);
  const offsetMs = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
}

export function AdminEventModal({ initialEvent, onClose, onSubmit }: AdminEventModalProps) {
  const isEditing = Boolean(initialEvent);
  const [eventCode, setEventCode] = useState(initialEvent?.eventCode ?? '');
  const [name, setName] = useState(initialEvent?.name ?? '');
  const [description, setDescription] = useState(initialEvent?.description ?? '');
  const [venue, setVenue] = useState(initialEvent?.venue ?? '');
  const [category, setCategory] = useState(initialEvent?.category ?? 'concert');
  const [dateTime, setDateTime] = useState(toLocalDateTimeInput(initialEvent?.dateTime));
  const [ticketPrice, setTicketPrice] = useState(
    initialEvent ? String(initialEvent.ticketPrice) : '1499'
  );
  const [seatsAvailable, setSeatsAvailable] = useState(
    initialEvent ? String(initialEvent.seatsAvailable) : '100'
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsedDate = new Date(dateTime);
    if (Number.isNaN(parsedDate.getTime())) {
      setError('Please enter a valid date and time.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        eventCode: eventCode.trim(),
        name: name.trim(),
        description: description.trim(),
        venue: venue.trim(),
        category,
        dateTime: parsedDate.toISOString(),
        ticketPrice: Number(ticketPrice),
        seatsAvailable: Number(seatsAvailable),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save event');
      setSubmitting(false);
    }
  };

  return (
    <div
      className="animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-event-modal-title"
    >
      <div className="animate-modal-pop w-full max-w-lg overflow-hidden rounded-2xl border border-zinc-800 bg-[#13131A] shadow-2xl">
        <div className="bg-[#09090D] px-6 py-4 border-b border-zinc-800 flex items-center justify-between">
          <h2 id="admin-event-modal-title" className="font-display text-xl font-bold text-white">
            {isEditing ? 'Update Event' : 'Create New Event'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="ev-code" className="block text-xs font-semibold text-zinc-300 mb-1">
                Event Code
              </label>
              <input
                id="ev-code"
                required
                placeholder="e.g. CON-2026-99"
                value={eventCode}
                onChange={(e) => setEventCode(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-[#09090D] px-3 py-2 text-sm text-white focus:border-rose-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="ev-cat" className="block text-xs font-semibold text-zinc-300 mb-1">
                Category
              </label>
              <select
                id="ev-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-[#09090D] px-3 py-2 text-sm text-white focus:border-rose-500 focus:outline-none"
              >
                <option value="concert">Concert</option>
                <option value="conference">Conference</option>
                <option value="sports">Sports</option>
                <option value="theatre">Theatre</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="ev-name" className="block text-xs font-semibold text-zinc-300 mb-1">
              Event Name
            </label>
            <input
              id="ev-name"
              required
              placeholder="e.g. Indie Acoustic Live Night"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-zinc-800 bg-[#09090D] px-3 py-2 text-sm text-white focus:border-rose-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="ev-desc" className="block text-xs font-semibold text-zinc-300 mb-1">
              Description (Optional)
            </label>
            <textarea
              id="ev-desc"
              rows={2}
              placeholder="Brief highlight of artists, speakers, or seating experience..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-zinc-800 bg-[#09090D] px-3 py-2 text-sm text-white focus:border-rose-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="ev-venue" className="block text-xs font-semibold text-zinc-300 mb-1">
              Venue
            </label>
            <input
              id="ev-venue"
              required
              placeholder="e.g. Jio World Garden, Mumbai"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              className="w-full rounded-xl border border-zinc-800 bg-[#09090D] px-3 py-2 text-sm text-white focus:border-rose-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="ev-price" className="block text-xs font-semibold text-zinc-300 mb-1">
                Ticket Price (Rs.)
              </label>
              <input
                id="ev-price"
                type="number"
                step="0.01"
                min="0"
                required
                value={ticketPrice}
                onChange={(e) => setTicketPrice(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-[#09090D] px-3 py-2 text-sm text-white focus:border-rose-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="ev-seats" className="block text-xs font-semibold text-zinc-300 mb-1">
                Seats Available
              </label>
              <input
                id="ev-seats"
                type="number"
                min="0"
                step="1"
                required
                value={seatsAvailable}
                onChange={(e) => setSeatsAvailable(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-[#09090D] px-3 py-2 text-sm text-white focus:border-rose-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="ev-dt" className="block text-xs font-semibold text-zinc-300 mb-1">
                Date &amp; Time
              </label>
              <input
                id="ev-dt"
                type="datetime-local"
                required
                value={dateTime}
                onChange={(e) => setDateTime(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-[#09090D] px-2.5 py-2 text-xs text-white focus:border-rose-500 focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-rose-500/15 border border-rose-500/35 px-3 py-2 text-sm text-rose-300">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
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
              className="rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-500 disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
