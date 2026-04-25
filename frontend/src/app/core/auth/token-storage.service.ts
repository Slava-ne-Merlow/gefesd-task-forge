import { Injectable, signal } from '@angular/core';

const TOKEN_KEY = 'flowtrack.accessToken';

@Injectable({ providedIn: 'root' })
export class TokenStorageService {
  readonly token = signal<string | null>(this.read());

  set(token: string): void {
    this.token.set(token);
    window.localStorage.setItem(TOKEN_KEY, token);
  }

  clear(): void {
    this.token.set(null);
    window.localStorage.removeItem(TOKEN_KEY);
  }

  private read(): string | null {
    return typeof window === 'undefined' ? null : window.localStorage.getItem(TOKEN_KEY);
  }
}
