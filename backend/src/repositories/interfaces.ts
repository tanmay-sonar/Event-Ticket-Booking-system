import { Event, EventSearchFilters, User } from '../domain/types';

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
}

