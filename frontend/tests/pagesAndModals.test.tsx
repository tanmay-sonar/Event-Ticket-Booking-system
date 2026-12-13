import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import { apiClient } from '../src/api/client';
import { AddSeatsModal } from '../src/components/AddSeatsModal';
import { AdminEventModal } from '../src/components/AdminEventModal';
import { EventFilters } from '../src/components/EventFilters';
import { AuthProvider } from '../src/context/AuthContext';
import { AuthPage } from '../src/pages/AuthPage';
import { EventsDashboardPage } from '../src/pages/EventsDashboardPage';
import { MyBookingsPage } from '../src/pages/MyBookingsPage';
import { BookingItem, EventItem } from '../src/types';

const futureIso = (days: number) =>
  new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

const sampleEvent: EventItem = {
  id: 'ev-101',
  eventCode: 'CON-2026-10',
  name: 'Indie Skyline Concert',
  description: 'Live open-air concert.',
  venue: 'Jio World Garden, Mumbai',
  category: 'concert',
  dateTime: futureIso(6),
  ticketPrice: 2000,
  seatsAvailable: 50,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const sampleBookings: BookingItem[] = [
  {
    id: 'bk-1',
    userId: 'u-1',
    eventId: 'ev-101',
    tickets: 2,
    totalPrice: 4000,
    bookedAt: new Date().toISOString(),
    status: 'confirmed',
    event: {
      id: 'ev-101',
      eventCode: 'CON-2026-10',
      name: 'Indie Skyline Concert',
      venue: 'Jio World Garden, Mumbai',
      category: 'concert',
      dateTime: futureIso(6),
      ticketPrice: 2000,
    },
  },
  {
    id: 'bk-2',
    userId: 'u-1',
    eventId: 'ev-102',
    tickets: 1,
    totalPrice: 1200,
    bookedAt: new Date().toISOString(),
    status: 'cancelled',
    event: {
      id: 'ev-102',
      eventCode: 'THT-2026-02',
      name: 'Stagecraft Noir',
      venue: 'Prithvi Theatre, Mumbai',
      category: 'theatre',
      dateTime: futureIso(9),
      ticketPrice: 1200,
    },
  },
];

function seedAuth(role: 'user' | 'admin' = 'user') {
  localStorage.setItem(
    'eventpulse_auth',
    JSON.stringify({
      token: `${role}-jwt`,
      user: {
        id: `u-${role}`,
        name: role === 'admin' ? 'Maya Admin' : 'Alex User',
        email: `${role}@eventpulse.com`,
        role,
        createdAt: new Date().toISOString(),
      },
    })
  );
}

describe('MyBookingsPage', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
    seedAuth('user');
  });

  it('shows empty state when user has no bookings', async () => {
    vi.spyOn(apiClient, 'getMyBookings').mockResolvedValue({ bookings: [] });

    render(
      <BrowserRouter>
        <AuthProvider>
          <MyBookingsPage onNotify={vi.fn()} />
        </AuthProvider>
      </BrowserRouter>
    );

    expect(await screen.findByText(/you have no bookings yet/i)).toBeInTheDocument();
  });

  it('filters by status tabs and search, and opens E-Ticket modal', async () => {
    vi.spyOn(apiClient, 'getMyBookings').mockResolvedValue({ bookings: sampleBookings });

    render(
      <BrowserRouter>
        <AuthProvider>
          <MyBookingsPage onNotify={vi.fn()} />
        </AuthProvider>
      </BrowserRouter>
    );

    expect(await screen.findByText('Indie Skyline Concert')).toBeInTheDocument();
    expect(screen.getByText('Stagecraft Noir')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /cancelled \(1\)/i }));
    expect(screen.queryByText('Indie Skyline Concert')).not.toBeInTheDocument();
    expect(screen.getByText('Stagecraft Noir')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /upcoming \(1\)/i }));
    expect(screen.getByText('Indie Skyline Concert')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /view e-ticket/i }));
    expect(await screen.findByText(/eventpulse e-ticket/i)).toBeInTheDocument();
  });
});

describe('EventFilters', () => {
  it('triggers category, advanced filter inputs, and reset callback', () => {
    const onChange = vi.fn();
    const onClear = vi.fn();

    render(
      <EventFilters
        filters={{ name: 'Indie', category: 'concert' }}
        sortBy="date_asc"
        savedOnly={false}
        savedCount={1}
        onChange={onChange}
        onSortChange={vi.fn()}
        onToggleSavedOnly={vi.fn()}
        onClear={onClear}
        isAdmin={false}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Conferences' }));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ category: 'conference' }));

    fireEvent.click(screen.getByRole('button', { name: /filters/i }));
    fireEvent.change(screen.getByLabelText('Minimum price'), { target: { value: '500' } });
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ minPrice: '500' }));

    fireEvent.click(screen.getByRole('button', { name: /reset all/i }));
    expect(onClear).toHaveBeenCalled();
  });
});

describe('AdminEventModal & AddSeatsModal', () => {
  it('submits event creation form and displays error on rejection', async () => {
    const onSubmit = vi
      .fn()
      .mockRejectedValueOnce(new Error('Event code already exists'))
      .mockResolvedValueOnce(undefined);

    render(<AdminEventModal onClose={vi.fn()} onSubmit={onSubmit} />);

    fireEvent.change(screen.getByLabelText(/event code/i), { target: { value: 'NEW-2026' } });
    fireEvent.change(screen.getByLabelText(/event name/i), { target: { value: 'Tech Summit' } });
    fireEvent.change(screen.getByLabelText(/venue/i), { target: { value: 'BIEC Bengaluru' } });
    fireEvent.change(screen.getByLabelText(/ticket price/i), { target: { value: '2999' } });
    fireEvent.change(screen.getByLabelText(/seats available/i), { target: { value: '250' } });

    fireEvent.click(screen.getByRole('button', { name: /create event/i }));
    expect(await screen.findByText(/event code already exists/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /create event/i }));
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(2);
      expect(onSubmit).toHaveBeenLastCalledWith(
        expect.objectContaining({
          eventCode: 'NEW-2026',
          name: 'Tech Summit',
          venue: 'BIEC Bengaluru',
          ticketPrice: 2999,
          seatsAvailable: 250,
        })
      );
    });
  });

  it('AddSeatsModal applies preset button and submits seat count', async () => {
    const onConfirm = vi.fn().mockResolvedValue(undefined);
    render(<AddSeatsModal event={sampleEvent} onClose={vi.fn()} onConfirm={onConfirm} />);

    fireEvent.click(screen.getByRole('button', { name: '+50' }));
    fireEvent.click(screen.getByRole('button', { name: /^add seats$/i }));

    await waitFor(() => {
      expect(onConfirm).toHaveBeenCalledWith(50);
    });
  });
});

describe('EventsDashboardPage integration (search & booking)', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
    seedAuth('user');
  });

  it('loads events, triggers search on query, and books tickets through the modal', async () => {
    vi.spyOn(apiClient, 'getEvents').mockResolvedValue({ events: [sampleEvent] });
    const searchSpy = vi
      .spyOn(apiClient, 'searchEvents')
      .mockResolvedValue({ events: [sampleEvent] });
    const bookSpy = vi
      .spyOn(apiClient, 'bookTickets')
      .mockResolvedValue(sampleBookings[0]);

    const onNotify = vi.fn();
    render(
      <BrowserRouter>
        <AuthProvider>
          <EventsDashboardPage
            createModalOpen={false}
            onCloseCreateModal={vi.fn()}
            onNotify={onNotify}
          />
        </AuthProvider>
      </BrowserRouter>
    );

    const headings = await screen.findAllByRole('heading', { name: 'Indie Skyline Concert' });
    expect(headings.length).toBeGreaterThanOrEqual(1);

    const searchInput = screen.getByLabelText(/search by event name or code/i);
    fireEvent.change(searchInput, { target: { value: 'Indie' } });

    await waitFor(() => {
      expect(searchSpy).toHaveBeenCalledWith(
        'user-jwt',
        expect.objectContaining({ name: 'Indie' })
      );
    });

    const bookButtons = screen.getAllByRole('button', { name: 'Book' });
    fireEvent.click(bookButtons[0]);
    expect(await screen.findByText(/box office checkout/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /pay rs\. 2,000 & confirm/i }));
    await waitFor(() => {
      expect(bookSpy).toHaveBeenCalledWith('user-jwt', 'ev-101', 1);
      expect(onNotify).toHaveBeenCalledWith('success', expect.stringMatching(/confirmed 1 ticket/i));
    });
  });
});

describe('AuthPage error display & logout / protected route redirect', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('displays server error alert when login fails', async () => {
    vi.spyOn(apiClient, 'login').mockRejectedValue(new Error('Invalid email or password'));

    render(
      <AuthProvider>
        <AuthPage onNotify={vi.fn()} />
      </AuthProvider>
    );

    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: 'wrong@eventpulse.com' },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: 'badpass' },
    });
    const signInButtons = screen.getAllByRole('button', { name: /^sign in$/i });
    fireEvent.click(signInButtons[signInButtons.length - 1]);

    expect(await screen.findByRole('alert')).toHaveTextContent(/invalid email or password/i);
  });

  it('redirects unauthenticated protected routes to login and logs out via Navbar', async () => {
    window.history.pushState({}, '', '/bookings');
    const firstRender = render(<App />);
    expect(screen.getByRole('heading', { name: /sign in to your account/i })).toBeInTheDocument();
    firstRender.unmount();

    seedAuth('user');
    vi.spyOn(apiClient, 'getEvents').mockResolvedValue({ events: [] });
    vi.spyOn(apiClient, 'getMyBookings').mockResolvedValue({ bookings: [] });

    window.history.pushState({}, '', '/bookings');
    render(<App />);

    expect(await screen.findByRole('heading', { name: /my bookings/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /sign out/i }));

    expect(await screen.findByRole('heading', { name: /sign in to your account/i })).toBeInTheDocument();
    expect(localStorage.getItem('eventpulse_auth')).toBeNull();
  });
});
