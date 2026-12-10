import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { getConfig } from '../config/env';
import { AppDatabase, createDatabase } from './database';

function daysFromNowIso(days: number, hour = 19): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  d.setUTCHours(hour, 0, 0, 0);
  return d.toISOString();
}

/**
 * Seeds default demo accounts and sample events when the database is empty.
 * Idempotent: safe to call on every server boot.
 */
export async function seedDatabase(db: AppDatabase): Promise<void> {
  const userCountRow = db.raw.prepare('SELECT COUNT(*) AS count FROM users').get() as { count: number };
  if (userCountRow.count === 0) {
    const now = new Date().toISOString();
    const adminHash = await bcrypt.hash('Admin@123', 10);
    const userHash = await bcrypt.hash('User@123', 10);

    const insertUser = db.raw.prepare(
      'INSERT INTO users (id, name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)'
    );
    insertUser.run(uuidv4(), 'Maya Lin (Admin)', 'admin@eventpulse.com', adminHash, 'admin', now);
    insertUser.run(uuidv4(), 'Alex Rivera', 'alex@eventpulse.com', userHash, 'user', now);
  }

  const eventCountRow = db.raw.prepare('SELECT COUNT(*) AS count FROM events').get() as { count: number };
  if (eventCountRow.count === 0) {
    const now = new Date().toISOString();
    const sampleEvents = [
      {
        eventCode: 'CON-2026-01',
        name: 'Neon Horizons Live Tour',
        venue: 'Madison Square Arena',
        category: 'concert',
        dateTime: daysFromNowIso(5, 20),
        ticketPrice: 89.5,
        seatsAvailable: 145,
      },
      {
        eventCode: 'CONF-2026-02',
        name: 'Global AI & Systems Summit',
        venue: 'Moscone Convention Center',
        category: 'conference',
        dateTime: daysFromNowIso(12, 9),
        ticketPrice: 249.0,
        seatsAvailable: 320,
      },
      {
        eventCode: 'SPT-2026-03',
        name: 'Premier Champions Cup Final',
        venue: 'MetLife National Stadium',
        category: 'sports',
        dateTime: daysFromNowIso(18, 17),
        ticketPrice: 135.0,
        seatsAvailable: 42,
      },
      {
        eventCode: 'THT-2026-04',
        name: 'The Glass Orchestra — Opening Night',
        venue: 'Royal Lyric Theatre',
        category: 'theatre',
        dateTime: daysFromNowIso(8, 19),
        ticketPrice: 110.0,
        seatsAvailable: 0,
      },
      {
        eventCode: 'CON-2026-05',
        name: 'Midnight Acoustic Sessions',
        venue: 'Blue Note Jazz Hall',
        category: 'concert',
        dateTime: daysFromNowIso(25, 21),
        ticketPrice: 54.0,
        seatsAvailable: 75,
      },
      {
        eventCode: 'CONF-2026-06',
        name: 'Frontend Craft & Design Con',
        venue: 'Pier 27 Pavilion',
        category: 'conference',
        dateTime: daysFromNowIso(34, 10),
        ticketPrice: 175.0,
        seatsAvailable: 190,
      },
      {
        eventCode: 'THT-2026-07',
        name: 'Hamlet: Modern Noir',
        venue: 'Grand Civic Playhouse',
        category: 'theatre',
        dateTime: daysFromNowIso(15, 19),
        ticketPrice: 68.0,
        seatsAvailable: 88,
      },
    ];

    const insertEvent = db.raw.prepare(
      `INSERT INTO events (
        id, event_code, name, venue, category, date_time, ticket_price, seats_available, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );

    for (const ev of sampleEvents) {
      insertEvent.run(
        uuidv4(),
        ev.eventCode,
        ev.name,
        ev.venue,
        ev.category,
        ev.dateTime,
        ev.ticketPrice,
        ev.seatsAvailable,
        now,
        now
      );
    }
  }
}

if (require.main === module) {
  const config = getConfig();
  const db = createDatabase(config.databasePath);
  seedDatabase(db)
    .then(() => {
      console.log(`Database seeded successfully at ${config.databasePath}`);
      db.close();
    })
    .catch((err) => {
      console.error('Seeding failed:', err);
      db.close();
      process.exit(1);
    });
}

