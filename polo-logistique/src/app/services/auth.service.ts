import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap, map } from 'rxjs/operators';
import { Observable } from 'rxjs';

const TOKEN_KEY = 'polo_token';

export interface Invitation {
  id: number;
  email: string;
  isAdmin: boolean;
  expiresAt: string;
  createdBy: string;
  createdAt: string;
}

export interface User {
  id: number;
  username: string;
  isAdmin: boolean;
  createdAt: string;
}

interface TokenPayload {
  sub: string;
  id: number;
  isAdmin: boolean;
  exp: number;
}

function decodeToken(token: string): TokenPayload | null {
  try {
    return JSON.parse(atob(token.split('.')[1]));
  } catch {
    return null;
  }
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);

  private _token = signal<string | null>(localStorage.getItem(TOKEN_KEY));

  isLoggedIn    = computed(() => !!this._token());
  isAdmin       = computed(() => decodeToken(this._token() ?? '')?.isAdmin ?? false);
  currentUserId = computed(() => decodeToken(this._token() ?? '')?.id ?? null);

  login(username: string, password: string): Observable<void> {
    return this.http
      .post<{ access_token: string }>('/api/auth/login', { username, password })
      .pipe(
        tap(res => this.setToken(res.access_token)),
        map(() => void 0),
      );
  }

  private setToken(token: string): void {
    localStorage.setItem(TOKEN_KEY, token);
    this._token.set(token);
  }

  // --- Invitations ---

  /** Admin: create a single-use link (valid 7 days). Returns the full URL to share. */
  createInvitation(email: string, isAdmin: boolean): Observable<{ link: string; email: string; expiresAt: string }> {
    return this.http
      .post<{ token: string; email: string; expiresAt: string }>('/api/auth/invitations', { email, isAdmin })
      .pipe(map(r => ({
        link: `${location.origin}${location.pathname}#/invitation/${r.token}`,
        email: r.email,
        expiresAt: r.expiresAt,
      })));
  }

  getInvitations(): Observable<Invitation[]> {
    return this.http.get<Invitation[]>('/api/auth/invitations');
  }

  revokeInvitation(id: number): Observable<void> {
    return this.http.delete<void>(`/api/auth/invitations/${id}`);
  }

  /** Public: check a link. */
  getInvitationInfo(token: string): Observable<{ email: string; expiresAt: string }> {
    return this.http.get<{ email: string; expiresAt: string }>(`/api/auth/invitations/token/${encodeURIComponent(token)}`);
  }

  /** Public: create the account and log in. */
  acceptInvitation(token: string, password: string): Observable<void> {
    return this.http
      .post<{ access_token: string }>(`/api/auth/invitations/token/${encodeURIComponent(token)}/accept`, { password })
      .pipe(tap(res => this.setToken(res.access_token)), map(() => void 0));
  }

  /** Clear credentials and stay on the current page (still viewable read-only). */
  logout(): void {
    this.clearToken();
  }

  /** Used by the interceptor when a 401 is received. */
  clearToken(): void {
    localStorage.removeItem(TOKEN_KEY);
    this._token.set(null);
  }

  getToken(): string | null {
    return this._token();
  }

  // --- Admin operations ---

  register(username: string, password: string, isAdmin = false): Observable<User> {
    return this.http.post<User>('/api/auth/register', { username, password, isAdmin });
  }

  getUsers(): Observable<User[]> {
    return this.http.get<User[]>('/api/auth/users');
  }

  deleteUser(id: number): Observable<void> {
    return this.http.delete<void>(`/api/auth/users/${id}`);
  }

  /** Admin: set any user's password without requiring the current one. */
  changePassword(id: number, newPassword: string): Observable<void> {
    return this.http.patch<void>(`/api/auth/users/${id}/password`, { newPassword });
  }

  // --- Self-service ---

  /** Any logged-in user: change their own password (must supply current password). */
  changeOwnPassword(currentPassword: string, newPassword: string): Observable<void> {
    return this.http.patch<void>('/api/auth/me/password', { currentPassword, newPassword });
  }
}
