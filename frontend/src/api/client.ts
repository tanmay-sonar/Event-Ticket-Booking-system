import {
  AdminStats,
  AuthResponse,
  BookingItem,
  EventFormInput,
  EventItem,
  EventSearchParams,
} from '../types';

const API_BASE = import.meta.env.VITE_API_URL ?? '/api';

export class ApiError extends Error {
  public readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

let onUnauthorizedHandler: (() => void) | null = null;

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 401 && token && onUnauthorizedHandler) {
    onUnauthorizedHandler();
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = typeof data?.error === 'string' ? data.error : `Request failed (${res.status})`;
    throw new ApiError(message, res.status);
  }

  return data as T;
}

export const apiClient = {
  setOnUnauthorized(handler: (() => void) | null) {
    onUnauthorizedHandler = handler;
  },

  register(payload: { name: string; email: string; password: string; adminCode?: string }) {
    return request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  login(payload: { email: string; password: string }) {
    return request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getEvents(token: string, includePast = false) {
    const qs = includePast ? '?includePast=true' : '';
    return request<{ events: EventItem[] }>(`/events${qs}`, {}, token);
  },

  searchEvents(token: string, params: EventSearchParams) {
    const query = new URLSearchParams();
    if (params.name?.trim()) query.set('name', params.name.trim());
    if (params.venue?.trim()) query.set('venue', params.venue.trim());
    if (params.category && params.category !== 'all') query.set('category', params.category);
    if (params.startDate) query.set('startDate', new Date(params.startDate).toISOString());
    if (params.endDate) {
      // Include the entire end day
      const end = new Date(params.endDate);
      end.setHours(23, 59, 59, 999);
      query.set('endDate', end.toISOString());
    }
    if (params.minPrice !== undefined && params.minPrice !== '') query.set('minPrice', params.minPrice);
    if (params.maxPrice !== undefined && params.maxPrice !== '') query.set('maxPrice', params.maxPrice);
    if (params.includePast) query.set('includePast', 'true');

    const qs = query.toString();
    return request<{ events: EventItem[] }>(`/events/search${qs ? `?${qs}` : ''}`, {}, token);
  },

  createEvent(token: string, payload: EventFormInput) {
    return request<EventItem>(
      '/events',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      token
    );
  },

  updateEvent(token: string, id: string, payload: Partial<EventFormInput>) {
    return request<EventItem>(
      `/events/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      token
    );
  },

  deleteEvent(token: string, id: string) {
    return request<{ message: string }>(
      `/events/${id}`,
      {
        method: 'DELETE',
      },
      token
    );
  },

  addSeats(token: string, eventId: string, seats: number) {
    return request<EventItem>(
      `/events/${eventId}/add-seats`,
      {
        method: 'POST',
        body: JSON.stringify({ seats }),
      },
      token
    );
  },

  bookTickets(token: string, eventId: string, tickets: number) {
    return request<BookingItem>(
      `/events/${eventId}/book`,
      {
        method: 'POST',
        body: JSON.stringify({ tickets }),
      },
      token
    );
  },

  getMyBookings(token: string) {
    return request<{ bookings: BookingItem[] }>('/bookings/me', {}, token);
  },

  cancelBooking(token: string, bookingId: string) {
    return request<BookingItem>(
      `/bookings/${bookingId}/cancel`,
      {
        method: 'POST',
      },
      token
    );
  },

  getAdminStats(token: string) {
    return request<AdminStats>('/admin/stats', {}, token);
  },
};

