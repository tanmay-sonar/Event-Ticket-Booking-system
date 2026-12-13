import { AppDatabase } from '../db/database';
import { Booking, BookingStatus, BookingWithEvent } from '../domain/types';
import { IBookingRepository } from './interfaces';

interface BookingRow {
  id: string;
  user_id: string;
  event_id: string;
  tickets: number;
  total_price: number;
  booked_at: string;
  status: BookingStatus;
}

interface BookingWithEventRow extends BookingRow {
  event_code: string;
  event_name: string;
  event_venue: string;
  event_category: string;
  event_date_time: string;
  event_ticket_price: number;
}

export class SqliteBookingRepository implements IBookingRepository {
  constructor(private readonly db: AppDatabase) {}

  private mapRow(row: BookingRow): Booking {
    return {
      id: row.id,
      userId: row.user_id,
      eventId: row.event_id,
      tickets: row.tickets,
      totalPrice: row.total_price,
      bookedAt: row.booked_at,
      status: row.status,
    };
  }

  public create(booking: Booking): Booking {
    this.db.raw
      .prepare(
        `INSERT INTO bookings (id, user_id, event_id, tickets, total_price, booked_at, status)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        booking.id,
        booking.userId,
        booking.eventId,
        booking.tickets,
        booking.totalPrice,
        booking.bookedAt,
        booking.status
      );
    return booking;
  }

  public findById(id: string): Booking | null {
    const row = this.db.raw
      .prepare('SELECT id, user_id, event_id, tickets, total_price, booked_at, status FROM bookings WHERE id = ?')
      .get(id) as BookingRow | undefined;
    return row ? this.mapRow(row) : null;
  }

  public findByUserIdWithEvents(userId: string): BookingWithEvent[] {
    const rows = this.db.raw
      .prepare(
        `SELECT
           b.id, b.user_id, b.event_id, b.tickets, b.total_price, b.booked_at, b.status,
           e.event_code, e.name AS event_name, e.venue AS event_venue,
           e.category AS event_category, e.date_time AS event_date_time,
           e.ticket_price AS event_ticket_price
         FROM bookings b
         INNER JOIN events e ON e.id = b.event_id
         WHERE b.user_id = ?
         ORDER BY b.booked_at DESC`
      )
      .all(userId) as unknown as BookingWithEventRow[];

    return rows.map((row) => ({
      ...this.mapRow(row),
      event: {
        id: row.event_id,
        eventCode: row.event_code,
        name: row.event_name,
        venue: row.event_venue,
        category: row.event_category,
        dateTime: row.event_date_time,
        ticketPrice: row.event_ticket_price,
      },
    }));
  }

  public updateStatus(id: string, status: BookingStatus): Booking {
    this.db.raw.prepare('UPDATE bookings SET status = ? WHERE id = ?').run(status, id);
    const updated = this.findById(id);
    if (!updated) {
      throw new Error(`Booking ${id} disappeared during status update`);
    }
    return updated;
  }

  public getAdminStats() {
    // Aggregate confirmed bookings only
    const totals = this.db.raw
      .prepare(
        `SELECT
           COUNT(*)        AS totalBookings,
           COALESCE(SUM(total_price), 0) AS totalRevenue
         FROM bookings
         WHERE status = 'confirmed'`
      )
      .get() as { totalBookings: number; totalRevenue: number };

    const perEvent = this.db.raw
      .prepare(
        `SELECT
           b.event_id       AS eventId,
           e.event_code     AS eventCode,
           e.name           AS eventName,
           SUM(b.tickets)   AS seatsSold
         FROM bookings b
         INNER JOIN events e ON e.id = b.event_id
         WHERE b.status = 'confirmed'
         GROUP BY b.event_id, e.event_code, e.name
         ORDER BY seatsSold DESC`
      )
      .all() as unknown as Array<{
        eventId: string;
        eventCode: string;
        eventName: string;
        seatsSold: number;
      }>;

    return {
      totalBookings: Number(totals.totalBookings),
      totalRevenue: Math.round(Number(totals.totalRevenue) * 100) / 100,
      seatsSoldPerEvent: perEvent.map((r) => ({
        eventId: r.eventId,
        eventCode: r.eventCode,
        eventName: r.eventName,
        seatsSold: Number(r.seatsSold),
      })),
    };
  }
}

