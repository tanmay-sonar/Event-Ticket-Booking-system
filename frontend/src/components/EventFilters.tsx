import { useState } from 'react';
import { Bookmark, ChevronDown, ChevronUp, Search, SlidersHorizontal, X } from 'lucide-react';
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
  { value: 'all', label: 'All Events' },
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
      {/* Category Pills + Saved Filter */}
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
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all cursor-pointer border ${
                  active
                    ? 'bg-[#141413] text-white border-[#141413]'
                    : 'bg-white text-stone-700 border-[#E5E1D8] hover:border-stone-400 hover:text-[#141413]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}

          <button
            type="button"
            onClick={onToggleSavedOnly}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer border ${
              savedOnly
                ? 'bg-[#D9381E] text-white border-[#D9381E]'
                : 'bg-white text-stone-700 border-[#E5E1D8] hover:border-stone-400'
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${savedOnly ? 'fill-white' : ''}`} />
            <span>Saved ({savedCount})</span>
          </button>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-[#D9381E] hover:bg-rose-50 transition-colors cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            Reset all
          </button>
        )}
      </div>

      {/* Primary Search & Sort Strip */}
      <div className="rounded-2xl border border-[#E5E1D8] bg-white p-3.5 shadow-[0_1px_2px_rgba(20,20,19,0.04)] space-y-3">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              aria-label="Search by event name or code"
              placeholder="Search shows, conferences, or event code (e.g. CON-2026-01)..."
              value={filters.name ?? ''}
              onChange={(e) => update({ name: e.target.value })}
              className="w-full rounded-xl border border-[#E5E1D8] bg-[#FAF8F4] pl-10 pr-3 py-2.5 text-sm text-[#141413] placeholder:text-stone-400 focus:border-[#141413] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Sort events"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="rounded-xl border border-[#E5E1D8] bg-[#FAF8F4] px-3 py-2.5 text-sm font-medium text-[#141413] focus:border-[#141413] focus:outline-none cursor-pointer"
            >
              <option value="date_asc">Sort: Soonest Date</option>
              <option value="price_asc">Sort: Price Low → High</option>
              <option value="price_desc">Sort: Price High → Low</option>
              <option value="seats_desc">Sort: Most Seats</option>
            </select>

            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                showAdvanced
                  ? 'border-[#141413] bg-[#141413] text-white'
                  : 'border-[#E5E1D8] bg-white text-stone-700 hover:border-stone-400'
              }`}
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span>Filters</span>
              {showAdvanced ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Advanced Filter Drawer */}
        {showAdvanced && (
          <div className="grid grid-cols-1 gap-3 pt-3 border-t border-[#EFECE4] sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500 mb-1">
                Venue / City
              </label>
              <input
                type="text"
                aria-label="Filter by venue"
                placeholder="e.g. Mumbai, Stadium"
                value={filters.venue ?? ''}
                onChange={(e) => update({ venue: e.target.value })}
                className="w-full rounded-xl border border-[#E5E1D8] bg-[#FAF8F4] px-3 py-2 text-sm text-[#141413] placeholder:text-stone-400 focus:border-[#141413] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500 mb-1">
                Min Price (Rs.)
              </label>
              <input
                type="number"
                min="0"
                aria-label="Minimum price"
                placeholder="Min Rs."
                value={filters.minPrice ?? ''}
                onChange={(e) => update({ minPrice: e.target.value })}
                className="w-full rounded-xl border border-[#E5E1D8] bg-[#FAF8F4] px-3 py-2 text-sm text-[#141413] placeholder:text-stone-400 focus:border-[#141413] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500 mb-1">
                Max Price (Rs.)
              </label>
              <input
                type="number"
                min="0"
                aria-label="Maximum price"
                placeholder="Max Rs."
                value={filters.maxPrice ?? ''}
                onChange={(e) => update({ maxPrice: e.target.value })}
                className="w-full rounded-xl border border-[#E5E1D8] bg-[#FAF8F4] px-3 py-2 text-sm text-[#141413] placeholder:text-stone-400 focus:border-[#141413] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500 mb-1">
                From Date
              </label>
              <input
                type="date"
                aria-label="Start date"
                value={filters.startDate ?? ''}
                onChange={(e) => update({ startDate: e.target.value })}
                className="w-full rounded-xl border border-[#E5E1D8] bg-[#FAF8F4] px-3 py-2 text-sm text-[#141413] focus:border-[#141413] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500 mb-1">
                To Date
              </label>
              <input
                type="date"
                aria-label="End date"
                value={filters.endDate ?? ''}
                onChange={(e) => update({ endDate: e.target.value })}
                className="w-full rounded-xl border border-[#E5E1D8] bg-[#FAF8F4] px-3 py-2 text-sm text-[#141413] focus:border-[#141413] focus:bg-white focus:outline-none"
              />
            </div>

            {isAdmin && (
              <div className="sm:col-span-2 lg:col-span-5 flex items-center justify-end pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-600 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={Boolean(filters.includePast)}
                    onChange={(e) => update({ includePast: e.target.checked })}
                    className="rounded border-stone-300 text-[#D9381E] focus:ring-[#D9381E]"
                  />
                  Include past events (Admin archive view)
                </label>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
