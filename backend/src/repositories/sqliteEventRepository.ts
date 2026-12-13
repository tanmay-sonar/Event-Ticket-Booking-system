import type { SQLInputValue } from 'node:sqlite';
import { AppDatabase } from '../db/database';
import { Event, EventSearchFilters } from '../domain/types';
import { IEventRepository } from './interfaces';

interface EventRow {
  id: string;
  event_code: string;
  name: string;
  description: string;
  venue: string;
  category: string;
  date_time: string;
  ticket_price: number;
  seats_available: number;
  created_at: string;
  updated_at: string;
}

export class SqliteEventRepository implements IEventRepository {
  constructor(private readonly db: AppDatabase) { }

  private mapRow(row: EventRow): Event {
    return {
      id: row.id,
      eventCode: row.event_code,
      name: row.name,
      description: row.description ?? '',
      venue: row.venue,
      category: row.category,
      dateTime: row.date_time,
      ticketPrice: row.ticket_price,
      seatsAvailable: row.seats_available,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  public create(event: Event): Event {
    this.db.raw
      .prepare(
        `INSERT INTO events (
          id, event_code, name, description, venue, category, date_time, ticket_price, seats_available, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        event.id,
        event.eventCode,
        event.name,
        event.description,
        event.venue,
        event.category,
        event.dateTime,
        event.ticketPrice,
        event.seatsAvailable,
        event.createdAt,
        event.updatedAt
      );
    return event;
  }

  public findById(id: string): Event | null {
    const row = this.db.raw
      .prepare('SELECT * FROM events WHERE id = ?')
      .get(id) as EventRow | undefined;
    return row ? this.mapRow(row) : null;
  }

  public findByEventCode(eventCode: string): Event | null {
    const row = this.db.raw
      .prepare('SELECT * FROM events WHERE event_code = ? COLLATE NOCASE')
      .get(eventCode.trim()) as EventRow | undefined;
    return row ? this.mapRow(row) : null;
  }

  public findUpcoming(nowIso: string): Event[] {
    const rows = this.db.raw
      .prepare('SELECT * FROM events WHERE date_time > ? ORDER BY date_time ASC')
      .all(nowIso) as unknown as EventRow[];
    return rows.map((row) => this.mapRow(row));
  }

  public findAll(): Event[] {
    const rows = this.db.raw
      .prepare('SELECT * FROM events ORDER BY date_time ASC')
      .all() as unknown as EventRow[];
    return rows.map((row) => this.mapRow(row));
  }

  public search(filters: EventSearchFilters, nowIso: string): Event[] {
    const conditions: string[] = [];
    const params: SQLInputValue[] = [];

    if (!filters.includePast) {
      conditions.push('date_time > ?');
      params.push(nowIso);
    }

    if (filters.name) {
      conditions.push('(LOWER(name) LIKE ? OR LOWER(event_code) LIKE ?)');
      const term = `%${filters.name.trim().toLowerCase()}%`;
      params.push(term, term);
    }

    if (filters.venue) {
      conditions.push('LOWER(venue) LIKE ?');
      params.push(`%${filters.venue.trim().toLowerCase()}%`);
    }

    if (filters.category) {
      conditions.push('LOWER(category) = ?');
      params.push(filters.category.trim().toLowerCase());
    }

    if (filters.startDate) {
      conditions.push('date_time >= ?');
      params.push(filters.startDate);
    }

    if (filters.endDate) {
      conditions.push('date_time <= ?');
      params.push(filters.endDate);
    }

    if (filters.minPrice !== undefined) {
      conditions.push('ticket_price >= ?');
      params.push(filters.minPrice);
    }

    if (filters.maxPrice !== undefined) {
      conditions.push('ticket_price <= ?');
      params.push(filters.maxPrice);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const sql = `SELECT * FROM events ${whereClause} ORDER BY date_time ASC`;
    const rows = this.db.raw.prepare(sql).all(...params) as unknown as EventRow[];
    return rows.map((row) => this.mapRow(row));
  }

  public update(event: Event): Event {
    this.db.raw
      .prepare(
        `UPDATE events
         SET event_code = ?, name = ?, description = ?, venue = ?, category = ?, date_time = ?,
             ticket_price = ?, seats_available = ?, updated_at = ?
         WHERE id = ?`
      )
      .run(
        event.eventCode,
        event.name,
        event.description,
        event.venue,
        event.category,
        event.dateTime,
        event.ticketPrice,
        event.seatsAvailable,
        event.updatedAt,
        event.id
      );
    return event;
  }

  public delete(id: string): boolean {
    const result = this.db.raw.prepare('DELETE FROM events WHERE id = ?').run(id);
    return Number(result.changes) > 0;
  }

  public updateSeats(id: string, newSeatsAvailable: number, updatedAt: string): Event {
    this.db.raw
      .prepare('UPDATE events SET seats_available = ?, updated_at = ? WHERE id = ?')
      .run(newSeatsAvailable, updatedAt, id);
    const updated = this.findById(id);
    if (!updated) {
      throw new Error(`Event ${id} disappeared during seat update`);
    }
    return updated;
  }

  /**
   * Atomically decrements seats_available by `tickets` using a single
   * UPDATE ... WHERE id = ? AND seats_available >= ? statement.
   * Returns the updated event if the row was affected, null if not enough seats
   * (the calling service should raise a ValidationError in that case).
   */
  public atomicDecrementSeats(id: string, tickets: number, updatedAt: string): Event | null {
    const result = this.db.raw
      .prepare(
        'UPDATE events SET seats_available = seats_available - ?, updated_at = ? WHERE id = ? AND seats_available >= ?'
      )
      .run(tickets, updatedAt, id, tickets);

    if (Number(result.changes) === 0) {
      // Either the event doesn't exist or seats_available < tickets
      return null;
    }

    return this.findById(id);
  }
}

