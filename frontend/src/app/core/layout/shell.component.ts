import { ChangeDetectionStrategy, Component, OnInit, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TuiButton, TuiInput } from '@taiga-ui/core';
import { AuthStore } from '../stores/auth.store';
import { NotificationsStore } from '../stores/notifications.store';

interface NavItem {
  label: string;
  path: string;
  icon: string;
}

@Component({
  selector: 'ft-shell',
  standalone: true,
  imports: [FormsModule, RouterLink, RouterLinkActive, RouterOutlet, TuiButton, TuiInput],
  template: `
    <div class="app-shell">
      <aside class="sidebar">
        <a class="brand" routerLink="/dashboard" aria-label="FlowTrack dashboard">
          <span class="brand__mark">FT</span>
          <span>
            <strong>FlowTrack</strong>
            <small>Production ops</small>
          </span>
        </a>

        <nav class="nav" aria-label="Primary">
          @for (item of navItems; track item.path) {
            <a class="nav__item" [routerLink]="item.path" routerLinkActive="nav__item--active">
              <span class="nav__icon">{{ item.icon }}</span>
              {{ item.label }}
            </a>
          }
        </nav>
      </aside>

      <main class="workspace">
        <header class="topbar">
          <tui-textfield class="topbar__search">
            <input tuiInput type="search" placeholder="Search tasks, plans, people" [(ngModel)]="search" />
          </tui-textfield>

          <div class="topbar__actions">
            <button tuiButton type="button" appearance="flat" size="s" (click)="notifications.markAllRead()">
              Notifications {{ unreadLabel() }}
            </button>
            <div class="user-pill">
              <span class="user-pill__avatar">{{ initials() }}</span>
              <span>{{ auth.displayName() }}</span>
            </div>
          </div>
        </header>

        <section class="content">
          <router-outlet />
        </section>
      </main>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShellComponent implements OnInit {
  readonly auth = inject(AuthStore);
  readonly notifications = inject(NotificationsStore);
  readonly navItems: NavItem[] = [
    { label: 'Dashboard', path: '/dashboard', icon: 'D' },
    { label: 'Task Board', path: '/tasks', icon: 'B' },
    { label: 'Team Workload', path: '/workload', icon: 'W' },
    { label: 'Production Plan', path: '/production-plan', icon: 'P' },
    { label: 'Settings', path: '/settings', icon: 'S' },
  ];
  readonly unreadLabel = computed(() => {
    const count = this.notifications.unreadCount();
    return count ? `(${count})` : '';
  });
  readonly initials = computed(() =>
    this.auth
      .displayName()
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase(),
  );
  search = '';

  ngOnInit(): void {
    void this.auth.hydrate();
    void this.notifications.load();
  }
}
