import { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarSearch } from 'lucide-react';
import { apiClient } from '../api/client';
import { AddSeatsModal } from '../components/AddSeatsModal';
import { AdminEventModal } from '../components/AdminEventModal';
import { BookTicketsModal } from '../components/BookTicketsModal';
import { EventCard } from '../components/EventCard';
import { EventDetailModal } from '../components/EventDetailModal';
import { EventFilters, SortOption } from '../components/EventFilters';
import { HeroSpotlight } from '../components/HeroSpotlight';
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
    <main className="animate-page-enter mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Featured Cinema Spotlight Carousel Banner */}
      {!loading && events.length > 0 && (
        <HeroSpotlight
          events={events}
          onBook={setBookingTarget}
          onViewDetails={setDetailTarget}
        />
      )}

      {/* Admin Operational Inventory Strip */}
      {isAdmin && (
        <section
          aria-label="Admin inventory overview"
          className="grid grid-cols-2 sm:grid-cols-4 gap-3"
        >
          <div className="rounded-xl border border-zinc-800 bg-[#13131A] px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              Total Listed
            </p>
            <p className="mt-0.5 font-display text-xl font-bold text-white">{events.length}</p>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-[#13131A] px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              Open Capacity
            </p>
            <p className="mt-0.5 font-display text-xl font-bold text-emerald-400">
              {totalSeatsOpen} seats
            </p>
          </div>
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-300">
              Low Stock (≤ 20)
            </p>
            <p className="mt-0.5 font-display text-xl font-bold text-amber-200">{lowStockCount}</p>
          </div>
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-300">
              Sold Out Alerts
            </p>
            <p className="mt-0.5 font-display text-xl font-bold text-rose-200">{soldOutCount}</p>
          </div>
        </section>
      )}

      {/* Compact Horizontal Filter Bar */}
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

      {/* Poster Grid Header */}
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl font-bold text-white">
          {savedOnly ? 'Saved Shows' : 'All Upcoming Shows'}
          <span className="ml-2 font-mono-code text-xs font-normal text-zinc-400">
            ({displayedEvents.length})
          </span>
        </h2>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-80 rounded-2xl border border-zinc-800 bg-[#13131A]/70 animate-pulse"
            />
          ))}
        </div>
      ) : displayedEvents.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-800 bg-[#13131A]/60 p-12 text-center space-y-3">
          <CalendarSearch className="mx-auto h-10 w-10 text-zinc-500" />
          <h3 className="font-display text-lg font-bold text-white">
            {savedOnly ? 'No saved events yet' : 'No matching events found'}
          </h3>
          <p className="text-sm text-zinc-400">
            {savedOnly
              ? 'Click the bookmark icon on any poster card to add it to your shortlist.'
              : 'Try adjusting your search keywords, Rs. price range, or category filters.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {displayedEvents.map((event, idx) => (
            <EventCard
              key={event.id}
              event={event}
              index={idx}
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
          className="animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="animate-modal-pop w-full max-w-sm rounded-2xl border border-zinc-800 bg-[#13131A] p-6 shadow-2xl space-y-4">
            <h2 className="font-display text-lg font-bold text-white">Delete Event?</h2>
            <p className="text-sm text-zinc-300">
              Are you sure you want to delete <strong>{deleteTarget.name}</strong> (
              {deleteTarget.eventCode})? This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-zinc-700 px-4 py-2 text-sm font-semibold text-zinc-300 hover:bg-zinc-800 cursor-pointer"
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
