import { ChangeDetectionStrategy, Component, OnInit, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TuiButton } from '@taiga-ui/core';
import { StatCardComponent } from '../../shared/components/stat-card.component';
import { ProgressBarComponent } from '../../shared/components/progress-bar.component';
import { StatusTagComponent } from '../../shared/components/status-tag.component';
import { DateLabelPipe } from '../../shared/pipes/date-label.pipe';
import { TasksStore } from '../../core/stores/tasks.store';
import { PlansStore } from '../../core/stores/plans.store';
import { NotificationsStore } from '../../core/stores/notifications.store';
import { priorityLabels } from '../../shared/utils/labels';

@Component({
  selector: 'ft-dashboard',
  standalone: true,
  imports: [RouterLink, TuiButton, StatCardComponent, ProgressBarComponent, StatusTagComponent, DateLabelPipe],
  template: `
    <section class="page">
      <header class="page-header">
        <div>
          <p class="eyebrow">Operations overview</p>
          <h1>Dashboard</h1>
        </div>
        <a tuiButton routerLink="/tasks" size="m">New task</a>
      </header>

      <div class="stats-grid">
        <ft-stat-card label="Total tasks" [value]="tasks.stats().total" hint="Across active plans" icon="T" />
        <ft-stat-card label="Progress" [value]="tasks.stats().progress + '%'" hint="Completed task ratio" icon="P" />
        <ft-stat-card label="Overdue" [value]="tasks.stats().overdue" hint="Needs manager review" icon="!" />
        <ft-stat-card label="Plan health" [value]="plans.stageProgress() + '%'" hint="Average stage progress" icon="H" />
      </div>

      <div class="dashboard-grid">
        <article class="panel panel--wide">
          <div class="panel__header">
            <h2>Recent tasks</h2>
            <a routerLink="/tasks">Open board</a>
          </div>
          <div class="task-list">
            @for (task of recentTasks(); track task.id) {
              <a class="task-row" [routerLink]="['/tasks', task.id]">
                <span>
                  <strong>{{ task.title }}</strong>
                  <small>{{ task.assigneeName ?? 'Unassigned' }}</small>
                </span>
                <ft-status-tag [label]="priorityLabels[task.priority]" [tone]="task.priority === 'CRITICAL' ? 'red' : 'blue'" />
              </a>
            }
          </div>
        </article>

        <article class="panel">
          <div class="panel__header"><h2>Upcoming deadlines</h2></div>
          <div class="deadline-list">
            @for (task of upcomingTasks(); track task.id) {
              <div class="deadline-item">
                <span>{{ task.title }}</span>
                <strong>{{ task.deadline | dateLabel }}</strong>
              </div>
            }
          </div>
        </article>

        <article class="panel">
          <div class="panel__header"><h2>Task distribution</h2></div>
          @for (column of tasks.boardColumns(); track column.id) {
            <div class="distribution-row">
              <span>{{ column.id }}</span>
              <ft-progress-bar [value]="distribution(column.tasks.length)" />
              <strong>{{ column.tasks.length }}</strong>
            </div>
          }
        </article>

        <article class="panel panel--wide">
          <div class="panel__header"><h2>Activity</h2></div>
          <div class="activity-list">
            @for (notification of notifications.notifications(); track notification.id) {
              <div class="activity-item">
                <span class="activity-item__dot"></span>
                <div>
                  <strong>{{ notification.title }}</strong>
                  <p>{{ notification.message }}</p>
                </div>
              </div>
            }
          </div>
        </article>
      </div>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent implements OnInit {
  readonly tasks = inject(TasksStore);
  readonly plans = inject(PlansStore);
  readonly notifications = inject(NotificationsStore);
  readonly priorityLabels = priorityLabels;
  readonly recentTasks = computed(() => this.tasks.tasks().slice(0, 5));
  readonly upcomingTasks = computed(() =>
    this.tasks
      .tasks()
      .filter((task) => task.deadline && task.status !== 'DONE')
      .sort((a, b) => (a.deadline ?? '').localeCompare(b.deadline ?? ''))
      .slice(0, 5),
  );

  ngOnInit(): void {
    void Promise.all([this.tasks.load(), this.plans.load(), this.notifications.load()]);
  }

  distribution(count: number): number {
    return this.tasks.stats().total ? Math.round((count / this.tasks.stats().total) * 100) : 0;
  }
}
