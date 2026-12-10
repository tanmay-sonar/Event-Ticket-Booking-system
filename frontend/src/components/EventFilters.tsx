import { Search, SlidersHorizontal, X } from 'lucide-react';
import { EventSearchParams } from '../types';

interface EventFiltersProps {
  filters: EventSearchParams;
  onChange: (next: EventSearchParams) => void;
  onClear: () => void;
  isAdmin: boolean;
}

const CATEGORIES = [
  { value: 'all', label: 'All Categories' },
  { value: 'concert', label: 'Concert' },
  { value: 'conference', label: 'Conference' },
  { value: 'sports', label: 'Sports' },
  { value: 'theatre', label: 'Theatre' },
];

export function EventFilters({ filters, onChange, onClear, isAdmin }: EventFiltersProps) {
  const hasActiveFilters = Boolean(
    filters.name ||
      filters.venue ||
      (filters.category && filters.category !== 'all') ||
      filters.startDate ||
      filters.endDate ||
      filters.minPrice ||
      filters.maxPrice ||
      filters.includePast
  );

  const update = (patch: Partial<EventSearchParams>) => {
    onChange({ ...filters, ...patch });
  };

  return (
    <section
      aria-label="Search and filter events"
      className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-4 sm:p-5 backdrop-blur-md"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-200">
          <SlidersHorizontal className="h-4 w-4 text-indigo-400" />
          <span>Find Events</span>
        </div>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            Clear filters
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            aria-label="Search by event name or code"
            placeholder="Search by event name or code..."
            value={filters.name ?? ''}
            onChange={(e) => update({ name: e.target.value })}
            className="w-full rounded-xl border border-slate-700/80 bg-slate-950/70 pl-9 pr-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <input
          type="text"
          aria-label="Filter by venue"
          placeholder="Venue (e.g. Arena)"
          value={filters.venue ?? ''}
          onChange={(e) => update({ venue: e.target.value })}
          className="w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        />

        <select
          aria-label="Filter by category"
          value={filters.category ?? 'all'}
          onChange={(e) => update({ category: e.target.value })}
          className="w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        >
          {CATEGORIES.map((cat) => (
            <option key={cat.value} value={cat.value}>
              {cat.label}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-2">
          <input
            type="number"
            min="0"
            aria-label="Minimum price"
            placeholder="Min $"
            value={filters.minPrice ?? ''}
            onChange={(e) => update({ minPrice: e.target.value })}
            className="w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
          <input
            type="number"
            min="0"
            aria-label="Maximum price"
            placeholder="Max $"
            value={filters.maxPrice ?? ''}
            onChange={(e) => update({ maxPrice: e.target.value })}
            className="w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <input
            type="date"
            aria-label="Start date"
            title="From date"
            value={filters.startDate ?? ''}
            onChange={(e) => update({ startDate: e.target.value })}
            className="w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-2.5 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
          <input
            type="date"
            aria-label="End date"
            title="To date"
            value={filters.endDate ?? ''}
            onChange={(e) => update({ endDate: e.target.value })}
            className="w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-2.5 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>
      </div>

      {isAdmin && (
        <div className="mt-3 pt-3 border-t border-slate-800/70 flex items-center justify-end">
          <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={Boolean(filters.includePast)}
              onChange={(e) => update({ includePast: e.target.checked })}
              className="rounded border-slate-600 bg-slate-900 text-indigo-500 focus:ring-indigo-500"
            />
            Show past events (Admin view)
          </label>
        </div>
      )}
    </section>
  );
}

