import fs from 'node:fs';
import path from 'node:path';
import type { DatabaseSync as NodeDatabaseSync } from 'node:sqlite';

const { DatabaseSync } = process.getBuiltinModule('node:sqlite') as typeof import('node:sqlite');

export class AppDatabase {
  public readonly raw: NodeDatabaseSync;

  constructor(dbPath: string) {
    if (!dbPath || dbPath === ':memory:') {
      throw new Error('A persistent file path is required; in-memory databases are not permitted.');
    }

    const resolvedPath = path.resolve(dbPath);
    fs.mkdirSync(path.dirname(resolvedPath), { recursive: true });

    this.raw = new DatabaseSync(resolvedPath);
    this.raw.exec('PRAGMA journal_mode = WAL;');
    this.raw.exec('PRAGMA foreign_keys = ON;');
    this.initSchema();
  }

  private initSchema(): void {
    this.raw.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL CHECK (role IN ('user', 'admin')),
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS events (
        id TEXT PRIMARY KEY,
        event_code TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        venue TEXT NOT NULL,
        category TEXT NOT NULL,
        date_time TEXT NOT NULL,
        ticket_price REAL NOT NULL CHECK (ticket_price >= 0),
        seats_available INTEGER NOT NULL CHECK (seats_available >= 0),
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS bookings (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        event_id TEXT NOT NULL,
        tickets INTEGER NOT NULL CHECK (tickets >= 1),
        total_price REAL NOT NULL CHECK (total_price >= 0),
        booked_at TEXT NOT NULL,
        status TEXT NOT NULL CHECK (status IN ('confirmed', 'cancelled')),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_events_date_time ON events(date_time);
      CREATE INDEX IF NOT EXISTS idx_events_category ON events(category);
      CREATE INDEX IF NOT EXISTS idx_bookings_user_id ON bookings(user_id);
      CREATE INDEX IF NOT EXISTS idx_bookings_event_id ON bookings(event_id);
    `);

    // Safe schema migration for existing SQLite files created before description column
    const cols = this.raw.prepare('PRAGMA table_info(events)').all() as Array<{ name: string }>;
    if (!cols.some((c) => c.name === 'description')) {
      this.raw.exec("ALTER TABLE events ADD COLUMN description TEXT NOT NULL DEFAULT '';");
    }
  }

  /**
   * Executes a synchronous unit of work inside an IMMEDIATE SQLite transaction
   * so concurrent seat reservations or cancellations never race.
   */
  public transaction<T>(work: () => T): T {
    this.raw.exec('BEGIN IMMEDIATE;');
    try {
      const result = work();
      this.raw.exec('COMMIT;');
      return result;
    } catch (error) {
      this.raw.exec('ROLLBACK;');
      throw error;
    }
  }

  public close(): void {
    this.raw.close();
  }
}

export function createDatabase(dbPath: string): AppDatabase {
  return new AppDatabase(dbPath);
}
