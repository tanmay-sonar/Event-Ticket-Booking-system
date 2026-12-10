import { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarSearch } from 'lucide-react';
import { apiClient } from '../api/client';
import { AddSeatsModal } from '../components/AddSeatsModal';
import { AdminEventModal } from '../components/AdminEventModal';
import { BookTicketsModal } from '../components/BookTicketsModal';
import { EventCard } from '../components/EventCard';
import { EventDetailModal } from '../components/EventDetailModal';
import { EventFilters, SortOption } from '../components/EventFilters';
import { useAuth } from '../context/AuthContext';
import { useWatchlist } from '../hooks/useWatchlist';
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
  const { token, user, isAdmin } = useAuth();
  const { savedIds, toggleSave, isSaved } = useWatchlist(user?.id);

  const [events, setEvents] = useState<EventItem[]>([]);
  const [filters, setFilters] = useState<EventSearchParams>(EMPTY_FILTERS);
  const [sortBy, setSortBy] = useState<SortOption>('date_asc');
  const [savedOnly, setSavedOnly] = useState(false);
  const [loading, setLoading] = useState(true);

  const [detailTarget, setDetailTarget] = useState<EventItem | null>(null);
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
    }, 150);
    return () => clearTimeout(timer);
  }, [loadEvents]);

  const displayedEvents = useMemo(() => {
    const base = savedOnly ? events.filter((e) => savedIds.includes(e.id)) : [...events];
    base.sort((a, b) => {
      if (sortBy === 'price_asc') return a.ticketPrice - b.ticketPrice;
      if (sortBy === 'price_desc') return b.ticketPrice - a.ticketPrice;
      if (sortBy === 'seats_desc') return b.seatsAvailable - a.seatsAvailable;
      return new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime();
    });
    return base;
  }, [events, savedOnly, savedIds, sortBy]);

  const handleBookConfirm = async (tickets: number) => {
    if (!token || !bookingTarget) return;
    await apiClient.bookTickets(token, bookingTarget.id, tickets);
    onNotify('success', `Confirmed ${tickets} ticket(s) for ${bookingTarget.name}`);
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

  const totalSeatsOpen = events.reduce((acc, ev) => acc + ev.seatsAvailable, 0);
  const soldOutCount = events.filter((ev) => ev.seatsAvailable === 0).length;
  const lowStockCount = events.filter(
    (ev) => ev.seatsAvailable > 0 && ev.seatsAvailable <= 20
  ).length;

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Crisp Editorial Masthead */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E5E1D8]">
        <div className="space-y-1.5 max-w-2xl">
          <p className="font-mono-code text-xs font-semibold uppercase tracking-widest text-[#D9381E]">
            Live Box Office · India
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#141413]">
            Upcoming Shows &amp; Experiences
          </h1>
          <p className="text-sm text-stone-600">
            Instant seat reservations in INR (Rs.) with scannable digital E-Tickets and free
            cancellation before showtime.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="rounded-xl border border-[#E5E1D8] bg-white px-4 py-2.5 text-center shadow-2xs">
            <p className="font-display text-2xl font-bold text-[#141413]">{events.length}</p>
            <p className="font-mono-code text-[10px] uppercase tracking-wider text-stone-500">
              Live Events
            </p>
          </div>
          <div className="rounded-xl border border-[#E5E1D8] bg-white px-4 py-2.5 text-center shadow-2xs">
            <p className="font-display text-2xl font-bold text-emerald-700">{totalSeatsOpen}</p>
            <p className="font-mono-code text-[10px] uppercase tracking-wider text-stone-500">
              Open Seats
            </p>
          </div>
        </div>
      </section>

      {/* Admin Operational Strip */}
      {isAdmin && (
        <section
          aria-label="Admin inventory overview"
          className="grid grid-cols-2 sm:grid-cols-4 gap-3"
        >
          <div className="rounded-xl border border-[#E5E1D8] bg-white px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
              Total Listed
            </p>
            <p className="mt-0.5 font-display text-xl font-bold text-[#141413]">{events.length}</p>
          </div>
          <div className="rounded-xl border border-[#E5E1D8] bg-white px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
              Open Capacity
            </p>
            <p className="mt-0.5 font-display text-xl font-bold text-emerald-700">
              {totalSeatsOpen} seats
            </p>
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50/60 px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-800">
              Low Stock (≤ 20)
            </p>
            <p className="mt-0.5 font-display text-xl font-bold text-amber-900">{lowStockCount}</p>
          </div>
          <div className="rounded-xl border border-rose-200 bg-rose-50/60 px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-800">
              Sold Out Alerts
            </p>
            <p className="mt-0.5 font-display text-xl font-bold text-rose-900">{soldOutCount}</p>
          </div>
        </section>
      )}

      <EventFilters
        filters={filters}
        sortBy={sortBy}
        savedOnly={savedOnly}
        savedCount={savedIds.length}
        onChange={setFilters}
        onSortChange={setSortBy}
        onToggleSavedOnly={() => setSavedOnly((s) => !s)}
        onClear={() => {
          setFilters(EMPTY_FILTERS);
          setSavedOnly(false);
          setSortBy('date_asc');
        }}
        isAdmin={isAdmin}
      />

      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-72 rounded-2xl border border-[#E5E1D8] bg-white/70 animate-pulse"
            />
          ))}
        </div>
      ) : displayedEvents.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center space-y-3">
          <CalendarSearch className="mx-auto h-10 w-10 text-stone-400" />
          <h2 className="font-display text-lg font-bold text-[#141413]">
            {savedOnly ? 'No saved events yet' : 'No matching events found'}
          </h2>
          <p className="text-sm text-stone-500">
            {savedOnly
              ? 'Click the bookmark icon on any event card to add it to your shortlist.'
              : 'Try adjusting your search keywords, Rs. price range, or category filters.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {displayedEvents.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              isAdmin={isAdmin}
              saved={isSaved(event.id)}
              onToggleSave={toggleSave}
              onViewDetails={setDetailTarget}
              onBook={setBookingTarget}
              onEdit={setEditingTarget}
              onAddSeats={setSeatsTarget}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      )}

      {detailTarget && (
        <EventDetailModal
          event={detailTarget}
          saved={isSaved(detailTarget.id)}
          onToggleSave={toggleSave}
          onClose={() => setDetailTarget(null)}
          onBook={setBookingTarget}
        />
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#141413]/55 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-2xl border border-[#E5E1D8] bg-white p-6 shadow-2xl space-y-4">
            <h2 className="font-display text-lg font-bold text-[#141413]">Delete Event?</h2>
            <p className="text-sm text-stone-600">
              Are you sure you want to delete <strong>{deleteTarget.name}</strong> (
              {deleteTarget.eventCode})? This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-[#E5E1D8] px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="rounded-xl bg-[#D9381E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#B82D16] cursor-pointer"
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
