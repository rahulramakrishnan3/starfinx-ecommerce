import { Injectable, inject } from '@angular/core';
import { Observable, map, of, throwError, delay } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthResponse, AuthSession, LoginCredentials, SignupPayload, User } from '../models/user.model';
import { STORAGE_KEYS } from '../utils/storage-keys';
import { ApiService } from './api.service';
import { StorageService } from './storage.service';

interface StoredUser extends User {
  passwordHash: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly api = inject(ApiService);
  private readonly storage = inject(StorageService);

  login(credentials: LoginCredentials): Observable<AuthSession> {
    if (!environment.useMockApi) {
      return this.api.post<AuthResponse>('/auth/login', credentials).pipe(map((response) => response));
    }

    const users = this.getStoredUsers();
    const email = this.normalizeEmail(credentials.email);
    const user = users.find((item) => item.email === email && item.passwordHash === this.hashPassword(credentials.password));

    if (!user) {
      return throwError(() => new Error('Invalid email or password.'));
    }

    return of(this.createSession(user)).pipe(delay(250));
  }

  signup(payload: SignupPayload): Observable<AuthSession> {
    if (!environment.useMockApi) {
      return this.api.post<AuthResponse>('/auth/signup', payload).pipe(map((response) => response));
    }

    const users = this.getStoredUsers();
    const email = this.normalizeEmail(payload.email);

    if (users.some((user) => user.email === email)) {
      return throwError(() => new Error('An account already exists for this email.'));
    }

    const storedUser: StoredUser = {
      id: this.createId('user'),
      name: payload.name.trim(),
      email,
      role: 'customer',
      createdAt: new Date().toISOString(),
      passwordHash: this.hashPassword(payload.password),
    };

    this.storage.setJson(STORAGE_KEYS.authUsers, [...users, storedUser]);
    return of(this.createSession(storedUser)).pipe(delay(250));
  }

  private getStoredUsers(): StoredUser[] {
    const users = this.storage.getJson<StoredUser[]>(STORAGE_KEYS.authUsers, []);
    if (users.length) {
      return users;
    }

    const seededUsers: StoredUser[] = [
      {
        id: 'admin-1',
        name: 'Store Admin',
        email: 'admin@starlfinx.com',
        role: 'admin',
        createdAt: '2026-05-01T10:00:00.000Z',
        passwordHash: this.hashPassword('Admin@1234'),
      },
      {
        id: 'customer-1',
        name: 'Aarav Shah',
        email: 'customer@starlfinx.com',
        role: 'customer',
        createdAt: '2026-05-02T10:00:00.000Z',
        passwordHash: this.hashPassword('Customer@1234'),
      },
    ];

    this.storage.setJson(STORAGE_KEYS.authUsers, seededUsers);
    return seededUsers;
  }

  private createSession(storedUser: StoredUser): AuthSession {
    const { passwordHash: _passwordHash, ...user } = storedUser;
    const expiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();
    return {
      user,
      expiresAt,
      token: this.createJwt(user, expiresAt),
    };
  }

  private createJwt(user: User, expiresAt: string): string {
    const encode = (value: unknown): string =>
      btoa(encodeURIComponent(JSON.stringify(value))).replace(/=+$/g, '').replace(/\+/g, '-').replace(/\//g, '_');

    return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode({
      sub: user.id,
      email: user.email,
      role: user.role,
      exp: Math.floor(new Date(expiresAt).getTime() / 1000),
    })}.starlfinx-demo-signature`;
  }

  private hashPassword(password: string): string {
    return Array.from(password)
      .map((character) => character.charCodeAt(0).toString(16).padStart(2, '0'))
      .join('');
  }

  private normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }

  private createId(prefix: string): string {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  }
}
