import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { BookTicketsModal } from '../src/components/BookTicketsModal';
import { BookingCard } from '../src/components/BookingCard';
import { EventCard } from '../src/components/EventCard';
import { AuthProvider } from '../src/context/AuthContext';
import { AuthPage } from '../src/pages/AuthPage';
import { BookingItem, EventItem } from '../src/types';

const futureIso = (days: number) =>
  new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
const pastIso = (days: number) =>
  new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

const baseEvent: EventItem = {
  id: 'ev-1',
  eventCode: 'CON-2026-01',
  name: 'Neon Horizons Live',
  venue: 'Madison Arena',
  category: 'concert',
  dateTime: futureIso(5),
  ticketPrice: 50,
  seatsAvailable: 12,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

describe('EventCard', () => {
  it('enables Book button for upcoming available event and triggers onBook', () => {
    const onBook = vi.fn();
    render(
      <EventCard
        event={baseEvent}
        isAdmin={false}
        onBook={onBook}
        onEdit={vi.fn()}
        onAddSeats={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    const bookBtn = screen.getByRole('button', { name: 'Book' });
    expect(bookBtn).toBeEnabled();
    fireEvent.click(bookBtn);
    expect(onBook).toHaveBeenCalledWith(baseEvent);
    expect(screen.queryByRole('button', { name: /add seats/i })).not.toBeInTheDocument();
  });

  it('disables Book button when event is sold out', () => {
    render(
      <EventCard
        event={{ ...baseEvent, seatsAvailable: 0 }}
        isAdmin={false}
        onBook={vi.fn()}
        onEdit={vi.fn()}
        onAddSeats={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    const btn = screen.getByRole('button', { name: 'Sold Out' });
    expect(btn).toBeDisabled();
  });

  it('disables Book button when event has already started', () => {
    render(
      <EventCard
        event={{ ...baseEvent, dateTime: pastIso(1) }}
        isAdmin={false}
        onBook={vi.fn()}
        onEdit={vi.fn()}
        onAddSeats={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    const btn = screen.getByRole('button', { name: 'Event Started' });
    expect(btn).toBeDisabled();
  });

  it('shows Admin action buttons when isAdmin is true', () => {
    render(
      <EventCard
        event={baseEvent}
        isAdmin={true}
        onBook={vi.fn()}
        onEdit={vi.fn()}
        onAddSeats={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    expect(screen.getByRole('button', { name: /add seats/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /edit/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /delete/i })).toBeInTheDocument();
  });
});

describe('BookTicketsModal', () => {
  it('updates ticket count and total amount and submits chosen quantity', async () => {
    const onConfirm = vi.fn().mockResolvedValue(undefined);
    render(<BookTicketsModal event={baseEvent} onClose={vi.fn()} onConfirm={onConfirm} />);

    expect(screen.getAllByText('$50.00')).toHaveLength(2);
    fireEvent.click(screen.getByRole('button', { name: 'Increase tickets' }));
    fireEvent.click(screen.getByRole('button', { name: 'Increase tickets' }));
    expect(screen.getByText('$150.00')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Confirm Booking' }));
    await waitFor(() => {
      expect(onConfirm).toHaveBeenCalledWith(3);
    });
  });
});

describe('BookingCard', () => {
  const confirmedBooking: BookingItem = {
    id: 'bk-1',
    userId: 'u-1',
    eventId: 'ev-1',
    tickets: 2,
    totalPrice: 100,
    bookedAt: new Date().toISOString(),
    status: 'confirmed',
    event: {
      id: 'ev-1',
      eventCode: 'CON-2026-01',
      name: 'Neon Horizons Live',
      venue: 'Madison Arena',
      category: 'concert',
      dateTime: futureIso(5),
      ticketPrice: 50,
    },
  };

  it('shows Cancel Booking button for confirmed upcoming booking', () => {
    const onCancel = vi.fn();
    render(<BookingCard booking={confirmedBooking} cancelling={false} onCancel={onCancel} />);

    const cancelBtn = screen.getByRole('button', { name: /cancel booking/i });
    fireEvent.click(cancelBtn);
    expect(onCancel).toHaveBeenCalledWith(confirmedBooking);
  });

  it('hides Cancel Booking button when booking is already cancelled or event started', () => {
    const { rerender } = render(
      <BookingCard
        booking={{ ...confirmedBooking, status: 'cancelled' }}
        cancelling={false}
        onCancel={vi.fn()}
      />
    );
    expect(screen.queryByRole('button', { name: /cancel booking/i })).not.toBeInTheDocument();

    rerender(
      <BookingCard
        booking={{
          ...confirmedBooking,
          event: { ...confirmedBooking.event, dateTime: pastIso(1) },
        }}
        cancelling={false}
        onCancel={vi.fn()}
      />
    );
    expect(screen.queryByRole('button', { name: /cancel booking/i })).not.toBeInTheDocument();
  });
});

describe('AuthPage', () => {
  it('switches between Sign In and Create Account and populates demo credentials', () => {
    render(
      <AuthProvider>
        <AuthPage onNotify={vi.fn()} />
      </AuthProvider>
    );

    expect(screen.getByRole('heading', { name: /sign in to your account/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /demo admin/i }));
    expect(screen.getByLabelText(/email address/i)).toHaveValue('admin@eventpulse.com');

    fireEvent.click(screen.getByRole('button', { name: /create account/i }));
    expect(screen.getByLabelText(/full name/i)).toBeInTheDocument();
  });
});

