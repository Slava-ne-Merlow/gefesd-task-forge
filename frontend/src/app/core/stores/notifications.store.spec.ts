import { TestBed } from '@angular/core/testing';
import { FLOWTRACK_API } from '../api/api.tokens';
import { MockFlowtrackApiService } from '../api/mock-flowtrack-api.service';
import { NotificationsStore } from './notifications.store';

describe('NotificationsStore', () => {
  it('loads unread notifications and marks all as read', async () => {
    TestBed.configureTestingModule({
      providers: [{ provide: FLOWTRACK_API, useClass: MockFlowtrackApiService }],
    });
    const store = TestBed.inject(NotificationsStore);

    await store.load();
    expect(store.unreadCount()).toBeGreaterThan(0);

    await store.markAllRead();
    expect(store.unreadCount()).toBe(0);
  });
});
