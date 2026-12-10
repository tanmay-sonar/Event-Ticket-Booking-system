import { AppDatabase } from '../db/database';
import { User, UserRole } from '../domain/types';
import { IUserRepository } from './interfaces';

interface UserRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  created_at: string;
}

export class SqliteUserRepository implements IUserRepository {
  constructor(private readonly db: AppDatabase) {}

  private mapRow(row: UserRow): User {
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      passwordHash: row.password_hash,
      role: row.role,
      createdAt: row.created_at,
    };
  }

  public findByEmail(email: string): User | null {
    const row = this.db.raw
      .prepare('SELECT id, name, email, password_hash, role, created_at FROM users WHERE email = ?')
      .get(email.toLowerCase()) as UserRow | undefined;
    return row ? this.mapRow(row) : null;
  }

  public findById(id: string): User | null {
    const row = this.db.raw
      .prepare('SELECT id, name, email, password_hash, role, created_at FROM users WHERE id = ?')
      .get(id) as UserRow | undefined;
    return row ? this.mapRow(row) : null;
  }

  public create(user: User): User {
    this.db.raw
      .prepare(
        `INSERT INTO users (id, name, email, password_hash, role, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(
        user.id,
        user.name,
        user.email.toLowerCase(),
        user.passwordHash,
        user.role,
        user.createdAt
      );
    return user;
  }
}

