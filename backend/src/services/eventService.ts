import { v4 as uuidv4 } from 'uuid';
import { ConflictError, NotFoundError, ValidationError } from '../domain/errors';
import {
  EventSortField,
  PaginatedResult,
  PaginationParams,
  SortOrder,
  paginate,
} from '../domain/pagination';
import {
  CreateEventInput,
  Event,
  EventSearchFilters,
  UpdateEventInput,
} from '../domain/types';
import {
  requireIsoDate,
  requireNonEmptyString,
  requirePositiveWholeNumber,
  roundCurrency,
} from '../domain/validators';
import { IEventRepository, ITransactionRunner } from '../repositories/interfaces';

export class EventService {
  constructor(
    private readonly eventRepo: IEventRepository,
    private readonly txRunner?: ITransactionRunner
  ) {}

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
      description: validated.description ?? '',
      createdAt: now,
      updatedAt: now,
    };

    return this.eventRepo.create(event);
  }

  public getUpcomingEvents(
    includePast = false,
    pagination?: PaginationParams,
    sortBy: EventSortField = 'date',
    sortOrder: SortOrder = 'asc'
  ): PaginatedResult<Event> {
    const all = includePast
      ? this.eventRepo.findAll()
      : this.eventRepo.findUpcoming(new Date().toISOString());

    const sorted = this.sortEvents(all, sortBy, sortOrder);
    const { page = 1, limit = 20 } = pagination ?? {};
    return paginate(sorted, page, limit);
  }

  public searchEvents(
    filters: EventSearchFilters,
    pagination?: PaginationParams,
    sortBy: EventSortField = 'date',
    sortOrder: SortOrder = 'asc'
  ): PaginatedResult<Event> {
    const normalized: EventSearchFilters = { ...filters };

    if (normalized.startDate) {
      normalized.startDate = requireIsoDate(normalized.startDate, 'startDate');
    }
    if (normalized.endDate) {
      normalized.endDate = requireIsoDate(normalized.endDate, 'endDate');
    }
    if (normalized.minPrice !== undefined && (!Number.isFinite(normalized.minPrice) || normalized.minPrice < 0)) {
      throw new ValidationError('minPrice must be a non-negative number');
    }
    if (normalized.maxPrice !== undefined && (!Number.isFinite(normalized.maxPrice) || normalized.maxPrice < 0)) {
      throw new ValidationError('maxPrice must be a non-negative number');
    }

    const all = this.eventRepo.search(normalized, new Date().toISOString());
    const sorted = this.sortEvents(all, sortBy, sortOrder);
    const { page = 1, limit = 20 } = pagination ?? {};
    return paginate(sorted, page, limit);
  }

  private sortEvents(events: Event[], sortBy: EventSortField, sortOrder: SortOrder): Event[] {
    return [...events].sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'price') {
        cmp = a.ticketPrice - b.ticketPrice;
      } else if (sortBy === 'seats') {
        cmp = a.seatsAvailable - b.seatsAvailable;
      } else {
        // 'date' — default
        cmp = new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime();
      }
      return sortOrder === 'desc' ? -cmp : cmp;
    });
  }

  public updateEvent(id: string, input: UpdateEventInput): Event {
    const existing = this.eventRepo.findById(id);
    if (!existing) {
      throw new NotFoundError(`Event '${id}' not found`);
    }

    const merged: CreateEventInput = {
      eventCode: input.eventCode ?? existing.eventCode,
      name: input.name ?? existing.name,
      description: input.description ?? existing.description,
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
      description: validated.description ?? existing.description,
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
    const seats = requirePositiveWholeNumber(rawSeats, 'Seats to add');

    const execute = (): Event => {
      const existing = this.eventRepo.findById(id);
      if (!existing) {
        throw new NotFoundError(`Event '${id}' not found`);
      }

      return this.eventRepo.updateSeats(
        existing.id,
        existing.seatsAvailable + seats,
        new Date().toISOString()
      );
    };

    return this.txRunner ? this.txRunner.transaction(execute) : execute();
  }

  private validateEventFields(input: CreateEventInput): CreateEventInput {
    const eventCode = requireNonEmptyString(input.eventCode, 'Event code');
    const name = requireNonEmptyString(input.name, 'Event name');
    const description = typeof input.description === 'string' ? input.description.trim() : '';
    const venue = requireNonEmptyString(input.venue, 'Venue');
    const category = requireNonEmptyString(input.category, 'Category').toLowerCase();
    const dateTime = requireIsoDate(input.dateTime, 'dateTime');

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
      description,
      venue,
      category,
      dateTime,
      ticketPrice: roundCurrency(ticketPrice),
      seatsAvailable,
    };
  }
}
