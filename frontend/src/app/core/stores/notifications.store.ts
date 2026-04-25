import { computed, inject, Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { FLOWTRACK_API } from '../api/api.tokens';
import { NotificationDto } from '../api/flowtrack-api.types';

@Injectable({ providedIn: 'root' })
export class NotificationsStore {
  private readonly api = inject(FLOWTRACK_API);

  readonly notifications = signal<NotificationDto[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly unreadCount = computed(() => this.notifications().filter((notification) => !notification.read).length);

  async load(): Promise<void> {
    this.loading.set(true);

    try {
      this.notifications.set(await firstValueFrom(this.api.getNotifications()));
      this.error.set(null);
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Failed to load notifications');
    } finally {
      this.loading.set(false);
    }
  }

  async markAllRead(): Promise<void> {
    await firstValueFrom(this.api.markAllNotificationsRead());
    this.notifications.update((notifications) => notifications.map((notification) => ({ ...notification, read: true })));
  }
}
