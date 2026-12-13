import { useEffect, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Flame, MapPin, Ticket } from 'lucide-react';
import { EventItem } from '../types';
import { formatCurrency, formatEventDate, getCategoryStyle, isPastEvent } from '../utils/format';
import { PosterArtwork } from './PosterArtwork';

interface HeroSpotlightProps {
  events: EventItem[];
  onBook: (event: EventItem) => void;
  onViewDetails: (event: EventItem) => void;
}

export function HeroSpotlight({ events, onBook, onViewDetails }: HeroSpotlightProps) {
  const featured = events.filter((e) => !isPastEvent(e.dateTime) && e.seatsAvailable > 0).slice(0, 4);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (index >= featured.length) {
      setIndex(0);
    }
  }, [featured.length, index]);

  useEffect(() => {
    if (featured.length <= 1 || paused) return;
    const interval = setInterval(() => {
      setIndex((i) => (i + 1) % featured.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [featured.length, paused]);

  if (featured.length === 0) return null;

  const current = featured[index] ?? featured[0];
  const theme = getCategoryStyle(current.category);

  const prev = () => setIndex((i) => (i - 1 + featured.length) % featured.length);
  const next = () => setIndex((i) => (i + 1) % featured.length);

  return (
    <section
      aria-label="Featured event spotlight"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="group relative overflow-hidden rounded-3xl border border-zinc-800 bg-[#13131A] shadow-2xl transition-colors duration-300 hover:border-zinc-700"
    >
      {/* Background Poster Atmosphere */}
      <div
        key={`bg-${current.id}`}
        className="animate-spotlight-fade absolute inset-0 opacity-65 transition-transform duration-700 ease-out group-hover:scale-[1.03]"
      >
        <PosterArtwork category={current.category} />
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-[#09090D] via-[#09090D]/85 to-transparent pointer-events-none" />

      <div
        key={current.id}
        className="animate-spotlight-fade relative flex flex-col lg:flex-row lg:items-end justify-between gap-6 p-6 sm:p-8 lg:p-10"
      >
        <div className="space-y-4 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 border border-amber-500/35 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-300">
              <Flame className="h-3.5 w-3.5 text-amber-400 animate-pulse" />
              Featured Spotlight
            </span>
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase ${theme.pill}`}
            >
              {theme.label}
            </span>
            <span className="font-mono-code text-xs text-zinc-400">{current.eventCode}</span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white leading-[1.12]">
            {current.name}
          </h1>

          {current.description && (
            <p className="text-sm sm:text-base text-zinc-300 line-clamp-2 max-w-xl">
              {current.description}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-zinc-300">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-rose-400" />
              {formatEventDate(current.dateTime)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-rose-400" />
              {current.venue}
            </span>
            <span className="inline-flex items-center gap-1.5 text-emerald-400 font-semibold">
              <Ticket className="h-4 w-4" />
              {current.seatsAvailable} seats left
            </span>
          </div>
        </div>

        {/* Right Price & Carousel Controls */}
        <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-4 shrink-0">
          <div className="lg:text-right">
            <p className="font-mono-code text-[11px] uppercase tracking-wider text-zinc-400">
              Tickets from
            </p>
            <p className="font-display text-3xl font-bold text-white">
              {formatCurrency(current.ticketPrice)}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onViewDetails(current)}
              className="rounded-xl border border-zinc-700 bg-zinc-900/80 px-4 py-2.5 text-sm font-semibold text-zinc-200 hover:bg-zinc-800 hover:text-white active:scale-[0.97] transition-all cursor-pointer"
            >
              Details
            </button>
            <button
              type="button"
              onClick={() => onBook(current)}
              className="rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-rose-950/60 hover:bg-rose-500 active:scale-[0.97] transition-all cursor-pointer"
            >
              Book Now
            </button>
          </div>

          {featured.length > 1 && (
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={prev}
                aria-label="Previous featured event"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-700 bg-zinc-900/80 text-zinc-300 hover:text-white hover:border-zinc-500 active:scale-95 transition-all cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <div className="flex items-center gap-1.5">
                {featured.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={`Spotlight ${idx + 1}`}
                    onClick={() => setIndex(idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      idx === index ? 'w-6 bg-rose-500' : 'w-1.5 bg-zinc-600 hover:bg-zinc-400'
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={next}
                aria-label="Next featured event"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-700 bg-zinc-900/80 text-zinc-300 hover:text-white hover:border-zinc-500 active:scale-95 transition-all cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
