import { v4 as uuidv4 } from 'uuid';
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from '../domain/errors';
import { PaginatedResult, PaginationParams, paginate } from '../domain/pagination';
import { Booking, BookingWithEvent } from '../domain/types';
import { requirePositiveWholeNumber, roundCurrency } from '../domain/validators';
import {
  IBookingRepository,
  IEventRepository,
  ITransactionRunner,
} from '../repositories/interfaces';

export class BookingService {
  constructor(
    private readonly bookingRepo: IBookingRepository,
    private readonly eventRepo: IEventRepository,
    private readonly txRunner: ITransactionRunner
  ) {}

  public bookTickets(userId: string, eventId: string, rawTickets: unknown): Booking {
    const tickets = requirePositiveWholeNumber(rawTickets, 'Number of tickets');

    return this.txRunner.transaction(() => {
      // Read the event first (for dateTime validation and price snapshot)
      const event = this.eventRepo.findById(eventId);
      if (!event) {
        throw new NotFoundError(`Event '${eventId}' not found`);
      }

      if (new Date(event.dateTime).getTime() <= Date.now()) {
        throw new ValidationError('Cannot book tickets for a past or already started event');
      }

      // Upfront seat check for a clear error message (the atomic step below
      // is the real guard; this provides a better error when obviously over-booking)
      if (tickets > event.seatsAvailable) {
        throw new ValidationError(
          `Requested ${tickets} ticket(s), but only ${event.seatsAvailable} seat(s) available`
        );
      }

      const now = new Date().toISOString();

      // Atomic decrement: UPDATE ... WHERE seats_available >= tickets
      // Returns null if another concurrent booking already claimed the seats
      const updatedEvent = this.eventRepo.atomicDecrementSeats(event.id, tickets, now);
      if (!updatedEvent) {
        throw new ValidationError(
          `Not enough seats available. Another booking may have just claimed them.`
        );
      }

      const booking: Booking = {
        id: uuidv4(),
        userId,
        eventId: event.id,
        tickets,
        totalPrice: roundCurrency(event.ticketPrice * tickets),
        bookedAt: now,
        status: 'confirmed',
      };

      return this.bookingRepo.create(booking);
    });
  }

  public getAdminStats() {
    return this.bookingRepo.getAdminStats();
  }

  public getUserBookings(
    userId: string,
    pagination?: PaginationParams
  ): PaginatedResult<BookingWithEvent> {
    const all = this.bookingRepo.findByUserIdWithEvents(userId);
    const { page = 1, limit = 20 } = pagination ?? {};
    return paginate(all, page, limit);
  }

  public cancelBooking(userId: string, bookingId: string): Booking {
    return this.txRunner.transaction(() => {
      const booking = this.bookingRepo.findById(bookingId);
      if (!booking) {
        throw new NotFoundError(`Booking '${bookingId}' not found`);
      }

      if (booking.userId !== userId) {
        throw new ForbiddenError('Only the user who made this booking can cancel it');
      }

      if (booking.status === 'cancelled') {
        throw new ConflictError('This booking is already cancelled');
      }

      const event = this.eventRepo.findById(booking.eventId);
      if (!event) {
        throw new NotFoundError(`Event '${booking.eventId}' not found`);
      }

      if (new Date(event.dateTime).getTime() <= Date.now()) {
        throw new ValidationError('Cannot cancel a booking after the event has already started');
      }

      const now = new Date().toISOString();
      this.eventRepo.updateSeats(event.id, event.seatsAvailable + booking.tickets, now);
      return this.bookingRepo.updateStatus(booking.id, 'cancelled');
    });
  }
}
