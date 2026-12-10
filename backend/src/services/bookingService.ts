import { v4 as uuidv4 } from 'uuid';
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from '../domain/errors';
import { Booking, BookingWithEvent } from '../domain/types';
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
    if (typeof rawTickets !== 'number' || !Number.isInteger(rawTickets) || rawTickets < 1) {
      throw new ValidationError('Number of tickets must be a whole number of at least 1');
    }

    return this.txRunner.transaction(() => {
      const event = this.eventRepo.findById(eventId);
      if (!event) {
        throw new NotFoundError(`Event '${eventId}' not found`);
      }

      if (new Date(event.dateTime).getTime() <= Date.now()) {
        throw new ValidationError('Cannot book tickets for a past or already started event');
      }

      if (rawTickets > event.seatsAvailable) {
        throw new ValidationError(
          `Requested ${rawTickets} ticket(s), but only ${event.seatsAvailable} seat(s) available`
        );
      }

      const now = new Date().toISOString();
      this.eventRepo.updateSeats(event.id, event.seatsAvailable - rawTickets, now);

      const booking: Booking = {
        id: uuidv4(),
        userId,
        eventId: event.id,
        tickets: rawTickets,
        totalPrice: Math.round(event.ticketPrice * rawTickets * 100) / 100,
        bookedAt: now,
        status: 'confirmed',
      };

      return this.bookingRepo.create(booking);
    });
  }

  public getUserBookings(userId: string): BookingWithEvent[] {
    return this.bookingRepo.findByUserIdWithEvents(userId);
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
