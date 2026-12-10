import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { AppConfig } from '../config/env';
import { ConflictError, UnauthorizedError, ValidationError } from '../domain/errors';
import { AuthPayload, AuthResponse, LoginInput, PublicUser, RegisterInput, User, UserRole } from '../domain/types';
import { IUserRepository } from '../repositories/interfaces';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export class AuthService {
  constructor(
    private readonly userRepo: IUserRepository,
    private readonly config: Pick<AppConfig, 'jwtSecret' | 'jwtExpiresIn' | 'adminInviteCode'>
  ) {}

  public async register(input: RegisterInput): Promise<AuthResponse> {
    const name = typeof input.name === 'string' ? input.name.trim() : '';
    const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
    const password = typeof input.password === 'string' ? input.password : '';

    if (!name) {
      throw new ValidationError('Name is required');
    }
    if (!EMAIL_REGEX.test(email)) {
      throw new ValidationError('A valid email address is required');
    }
    if (password.length < 6) {
      throw new ValidationError('Password must be at least 6 characters long');
    }

    const existing = this.userRepo.findByEmail(email);
    if (existing) {
      throw new ConflictError(`An account with email '${email}' already exists`);
    }

    const role: UserRole =
      input.adminCode && input.adminCode === this.config.adminInviteCode ? 'admin' : 'user';

    const passwordHash = await bcrypt.hash(password, 10);
    const user: User = {
      id: uuidv4(),
      name,
      email,
      passwordHash,
      role,
      createdAt: new Date().toISOString(),
    };

    this.userRepo.create(user);
    return this.buildAuthResponse(user);
  }

  public async login(input: LoginInput): Promise<AuthResponse> {
    const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
    const password = typeof input.password === 'string' ? input.password : '';

    if (!email || !password) {
      throw new ValidationError('Email and password are required');
    }

    const user = this.userRepo.findByEmail(email);
    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const matches = await bcrypt.compare(password, user.passwordHash);
    if (!matches) {
      throw new UnauthorizedError('Invalid email or password');
    }

    return this.buildAuthResponse(user);
  }

  private buildAuthResponse(user: User): AuthResponse {
    const payload: AuthPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    };

    const signOptions: SignOptions = {
      expiresIn: this.config.jwtExpiresIn as SignOptions['expiresIn'],
    };

    const token = jwt.sign(payload, this.config.jwtSecret, signOptions);
    const publicUser: PublicUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    };

    return { token, user: publicUser };
  }
}
