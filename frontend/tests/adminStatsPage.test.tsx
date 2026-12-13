import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import { apiClient } from '../src/api/client';

function seedUser(role: 'user' | 'admin') {
  localStorage.setItem(
    'eventpulse_auth',
    JSON.stringify({
      token: `${role}-token`,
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

describe('AdminStatsPage (/admin/stats)', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
    window.history.pushState({}, '', '/admin/stats');
  });

  it('prevents normal users from opening /admin/stats and redirects to events dashboard', async () => {
    seedUser('user');
    vi.spyOn(apiClient, 'getEvents').mockResolvedValue({ events: [] });
    const statsSpy = vi.spyOn(apiClient, 'getAdminStats' as never);

    render(<App />);

    await waitFor(() => {
      expect(screen.queryByRole('heading', { name: /admin analytics/i })).not.toBeInTheDocument();
    });
    expect(screen.queryByRole('link', { name: /analytics/i })).not.toBeInTheDocument();
    expect(statsSpy).not.toHaveBeenCalled();
  });

  it('shows loading state then renders totals in Rs. and a bar chart for admins', async () => {
    seedUser('admin');
    let resolveStats!: (val: unknown) => void;
    const pendingPromise = new Promise((res) => {
      resolveStats = res;
    });

    vi.spyOn(apiClient, 'getEvents').mockResolvedValue({ events: [] });
    (vi.spyOn(apiClient as Record<string, unknown>, 'getAdminStats' as never) as ReturnType<typeof vi.fn>).mockReturnValue(
      pendingPromise
    );

    render(<App />);

    expect(await screen.findByText(/loading analytics/i)).toBeInTheDocument();

    resolveStats({
      totalBookings: 14,
      totalRevenue: 42500,
      seatsSoldPerEvent: [
        { eventId: 'e1', eventCode: 'CON-1', eventName: 'Indie Horizon Live', seatsSold: 30 },
        { eventId: 'e2', eventCode: 'CONF-2', eventName: 'India AI Summit', seatsSold: 15 },
      ],
    });

    expect(await screen.findByText('14')).toBeInTheDocument();
    expect(screen.getByText('Rs. 42,500')).toBeInTheDocument();
    expect(screen.getByTestId('seats-bar-chart')).toBeInTheDocument();
    expect(screen.getByText('Indie Horizon Live')).toBeInTheDocument();
    expect(screen.getByText('30 seats')).toBeInTheDocument();
  });

  it('displays an error state with retry when loading stats fails', async () => {
    seedUser('admin');
    vi.spyOn(apiClient, 'getEvents').mockResolvedValue({ events: [] });
    const statsSpy = vi
      .spyOn(apiClient as Record<string, unknown>, 'getAdminStats' as never) as ReturnType<
      typeof vi.fn
    >;
    statsSpy
      .mockRejectedValueOnce(new Error('Stats service unavailable'))
      .mockResolvedValueOnce({
        totalBookings: 3,
        totalRevenue: 7500,
        seatsSoldPerEvent: [],
      });

    render(<App />);

    expect(await screen.findByText(/stats service unavailable/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /retry/i }));

    expect(await screen.findByText('Rs. 7,500')).toBeInTheDocument();
    expect(statsSpy).toHaveBeenCalledTimes(2);
  });
});
