import { Calendar, MapPin, Printer, Ticket, User as UserIcon, X } from 'lucide-react';
import { BookingItem } from '../types';
import { formatCurrency, formatEventDate, getCategoryStyle } from '../utils/format';

interface TicketPassModalProps {
  booking: BookingItem;
  attendeeName: string;
  onClose: () => void;
}

function buildQrCells(seed: string): boolean[] {
  const cells: boolean[] = [];
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  for (let idx = 0; idx < 49; idx += 1) {
    const row = Math.floor(idx / 7);
    const col = idx % 7;
    const isCorner =
      (row < 2 && col < 2) || (row < 2 && col > 4) || (row > 4 && col < 2);
    if (isCorner) {
      cells.push(true);
    } else {
      hash ^= idx * 2654435761;
      cells.push((Math.abs(hash) % 3) !== 0);
    }
  }
  return cells;
}

export function TicketPassModal({ booking, attendeeName, onClose }: TicketPassModalProps) {
  const theme = getCategoryStyle(booking.event.category);
  const qrCells = buildQrCells(booking.id);

  return (
    <div
      className="animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ticket-pass-title"
    >
      <div className="animate-modal-pop ticket-shimmer printable-ticket relative w-full max-w-md overflow-hidden rounded-3xl border border-zinc-700 bg-[#13131A] shadow-2xl">
        {/* Top Cinema Banner */}
        <div className="bg-gradient-to-r from-rose-700 to-rose-600 px-6 py-5 text-white flex items-start justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono-code text-[11px] uppercase tracking-widest text-rose-100">
              <Ticket className="h-3.5 w-3.5" />
              EventPulse E-Ticket
            </span>
            <h2 id="ticket-pass-title" className="mt-1 font-display text-xl font-bold leading-snug">
              {booking.event.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-rose-100 hover:bg-black/20 hover:text-white cursor-pointer print:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Ticket Body */}
        <div className="p-6 space-y-5">
          <div className="flex items-center justify-between">
            <span
              className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold uppercase ${theme.pill}`}
            >
              {theme.label}
            </span>
            <span className="font-mono-code text-xs font-semibold text-zinc-400">
              {booking.event.eventCode}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                Date &amp; Time
              </p>
              <p className="mt-0.5 flex items-start gap-1.5 font-semibold text-zinc-100">
                <Calendar className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{formatEventDate(booking.event.dateTime)}</span>
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                Venue
              </p>
              <p className="mt-0.5 flex items-start gap-1.5 font-semibold text-zinc-100">
                <MapPin className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{booking.event.venue}</span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 rounded-xl border border-zinc-800 bg-[#09090D] p-3.5">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                Pass Holder
              </p>
              <p className="mt-0.5 flex items-center gap-1 text-xs font-bold text-white truncate">
                <UserIcon className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                <span className="truncate">{attendeeName}</span>
              </p>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                Admits
              </p>
              <p className="mt-0.5 font-display text-sm font-bold text-white">
                {booking.tickets} {booking.tickets === 1 ? 'Guest' : 'Guests'}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                Amount Paid
              </p>
              <p className="mt-0.5 font-display text-sm font-bold text-amber-400">
                {formatCurrency(booking.totalPrice)}
              </p>
            </div>
          </div>

          {/* Perforated Divider */}
          <div className="relative flex items-center justify-between py-1">
            <div className="-ml-9 h-6 w-6 rounded-full bg-black/80 border border-zinc-700" />
            <div className="flex-1 border-t-2 border-dashed border-zinc-700 mx-2" />
            <div className="-mr-9 h-6 w-6 rounded-full bg-black/80 border border-zinc-700" />
          </div>

          {/* QR Seal & Booking Ref */}
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                Booking Reference
              </p>
              <p className="font-mono-code text-xs font-bold text-white break-all">
                {booking.id.slice(0, 18).toUpperCase()}
              </p>
              <p className="text-[11px] text-emerald-400 font-semibold">
                Verified · {booking.status.toUpperCase()}
              </p>
            </div>

            <div
              className="grid grid-cols-7 gap-0.5 rounded-xl border border-zinc-700 bg-white p-2 shrink-0"
              aria-label="Digital verification QR seal"
            >
              {qrCells.map((filled, idx) => (
                <span
                  key={idx}
                  className={`h-2 w-2 rounded-[1px] ${filled ? 'bg-[#09090D]' : 'bg-transparent'}`}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 print:hidden">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-zinc-700 px-4 py-2 text-sm font-semibold text-zinc-300 hover:bg-zinc-800 cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-500 cursor-pointer"
            >
              <Printer className="h-4 w-4" />
              Print / Save Pass
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
