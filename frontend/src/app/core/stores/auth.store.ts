import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { FLOWTRACK_API } from '../api/api.tokens';
import { SignInRequest, UserDto } from '../api/flowtrack-api.types';
import { TokenStorageService } from '../auth/token-storage.service';

@Injectable({ providedIn: 'root' })
export class AuthStore {
  private readonly api = inject(FLOWTRACK_API);
  private readonly tokenStorage = inject(TokenStorageService);
  private readonly router = inject(Router);

  readonly user = signal<UserDto | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly isAuthenticated = computed(() => Boolean(this.tokenStorage.token()));
  readonly displayName = computed(() => this.user()?.name ?? 'Guest');

  async login(request: SignInRequest): Promise<void> {
    this.loading.set(true);
    this.error.set(null);

    try {
      const response = await firstValueFrom(this.api.signIn(request));
      this.user.set(response.user);
      this.tokenStorage.set(response.accessToken);
      await this.router.navigateByUrl('/dashboard');
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Login failed');
    } finally {
      this.loading.set(false);
    }
  }

  async hydrate(): Promise<void> {
    if (!this.tokenStorage.token() || this.user()) {
      return;
    }

    this.user.set(await firstValueFrom(this.api.getMe()));
  }

  async logout(): Promise<void> {
    this.user.set(null);
    this.tokenStorage.clear();
    await this.router.navigateByUrl('/login');
  }
}
