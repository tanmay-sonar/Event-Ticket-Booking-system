import { Booking, BookingStatus, BookingWithEvent, Event, EventSearchFilters, User } from '../domain/types';

export interface AdminStats {
  totalBookings: number;
  totalRevenue: number;
  seatsSoldPerEvent: Array<{
    eventId: string;
    eventCode: string;
    eventName: string;
    seatsSold: number;
  }>;
}

export interface ITransactionRunner {
  transaction<T>(work: () => T): T;
}

export interface IUserRepository {
  findByEmail(email: string): User | null;
  findById(id: string): User | null;
  create(user: User): User;
}

export interface IEventRepository {
  create(event: Event): Event;
  findById(id: string): Event | null;
  findByEventCode(eventCode: string): Event | null;
  findUpcoming(nowIso: string): Event[];
  findAll(): Event[];
  search(filters: EventSearchFilters, nowIso: string): Event[];
  update(event: Event): Event;
  delete(id: string): boolean;
  updateSeats(id: string, newSeatsAvailable: number, updatedAt: string): Event;
  /**
   * Atomically decrements seats_available by `tickets` only when
   * seats_available >= tickets (single UPDATE WHERE seats_available >= tickets).
   * Returns the updated Event on success, null when the condition was not met
   * (not enough seats — treat as race-condition rejection).
   */
  atomicDecrementSeats(id: string, tickets: number, updatedAt: string): Event | null;
}

export interface IBookingRepository {
  create(booking: Booking): Booking;
  findById(id: string): Booking | null;
  findByUserIdWithEvents(userId: string): BookingWithEvent[];
  updateStatus(id: string, status: BookingStatus): Booking;
  getAdminStats(): AdminStats;
}


