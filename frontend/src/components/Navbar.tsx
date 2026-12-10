import { CalendarDays, LogOut, Plus, ShieldCheck, Ticket } from 'lucide-react';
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
        ? 'bg-[#141413] text-white'
        : 'text-stone-600 hover:text-[#141413] hover:bg-stone-200/70'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E1D8] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#D9381E] shadow-sm">
              <Ticket className="h-5 w-5 text-white" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-xl font-bold tracking-tight text-[#141413]">
                EventPulse
              </span>
              <span className="hidden sm:inline-block font-mono-code text-[10px] font-semibold uppercase tracking-widest text-stone-500">
                Box Office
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
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {isAdmin && onOpenCreateEvent && (
            <button
              type="button"
              onClick={onOpenCreateEvent}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#D9381E] px-3.5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#B82D16] transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add Event</span>
            </button>
          )}

          {user && (
            <div className="flex items-center gap-2.5 rounded-xl border border-[#E5E1D8] bg-[#FAF8F4] px-3 py-1.5">
              <div className="hidden md:block text-right">
                <p className="text-xs font-semibold text-[#141413] leading-tight">{user.name}</p>
                <p className="text-[11px] text-stone-500 leading-tight">{user.email}</p>
              </div>
              {isAdmin && (
                <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 border border-amber-300 px-2 py-0.5 text-[11px] font-semibold text-amber-900">
                  <ShieldCheck className="h-3 w-3" />
                  Admin
                </span>
              )}
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                aria-label="Sign out"
                className="inline-flex items-center gap-1 rounded-lg p-1.5 text-stone-500 hover:bg-stone-200 hover:text-[#141413] transition-colors cursor-pointer"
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
