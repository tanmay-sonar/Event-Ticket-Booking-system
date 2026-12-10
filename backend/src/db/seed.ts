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
 * Seeds default demo accounts and sample events (priced in INR / Rs.) when empty.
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
        name: 'Indie Horizon & Symphony Live',
        description:
          'An open-air twilight concert blending contemporary indie headliners with a 28-piece live string ensemble under the Mumbai skyline.',
        venue: 'Jio World Garden, Mumbai',
        category: 'concert',
        dateTime: daysFromNowIso(4, 14),
        ticketPrice: 2499,
        seatsAvailable: 145,
      },
      {
        eventCode: 'THT-2026-04',
        name: 'The Glass Orchestra — Opening Night',
        description:
          'An intimate contemporary stage production featuring live chamber percussion, shadow choreography, and minimalist stagecraft.',
        venue: 'Prithvi Theatre, Juhu, Mumbai',
        category: 'theatre',
        dateTime: daysFromNowIso(7, 13),
        ticketPrice: 850,
        seatsAvailable: 0,
      },
      {
        eventCode: 'CONF-2026-02',
        name: 'India Systems & AI Engineering Summit',
        description:
          'Two full days of architecture deep-dives, distributed database talks, and hands-on workshops with principal engineers.',
        venue: 'BIEC Convention Hall, Bengaluru',
        category: 'conference',
        dateTime: daysFromNowIso(11, 4),
        ticketPrice: 4999,
        seatsAvailable: 320,
      },
      {
        eventCode: 'THT-2026-07',
        name: 'Hamlet: A Modern Noir Adaptation',
        description:
          'Set in a rain-soaked newsroom, this bold 110-minute adaptation reimagines Shakespeare as a razor-sharp political thriller.',
        venue: 'Ranga Shankara, JP Nagar, Bengaluru',
        category: 'theatre',
        dateTime: daysFromNowIso(14, 13),
        ticketPrice: 650,
        seatsAvailable: 14,
      },
      {
        eventCode: 'SPT-2026-03',
        name: 'Premier T20 Champions Cup Final',
        description:
          'Championship floodlit clash with reserved pavilion seating, fan zones, and live stadium entertainment.',
        venue: 'Narendra Modi Stadium, Ahmedabad',
        category: 'sports',
        dateTime: daysFromNowIso(18, 14),
        ticketPrice: 1750,
        seatsAvailable: 42,
      },
      {
        eventCode: 'CON-2026-05',
        name: 'Midnight Sufi & Acoustic Sessions',
        description:
          'Unplugged late-evening showcase celebrating classical fusion, acoustic guitars, and soulful qawwali traditions.',
        venue: 'Siri Fort Auditorium, New Delhi',
        category: 'concert',
        dateTime: daysFromNowIso(24, 15),
        ticketPrice: 1299,
        seatsAvailable: 75,
      },
      {
        eventCode: 'CONF-2026-06',
        name: 'Craft & Product Design Conclave',
        description:
          'Design systems, typography, accessibility clinics, and portfolio reviews led by product designers from across Asia.',
        venue: 'HICC Novotel, HITEC City, Hyderabad',
        category: 'conference',
        dateTime: daysFromNowIso(32, 5),
        ticketPrice: 3499,
        seatsAvailable: 190,
      },
    ];

    const insertEvent = db.raw.prepare(
      `INSERT INTO events (
        id, event_code, name, description, venue, category, date_time, ticket_price, seats_available, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );

    for (const ev of sampleEvents) {
      insertEvent.run(
        uuidv4(),
        ev.eventCode,
        ev.name,
        ev.description,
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
