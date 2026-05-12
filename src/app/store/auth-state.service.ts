import { Injectable, OnDestroy, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { AuthSession, LoginCredentials, SignupPayload } from '../models/user.model';
import { AuthService } from '../services/auth.service';
import { StorageService } from '../services/storage.service';
import { STORAGE_KEYS } from '../utils/storage-keys';

@Injectable({
  providedIn: 'root',
})
export class AuthStateService implements OnDestroy {
  private readonly authService = inject(AuthService);
  private readonly storage = inject(StorageService);
  private readonly sessionSubject = new BehaviorSubject<AuthSession | null>(this.readStoredSession());
  private logoutTimer: ReturnType<typeof setTimeout> | null = null;

  readonly session$ = this.sessionSubject.asObservable();
  readonly session = toSignal(this.session$, { initialValue: this.sessionSubject.value });
  readonly user = computed(() => this.session()?.user ?? null);
  readonly isAuthenticated = computed(() => !!this.session());
  readonly isAdmin = computed(() => this.session()?.user.role === 'admin');

  constructor() {
    this.scheduleAutoLogout(this.sessionSubject.value);
  }

  login(credentials: LoginCredentials): Observable<AuthSession> {
    return this.authService.login(credentials).pipe(tap((session) => this.setSession(session)));
  }

  signup(payload: SignupPayload): Observable<AuthSession> {
    return this.authService.signup(payload).pipe(tap((session) => this.setSession(session)));
  }

  logout(): void {
    this.clearTimer();
    this.sessionSubject.next(null);
    this.storage.remove(STORAGE_KEYS.authSession);
  }

  token(): string | null {
    return this.session()?.token ?? null;
  }

  ngOnDestroy(): void {
    this.clearTimer();
  }

  private setSession(session: AuthSession): void {
    this.sessionSubject.next(session);
    this.storage.setJson(STORAGE_KEYS.authSession, session);
    this.scheduleAutoLogout(session);
  }

  private readStoredSession(): AuthSession | null {
    const session = this.storage.getJson<AuthSession | null>(STORAGE_KEYS.authSession, null);
    if (!session) {
      return null;
    }

    if (new Date(session.expiresAt).getTime() <= Date.now()) {
      this.storage.remove(STORAGE_KEYS.authSession);
      return null;
    }

    return session;
  }

  private scheduleAutoLogout(session: AuthSession | null): void {
    this.clearTimer();
    if (!session) {
      return;
    }

    const timeout = new Date(session.expiresAt).getTime() - Date.now();
    this.logoutTimer = setTimeout(() => this.logout(), Math.max(0, timeout));
  }

  private clearTimer(): void {
    if (this.logoutTimer) {
      clearTimeout(this.logoutTimer);
      this.logoutTimer = null;
    }
  }
}
