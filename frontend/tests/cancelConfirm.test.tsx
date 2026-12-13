import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '../src/api/client';
import { AuthProvider } from '../src/context/AuthContext';
import { MyBookingsPage } from '../src/pages/MyBookingsPage';
import { BookingItem } from '../src/types';

const futureIso = (days: number) =>
  new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

const sampleBooking: BookingItem = {
  id: 'bk-confirm-1',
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

function seedAuth() {
  localStorage.setItem(
    'eventpulse_auth',
    JSON.stringify({
      token: 'valid-token',
      user: {
        id: 'u-1',
        name: 'Alex Rivera',
        email: 'alex@eventpulse.com',
        role: 'user',
        createdAt: new Date().toISOString(),
      },
    })
  );
}

describe('MyBookingsPage — confirmation before cancelling', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
    seedAuth();
  });

  it('opens a confirmation dialog on Cancel click and cancels only after confirming', async () => {
    vi.spyOn(apiClient, 'getMyBookings').mockResolvedValue({
      bookings: [sampleBooking],
    });
    const cancelSpy = vi.spyOn(apiClient, 'cancelBooking').mockResolvedValue({
      ...sampleBooking,
      status: 'cancelled',
    });

    const onNotify = vi.fn();
    render(
      <BrowserRouter>
        <AuthProvider>
          <MyBookingsPage onNotify={onNotify} />
        </AuthProvider>
      </BrowserRouter>
    );

    const cancelBtn = await screen.findByRole('button', { name: /cancel booking/i });
    fireEvent.click(cancelBtn);

    // Must open a confirmation dialog and NOT call cancelBooking immediately
    const dialog = await screen.findByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(cancelSpy).not.toHaveBeenCalled();

    // Dismissing keeps the booking intact
    fireEvent.click(screen.getByRole('button', { name: /keep booking/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(cancelSpy).not.toHaveBeenCalled();

    // Clicking Cancel Booking again and confirming invokes cancelBooking
    fireEvent.click(screen.getByRole('button', { name: /cancel booking/i }));
    const confirmBtn = await screen.findByRole('button', { name: /confirm cancel/i });
    fireEvent.click(confirmBtn);

    await waitFor(() => {
      expect(cancelSpy).toHaveBeenCalledWith('valid-token', 'bk-confirm-1');
    });
  });
});
