import { useState } from 'react';
import { Bookmark, ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react';
import { EventSearchParams } from '../types';

export type SortOption = 'date_asc' | 'price_asc' | 'price_desc' | 'seats_desc';

interface EventFiltersProps {
  filters: EventSearchParams;
  sortBy: SortOption;
  savedOnly: boolean;
  savedCount: number;
  onChange: (next: EventSearchParams) => void;
  onSortChange: (sort: SortOption) => void;
  onToggleSavedOnly: () => void;
  onClear: () => void;
  isAdmin: boolean;
}

const CATEGORIES = [
  { value: 'all', label: 'All Shows' },
  { value: 'concert', label: 'Concerts' },
  { value: 'conference', label: 'Conferences' },
  { value: 'sports', label: 'Sports' },
  { value: 'theatre', label: 'Theatre' },
];

export function EventFilters({
  filters,
  sortBy,
  savedOnly,
  savedCount,
  onChange,
  onSortChange,
  onToggleSavedOnly,
  onClear,
  isAdmin,
}: EventFiltersProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const hasActiveFilters = Boolean(
    filters.name ||
      filters.venue ||
      (filters.category && filters.category !== 'all') ||
      filters.startDate ||
      filters.endDate ||
      filters.minPrice ||
      filters.maxPrice ||
      filters.includePast ||
      savedOnly
  );

  const update = (patch: Partial<EventSearchParams>) => {
    onChange({ ...filters, ...patch });
  };

  return (
    <section aria-label="Search and filter events" className="space-y-3">
      {/* Compact Horizontal Category & Saved Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => {
            const active = (filters.category ?? 'all') === cat.value && !savedOnly;
            return (
              <button
                key={cat.value}
                type="button"
                onClick={() => {
                  if (savedOnly) onToggleSavedOnly();
                  update({ category: cat.value });
                }}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all duration-200 active:scale-95 cursor-pointer border ${
                  active
                    ? 'bg-rose-600 text-white border-rose-500 shadow-sm shadow-rose-950/50'
                    : 'bg-[#13131A] text-zinc-300 border-zinc-800 hover:border-zinc-600 hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            );
          })}

          <button
            type="button"
            onClick={onToggleSavedOnly}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 active:scale-95 cursor-pointer border ${
              savedOnly
                ? 'bg-amber-500 text-zinc-950 border-amber-400'
                : 'bg-[#13131A] text-zinc-300 border-zinc-800 hover:border-zinc-600'
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${savedOnly ? 'fill-zinc-950' : ''}`} />
            <span>Saved ({savedCount})</span>
          </button>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-rose-400 hover:bg-rose-500/10 active:scale-95 transition-all cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            Reset all
          </button>
        )}
      </div>

      {/* Horizontal Search + Sort + Filter Trigger */}
      <div className="rounded-2xl border border-zinc-800 bg-[#13131A] p-3">
        <div className="flex flex-col gap-2.5 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              aria-label="Search by event name or code"
              placeholder="Search concerts, venues, or event code (e.g. CON-2026-01)..."
              value={filters.name ?? ''}
              onChange={(e) => update({ name: e.target.value })}
              className="w-full rounded-xl border border-zinc-800 bg-[#09090D] pl-10 pr-3 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-rose-500 transition-colors focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Sort events"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="rounded-xl border border-zinc-800 bg-[#09090D] px-3 py-2.5 text-sm font-medium text-zinc-200 focus:border-rose-500 transition-colors focus:outline-none cursor-pointer"
            >
              <option value="date_asc">Sort: Soonest Date</option>
              <option value="price_asc">Sort: Price Low → High</option>
              <option value="price_desc">Sort: Price High → Low</option>
              <option value="seats_desc">Sort: Most Seats</option>
            </select>

            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              aria-expanded={showAdvanced}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-sm font-medium transition-all duration-200 active:scale-95 cursor-pointer ${
                showAdvanced
                  ? 'border-rose-500 bg-rose-600/15 text-rose-300'
                  : 'border-zinc-800 bg-[#09090D] text-zinc-300 hover:border-zinc-600'
              }`}
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span>Filters</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-300 ${
                  showAdvanced ? 'rotate-180' : ''
                }`}
              />
            </button>
          </div>
        </div>

        {/* Smooth CSS Grid Accordion Drawer */}
        <div
          className={`grid transition-all duration-300 ease-out ${
            showAdvanced ? 'grid-rows-[1fr] opacity-100 mt-3' : 'grid-rows-[0fr] opacity-0 mt-0'
          }`}
        >
          <div className="overflow-hidden">
            <div className="grid grid-cols-1 gap-3 pt-3 border-t border-zinc-800/80 sm:grid-cols-2 lg:grid-cols-5">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1">
                  Venue / City
                </label>
                <input
                  type="text"
                  aria-label="Filter by venue"
                  placeholder="e.g. Mumbai, Stadium"
                  value={filters.venue ?? ''}
                  onChange={(e) => update({ venue: e.target.value })}
                  className="w-full rounded-xl border border-zinc-800 bg-[#09090D] px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-rose-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1">
                  Min Price (Rs.)
                </label>
                <input
                  type="number"
                  min="0"
                  aria-label="Minimum price"
                  placeholder="Min Rs."
                  value={filters.minPrice ?? ''}
                  onChange={(e) => update({ minPrice: e.target.value })}
                  className="w-full rounded-xl border border-zinc-800 bg-[#09090D] px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-rose-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1">
                  Max Price (Rs.)
                </label>
                <input
                  type="number"
                  min="0"
                  aria-label="Maximum price"
                  placeholder="Max Rs."
                  value={filters.maxPrice ?? ''}
                  onChange={(e) => update({ maxPrice: e.target.value })}
                  className="w-full rounded-xl border border-zinc-800 bg-[#09090D] px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-rose-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1">
                  From Date
                </label>
                <input
                  type="date"
                  aria-label="Start date"
                  value={filters.startDate ?? ''}
                  onChange={(e) => update({ startDate: e.target.value })}
                  className="w-full rounded-xl border border-zinc-800 bg-[#09090D] px-3 py-2 text-sm text-white focus:border-rose-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1">
                  To Date
                </label>
                <input
                  type="date"
                  aria-label="End date"
                  value={filters.endDate ?? ''}
                  onChange={(e) => update({ endDate: e.target.value })}
                  className="w-full rounded-xl border border-zinc-800 bg-[#09090D] px-3 py-2 text-sm text-white focus:border-rose-500 focus:outline-none"
                />
              </div>

              {isAdmin && (
                <div className="sm:col-span-2 lg:col-span-5 flex items-center justify-end pt-1">
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-zinc-400 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={Boolean(filters.includePast)}
                      onChange={(e) => update({ includePast: e.target.checked })}
                      className="rounded border-zinc-700 bg-zinc-900 text-rose-600 focus:ring-rose-500"
                    />
                    Include past events (Admin archive view)
                  </label>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
