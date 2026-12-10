import { v4 as uuidv4 } from 'uuid';
import { ConflictError, NotFoundError, ValidationError } from '../domain/errors';
import {
  CreateEventInput,
  Event,
  EventSearchFilters,
  UpdateEventInput,
} from '../domain/types';
import { IEventRepository } from '../repositories/interfaces';

export class EventService {
  constructor(private readonly eventRepo: IEventRepository) {}

  public createEvent(input: CreateEventInput): Event {
    const validated = this.validateEventFields(input);

    const existing = this.eventRepo.findByEventCode(validated.eventCode);
    if (existing) {
      throw new ConflictError(`Event code '${validated.eventCode}' already exists`);
    }

    const now = new Date().toISOString();
    const event: Event = {
      id: uuidv4(),
      ...validated,
      createdAt: now,
      updatedAt: now,
    };

    return this.eventRepo.create(event);
  }

  public getUpcomingEvents(includePast = false): Event[] {
    if (includePast) {
      return this.eventRepo.findAll();
    }
    return this.eventRepo.findUpcoming(new Date().toISOString());
  }

  public searchEvents(filters: EventSearchFilters): Event[] {
    const normalized: EventSearchFilters = { ...filters };

    if (normalized.startDate) {
      normalized.startDate = this.parseIsoDate(normalized.startDate, 'startDate');
    }
    if (normalized.endDate) {
      normalized.endDate = this.parseIsoDate(normalized.endDate, 'endDate');
    }
    if (normalized.minPrice !== undefined && (!Number.isFinite(normalized.minPrice) || normalized.minPrice < 0)) {
      throw new ValidationError('minPrice must be a non-negative number');
    }
    if (normalized.maxPrice !== undefined && (!Number.isFinite(normalized.maxPrice) || normalized.maxPrice < 0)) {
      throw new ValidationError('maxPrice must be a non-negative number');
    }

    return this.eventRepo.search(normalized, new Date().toISOString());
  }

  public updateEvent(id: string, input: UpdateEventInput): Event {
    const existing = this.eventRepo.findById(id);
    if (!existing) {
      throw new NotFoundError(`Event '${id}' not found`);
    }

    const merged: CreateEventInput = {
      eventCode: input.eventCode ?? existing.eventCode,
      name: input.name ?? existing.name,
      venue: input.venue ?? existing.venue,
      category: input.category ?? existing.category,
      dateTime: input.dateTime ?? existing.dateTime,
      ticketPrice: input.ticketPrice ?? existing.ticketPrice,
      seatsAvailable: input.seatsAvailable ?? existing.seatsAvailable,
    };

    const validated = this.validateEventFields(merged);

    const codeOwner = this.eventRepo.findByEventCode(validated.eventCode);
    if (codeOwner && codeOwner.id !== id) {
      throw new ConflictError(`Event code '${validated.eventCode}' already exists`);
    }

    const updated: Event = {
      ...existing,
      ...validated,
      updatedAt: new Date().toISOString(),
    };

    return this.eventRepo.update(updated);
  }

  public deleteEvent(id: string): void {
    const deleted = this.eventRepo.delete(id);
    if (!deleted) {
      throw new NotFoundError(`Event '${id}' not found`);
    }
  }

  public addSeats(id: string, rawSeats: unknown): Event {
    if (typeof rawSeats !== 'number' || !Number.isInteger(rawSeats) || rawSeats < 1) {
      throw new ValidationError('Seats to add must be a whole number of at least 1');
    }

    const existing = this.eventRepo.findById(id);
    if (!existing) {
      throw new NotFoundError(`Event '${id}' not found`);
    }

    return this.eventRepo.updateSeats(
      existing.id,
      existing.seatsAvailable + rawSeats,
      new Date().toISOString()
    );
  }

  private validateEventFields(input: CreateEventInput): CreateEventInput {
    const eventCode = typeof input.eventCode === 'string' ? input.eventCode.trim() : '';
    const name = typeof input.name === 'string' ? input.name.trim() : '';
    const venue = typeof input.venue === 'string' ? input.venue.trim() : '';
    const category = typeof input.category === 'string' ? input.category.trim().toLowerCase() : '';

    if (!eventCode) {
      throw new ValidationError('Event code is required');
    }
    if (!name) {
      throw new ValidationError('Event name is required');
    }
    if (!venue) {
      throw new ValidationError('Venue is required');
    }
    if (!category) {
      throw new ValidationError('Category is required');
    }

    const dateTime = this.parseIsoDate(input.dateTime, 'dateTime');

    const ticketPrice = Number(input.ticketPrice);
    if (!Number.isFinite(ticketPrice) || ticketPrice < 0) {
      throw new ValidationError('Ticket price must be a non-negative number');
    }

    const seatsAvailable = Number(input.seatsAvailable);
    if (!Number.isInteger(seatsAvailable) || seatsAvailable < 0) {
      throw new ValidationError('Seats available must be a whole number of at least 0');
    }

    return {
      eventCode,
      name,
      venue,
      category,
      dateTime,
      ticketPrice: Math.round(ticketPrice * 100) / 100,
      seatsAvailable,
    };
  }

  private parseIsoDate(raw: string, fieldName: string): string {
    if (typeof raw !== 'string' || !raw.trim()) {
      throw new ValidationError(`${fieldName} is required`);
    }
    const parsed = new Date(raw);
    if (Number.isNaN(parsed.getTime())) {
      throw new ValidationError(`${fieldName} must be a valid ISO date/time`);
    }
    return parsed.toISOString();
  }
}
