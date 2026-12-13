import { BarChart3, CalendarDays, LogOut, Plus, ShieldCheck, Ticket } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface NavbarProps {
  onOpenCreateEvent?: () => void;
}

export function Navbar({ onOpenCreateEvent }: NavbarProps) {
  const { user, isAdmin, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navLinkClass = (path: string) =>
    `inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
      location.pathname === path
        ? 'bg-rose-600/15 text-rose-400 border border-rose-500/30'
        : 'text-zinc-400 hover:text-white hover:bg-zinc-800/70'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-[#09090D]/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-rose-600 to-rose-700 shadow-lg shadow-rose-900/40">
              <Ticket className="h-5 w-5 text-white" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-xl font-bold tracking-tight text-white">
                EventPulse
              </span>
              <span className="hidden sm:inline-flex items-center gap-1.5 font-mono-code text-[10px] font-semibold uppercase tracking-widest text-amber-400">
                <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse" />
                Live
              </span>
            </div>
          </Link>

          <nav className="flex items-center gap-1.5" aria-label="Main navigation">
            <Link to="/" className={navLinkClass('/')}>
              <CalendarDays className="h-4 w-4" />
              <span>Upcoming Events</span>
            </Link>
            <Link to="/bookings" className={navLinkClass('/bookings')}>
              <Ticket className="h-4 w-4" />
              <span>My Bookings</span>
            </Link>
            {isAdmin && (
              <Link to="/admin/stats" className={navLinkClass('/admin/stats')}>
                <BarChart3 className="h-4 w-4" />
                <span>Analytics</span>
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {isAdmin && onOpenCreateEvent && (
            <button
              type="button"
              onClick={onOpenCreateEvent}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-sm font-semibold text-white shadow-lg shadow-rose-950/50 hover:bg-rose-500 transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add Event</span>
            </button>
          )}

          {user && (
            <div className="flex items-center gap-2.5 rounded-xl border border-zinc-800 bg-[#13131A] px-3 py-1.5">
              <div className="hidden md:block text-right">
                <p className="text-xs font-semibold text-zinc-100 leading-tight">{user.name}</p>
                <p className="text-[11px] text-zinc-400 leading-tight">{user.email}</p>
              </div>
              {isAdmin && (
                <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 text-[11px] font-semibold text-amber-300">
                  <ShieldCheck className="h-3 w-3" />
                  Admin
                </span>
              )}
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                aria-label="Sign out"
                className="inline-flex items-center gap-1 rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
