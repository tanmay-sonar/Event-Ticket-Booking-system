export type UserRole = 'user' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  createdAt: string;
}

export type PublicUser = Omit<User, 'passwordHash'>;

export interface AuthPayload {
  userId: string;
  email: string;
  role: UserRole;
  name: string;
}

export interface AuthResponse {
  token: string;
  user: PublicUser;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  adminCode?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface Event {
  id: string;
  eventCode: string;
  name: string;
  description: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: number;
  seatsAvailable: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEventInput {
  eventCode: string;
  name: string;
  description?: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: number;
  seatsAvailable: number;
}

export type UpdateEventInput = Partial<CreateEventInput>;

export interface EventSearchFilters {
  name?: string;
  venue?: string;
  category?: string;
  startDate?: string;
  endDate?: string;
  minPrice?: number;
  maxPrice?: number;
  includePast?: boolean;
}

export type BookingStatus = 'confirmed' | 'cancelled';

export interface Booking {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  totalPrice: number;
  bookedAt: string;
  status: BookingStatus;
}

export interface BookingEventSummary {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: number;
}

export interface BookingWithEvent extends Booking {
  event: BookingEventSummary;
}


