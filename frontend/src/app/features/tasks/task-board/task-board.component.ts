import { ChangeDetectionStrategy, Component, OnInit, computed, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TuiButton, TuiInput } from '@taiga-ui/core';
import { TasksStore } from '../../../core/stores/tasks.store';
import { BoardColumnId, TaskDto, TaskPriority, TaskStatus } from '../../../core/api/flowtrack-api.types';
import { boardColumnLabels, priorityLabels } from '../../../shared/utils/labels';
import { DateLabelPipe } from '../../../shared/pipes/date-label.pipe';
import { StatusTagComponent, TagTone } from '../../../shared/components/status-tag.component';

interface TaskCreateForm {
  title: FormControl<string>;
  priority: FormControl<TaskPriority>;
}

@Component({
  selector: 'ft-task-board',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, TuiButton, TuiInput, DateLabelPipe, StatusTagComponent],
  template: `
    <section class="page">
      <header class="page-header">
        <div>
          <p class="eyebrow">Execution flow</p>
          <h1>Task Board</h1>
        </div>
      </header>

      <section class="toolbar">
        <tui-textfield>
          <input
            tuiInput
            type="search"
            placeholder="Search cards"
            [value]="tasks.filters().query"
            (input)="tasks.patchFilters({ query: searchValue($event) })"
            data-testid="task-search"
          />
        </tui-textfield>

        <select class="control" [value]="tasks.filters().priority" (change)="tasks.patchFilters({ priority: priorityValue($event) })">
          <option value="">All priorities</option>
          <option value="CRITICAL">Critical</option>
          <option value="HIGH">High</option>
          <option value="MEDIUM">Medium</option>
          <option value="LOW">Low</option>
        </select>

        <select class="control" [value]="tasks.filters().sort" (change)="tasks.patchFilters({ sort: sortValue($event) })">
          <option value="deadline">Deadline</option>
          <option value="priority">Priority</option>
          <option value="updated">Recently updated</option>
        </select>

        <form class="quick-create" [formGroup]="createForm" (ngSubmit)="createTask()" data-testid="create-task-form">
          <input class="native-input" type="text" placeholder="Task title" formControlName="title" data-testid="task-title-input" />
          <select class="control" formControlName="priority">
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="CRITICAL">Critical</option>
            <option value="LOW">Low</option>
          </select>
          <button tuiButton type="submit" size="s" [disabled]="createForm.invalid" data-testid="create-task-submit">Create</button>
        </form>
      </section>

      <section class="kanban" data-testid="task-board">
        @for (column of tasks.boardColumns(); track column.id) {
          <article class="kanban-column">
            <header class="kanban-column__header">
              <span>{{ boardColumnLabels[column.id] }}</span>
              <strong>{{ column.tasks.length }}</strong>
            </header>

            <div class="kanban-column__body">
              @for (task of column.tasks; track task.id) {
                <a class="task-card" [routerLink]="['/tasks', task.id]" [attr.data-testid]="'task-card-' + task.id">
                  <div class="task-card__top">
                    <strong>{{ task.title }}</strong>
                    <ft-status-tag [label]="priorityLabels[task.priority]" [tone]="priorityTone(task.priority)" />
                  </div>
                  <p>{{ task.description }}</p>
                  <div class="task-card__meta">
                    <span>{{ task.assigneeName ?? 'Backlog' }}</span>
                    <span>{{ task.deadline | dateLabel }}</span>
                  </div>
                  <div class="task-card__actions">
                    <button tuiButton type="button" size="xs" appearance="flat" (click)="move(task, column.id, $event)">Move</button>
                    <button tuiButton type="button" size="xs" appearance="flat" (click)="remove(task, $event)" data-testid="delete-task">Delete</button>
                  </div>
                </a>
              } @empty {
                <div class="empty-column">No cards</div>
              }
            </div>
          </article>
        }
      </section>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskBoardComponent implements OnInit {
  readonly tasks = inject(TasksStore);
  readonly boardColumnLabels = boardColumnLabels;
  readonly priorityLabels = priorityLabels;
  readonly firstPlanId = computed(() => this.tasks.tasks()[0]?.planId ?? '11111111-1111-4111-8111-111111111111');
  readonly firstStageId = computed(() => this.tasks.tasks()[0]?.stageId ?? '22222222-2222-4222-8222-222222222222');
  readonly createForm = new FormGroup<TaskCreateForm>({
    title: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(2)] }),
    priority: new FormControl('MEDIUM', { nonNullable: true }),
  });

  ngOnInit(): void {
    void this.tasks.load();
  }

  async createTask(): Promise<void> {
    if (this.createForm.invalid) {
      return;
    }

    await this.tasks.create(this.firstPlanId(), this.firstStageId(), {
      title: this.createForm.controls.title.value,
      priority: this.createForm.controls.priority.value,
      status: 'TODO',
      estimatedHours: 6,
      spentHours: 0,
      deadline: '2026-05-12',
      description: 'Created from task board.',
    });
    this.createForm.reset({ title: '', priority: 'MEDIUM' });
  }

  async move(task: TaskDto, columnId: BoardColumnId, event: Event): Promise<void> {
    event.preventDefault();
    event.stopPropagation();
    const nextStatus = this.nextStatus(columnId);
    await this.tasks.update(task.id, { status: nextStatus });
  }

  async remove(task: TaskDto, event: Event): Promise<void> {
    event.preventDefault();
    event.stopPropagation();
    await this.tasks.delete(task.id);
  }

  priorityTone(priority: TaskPriority): TagTone {
    const tones: Record<TaskPriority, TagTone> = {
      LOW: 'neutral',
      MEDIUM: 'blue',
      HIGH: 'amber',
      CRITICAL: 'red',
    };

    return tones[priority];
  }

  searchValue(event: Event): string {
    return event.target instanceof HTMLInputElement ? event.target.value : '';
  }

  priorityValue(event: Event): '' | TaskPriority {
    return event.target instanceof HTMLSelectElement ? (event.target.value as '' | TaskPriority) : '';
  }

  sortValue(event: Event): 'deadline' | 'priority' | 'updated' {
    return event.target instanceof HTMLSelectElement ? (event.target.value as 'deadline' | 'priority' | 'updated') : 'deadline';
  }

  private nextStatus(columnId: BoardColumnId): TaskStatus {
    const statuses: Record<BoardColumnId, TaskStatus> = {
      BACKLOG: 'TODO',
      TODO: 'IN_PROGRESS',
      IN_PROGRESS: 'BLOCKED',
      REVIEW: 'DONE',
      DONE: 'TODO',
    };

    return statuses[columnId];
  }
}
