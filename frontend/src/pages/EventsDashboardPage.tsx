import { useCallback, useEffect, useState } from 'react';
import { CalendarSearch, Sparkles } from 'lucide-react';
import { apiClient } from '../api/client';
import { AddSeatsModal } from '../components/AddSeatsModal';
import { AdminEventModal } from '../components/AdminEventModal';
import { BookTicketsModal } from '../components/BookTicketsModal';
import { EventCard } from '../components/EventCard';
import { EventFilters } from '../components/EventFilters';
import { useAuth } from '../context/AuthContext';
import { EventFormInput, EventItem, EventSearchParams } from '../types';

interface EventsDashboardPageProps {
  createModalOpen: boolean;
  onCloseCreateModal: () => void;
  onNotify: (type: 'success' | 'error', message: string) => void;
}

const EMPTY_FILTERS: EventSearchParams = {
  name: '',
  venue: '',
  category: 'all',
  startDate: '',
  endDate: '',
  minPrice: '',
  maxPrice: '',
  includePast: false,
};

export function EventsDashboardPage({
  createModalOpen,
  onCloseCreateModal,
  onNotify,
}: EventsDashboardPageProps) {
  const { token, isAdmin } = useAuth();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [filters, setFilters] = useState<EventSearchParams>(EMPTY_FILTERS);
  const [loading, setLoading] = useState(true);
  const [bookingTarget, setBookingTarget] = useState<EventItem | null>(null);
  const [editingTarget, setEditingTarget] = useState<EventItem | null>(null);
  const [seatsTarget, setSeatsTarget] = useState<EventItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EventItem | null>(null);

  const loadEvents = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const hasSearchCriteria = Boolean(
        filters.name?.trim() ||
          filters.venue?.trim() ||
          (filters.category && filters.category !== 'all') ||
          filters.startDate ||
          filters.endDate ||
          filters.minPrice ||
          filters.maxPrice
      );

      const res = hasSearchCriteria
        ? await apiClient.searchEvents(token, filters)
        : await apiClient.getEvents(token, Boolean(filters.includePast));
      setEvents(res.events);
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Failed to load events');
    } finally {
      setLoading(false);
    }
  }, [token, filters, onNotify]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadEvents();
    }, 180);
    return () => clearTimeout(timer);
  }, [loadEvents]);

  const handleBookConfirm = async (tickets: number) => {
    if (!token || !bookingTarget) return;
    await apiClient.bookTickets(token, bookingTarget.id, tickets);
    onNotify('success', `Booked ${tickets} ticket(s) for ${bookingTarget.name}!`);
    setBookingTarget(null);
    await loadEvents();
  };

  const handleCreateOrEdit = async (payload: EventFormInput) => {
    if (!token) return;
    if (editingTarget) {
      await apiClient.updateEvent(token, editingTarget.id, payload);
      onNotify('success', `Updated "${payload.name}"`);
      setEditingTarget(null);
    } else {
      await apiClient.createEvent(token, payload);
      onNotify('success', `Created "${payload.name}"`);
      onCloseCreateModal();
    }
    await loadEvents();
  };

  const handleAddSeats = async (seats: number) => {
    if (!token || !seatsTarget) return;
    await apiClient.addSeats(token, seatsTarget.id, seats);
    onNotify('success', `Added ${seats} seats to ${seatsTarget.name}`);
    setSeatsTarget(null);
    await loadEvents();
  };

  const handleConfirmDelete = async () => {
    if (!token || !deleteTarget) return;
    try {
      await apiClient.deleteEvent(token, deleteTarget.id);
      onNotify('success', `Deleted "${deleteTarget.name}"`);
      setDeleteTarget(null);
      await loadEvents();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Failed to delete event');
    }
  };

  const totalSeatsLeft = events.reduce((acc, ev) => acc + ev.seatsAvailable, 0);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <section className="relative overflow-hidden rounded-3xl border border-slate-800/90 bg-gradient-to-r from-indigo-950/90 via-slate-900 to-violet-950/70 p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/15 border border-indigo-500/30 px-3 py-1 text-xs font-semibold text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" />
              Upcoming Live Events
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Explore Events &amp; Book Your Seats
            </h1>
            <p className="text-sm text-slate-300">
              Browse concerts, tech conferences, championship sports, and live theatre. Instant
              digital booking confirmation.
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="rounded-2xl border border-slate-700/70 bg-slate-950/60 px-5 py-3 text-center">
              <p className="text-2xl font-extrabold text-white">{events.length}</p>
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Events Listed</p>
            </div>
            <div className="rounded-2xl border border-slate-700/70 bg-slate-950/60 px-5 py-3 text-center">
              <p className="text-2xl font-extrabold text-emerald-400">{totalSeatsLeft}</p>
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Seats Open</p>
            </div>
          </div>
        </div>
      </section>

      <EventFilters
        filters={filters}
        onChange={setFilters}
        onClear={() => setFilters(EMPTY_FILTERS)}
        isAdmin={isAdmin}
      />

      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-72 rounded-2xl border border-slate-800 bg-slate-900/50 animate-pulse"
            />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/30 p-12 text-center space-y-3">
          <CalendarSearch className="mx-auto h-10 w-10 text-slate-500" />
          <h2 className="text-lg font-bold text-white">No matching events found</h2>
          <p className="text-sm text-slate-400">
            Try adjusting your search keywords, price range, or category filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              isAdmin={isAdmin}
              onBook={setBookingTarget}
              onEdit={setEditingTarget}
              onAddSeats={setSeatsTarget}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      )}

      {bookingTarget && (
        <BookTicketsModal
          event={bookingTarget}
          onClose={() => setBookingTarget(null)}
          onConfirm={handleBookConfirm}
        />
      )}

      {(createModalOpen || editingTarget) && (
        <AdminEventModal
          initialEvent={editingTarget}
          onClose={() => {
            setEditingTarget(null);
            onCloseCreateModal();
          }}
          onSubmit={handleCreateOrEdit}
        />
      )}

      {seatsTarget && (
        <AddSeatsModal
          event={seatsTarget}
          onClose={() => setSeatsTarget(null)}
          onConfirm={handleAddSeats}
        />
      )}

      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl space-y-4">
            <h2 className="text-lg font-bold text-white">Delete Event?</h2>
            <p className="text-sm text-slate-300">
              Are you sure you want to delete <strong>{deleteTarget.name}</strong> (
              {deleteTarget.eventCode})? This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-500 cursor-pointer"
              >
                Delete Event
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

