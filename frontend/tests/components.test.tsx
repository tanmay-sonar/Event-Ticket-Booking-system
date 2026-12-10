import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { BookTicketsModal } from '../src/components/BookTicketsModal';
import { BookingCard } from '../src/components/BookingCard';
import { EventCard } from '../src/components/EventCard';
import { TicketPassModal } from '../src/components/TicketPassModal';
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
  name: 'Indie Horizon Live',
  description: 'Open-air live concert in Mumbai.',
  venue: 'Jio World Garden, Mumbai',
  category: 'concert',
  dateTime: futureIso(5),
  ticketPrice: 1500,
  seatsAvailable: 12,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

describe('EventCard', () => {
  it('enables Book button, formats price in Rs., and supports save/details callbacks', () => {
    const onBook = vi.fn();
    const onToggleSave = vi.fn();
    const onViewDetails = vi.fn();
    render(
      <EventCard
        event={baseEvent}
        isAdmin={false}
        saved={false}
        onToggleSave={onToggleSave}
        onViewDetails={onViewDetails}
        onBook={onBook}
        onEdit={vi.fn()}
        onAddSeats={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    expect(screen.getByText('Rs. 1,500')).toBeInTheDocument();
    const bookBtn = screen.getByRole('button', { name: 'Book' });
    expect(bookBtn).toBeEnabled();
    fireEvent.click(bookBtn);
    expect(onBook).toHaveBeenCalledWith(baseEvent);

    fireEvent.click(screen.getByRole('button', { name: /save event/i }));
    expect(onToggleSave).toHaveBeenCalledWith('ev-1');

    fireEvent.click(screen.getByRole('button', { name: /details/i }));
    expect(onViewDetails).toHaveBeenCalledWith(baseEvent);

    expect(screen.queryByRole('button', { name: /add seats/i })).not.toBeInTheDocument();
  });

  it('disables Book button when event is sold out', () => {
    render(
      <EventCard
        event={{ ...baseEvent, seatsAvailable: 0 }}
        isAdmin={false}
        saved={false}
        onToggleSave={vi.fn()}
        onViewDetails={vi.fn()}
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
        saved={false}
        onToggleSave={vi.fn()}
        onViewDetails={vi.fn()}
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
        saved={true}
        onToggleSave={vi.fn()}
        onViewDetails={vi.fn()}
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
  it('updates ticket count and Rs. total amount and submits chosen quantity', async () => {
    const onConfirm = vi.fn().mockResolvedValue(undefined);
    render(<BookTicketsModal event={baseEvent} onClose={vi.fn()} onConfirm={onConfirm} />);

    expect(screen.getAllByText('Rs. 1,500').length).toBeGreaterThanOrEqual(2);
    fireEvent.click(screen.getByRole('button', { name: 'Increase tickets' }));
    fireEvent.click(screen.getByRole('button', { name: 'Increase tickets' }));
    expect(screen.getAllByText('Rs. 4,500').length).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getByRole('button', { name: /Pay Rs\. 4,500 & Confirm/i }));
    await waitFor(() => {
      expect(onConfirm).toHaveBeenCalledWith(3);
    });
  });
});

describe('BookingCard & TicketPassModal', () => {
  const confirmedBooking: BookingItem = {
    id: 'bk-1234567890abcdef',
    userId: 'u-1',
    eventId: 'ev-1',
    tickets: 2,
    totalPrice: 3000,
    bookedAt: new Date().toISOString(),
    status: 'confirmed',
    event: {
      id: 'ev-1',
      eventCode: 'CON-2026-01',
      name: 'Indie Horizon Live',
      venue: 'Jio World Garden, Mumbai',
      category: 'concert',
      dateTime: futureIso(5),
      ticketPrice: 1500,
    },
  };

  it('shows Cancel Booking and View E-Ticket for confirmed upcoming booking', () => {
    const onCancel = vi.fn();
    const onViewPass = vi.fn();
    render(
      <BookingCard
        booking={confirmedBooking}
        cancelling={false}
        onCancel={onCancel}
        onViewPass={onViewPass}
      />
    );

    expect(screen.getByText('Rs. 3,000')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /view e-ticket/i }));
    expect(onViewPass).toHaveBeenCalledWith(confirmedBooking);

    fireEvent.click(screen.getByRole('button', { name: /cancel booking/i }));
    expect(onCancel).toHaveBeenCalledWith(confirmedBooking);
  });

  it('hides Cancel Booking button when booking is cancelled or event started', () => {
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

  it('renders printable digital E-Ticket pass with QR seal and Rs. amount', () => {
    render(
      <TicketPassModal
        booking={confirmedBooking}
        attendeeName="Alex Rivera"
        onClose={vi.fn()}
      />
    );

    expect(screen.getByText('Alex Rivera')).toBeInTheDocument();
    expect(screen.getByText('Rs. 3,000')).toBeInTheDocument();
    expect(screen.getByLabelText('Digital verification QR seal')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /print \/ save pass/i })).toBeInTheDocument();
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
