import { ChangeDetectionStrategy, Component, OnInit, input, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TuiButton, TuiInput } from '@taiga-ui/core';
import { TasksStore } from '../../../core/stores/tasks.store';
import { TaskPriority, TaskStatus } from '../../../core/api/flowtrack-api.types';
import { ProgressBarComponent } from '../../../shared/components/progress-bar.component';

interface TaskDetailsForm {
  title: FormControl<string>;
  description: FormControl<string>;
  status: FormControl<TaskStatus>;
  priority: FormControl<TaskPriority>;
  estimatedHours: FormControl<number>;
  spentHours: FormControl<number>;
  deadline: FormControl<string>;
}

@Component({
  selector: 'ft-task-details',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, TuiButton, TuiInput, ProgressBarComponent],
  template: `
    <section class="page details-page">
      <header class="page-header">
        <div>
          <p class="eyebrow">Task details</p>
          <h1>{{ tasks.selectedTask()?.title ?? 'Task' }}</h1>
        </div>
        <a tuiButton appearance="flat" routerLink="/tasks">Back to board</a>
      </header>

      <div class="details-grid">
        <form class="panel task-form" [formGroup]="form" (ngSubmit)="save()" data-testid="task-details-form">
          <label>
            <span>Title</span>
            <tui-textfield><input tuiInput formControlName="title" /></tui-textfield>
          </label>

          <label>
            <span>Description</span>
            <textarea class="native-textarea" formControlName="description"></textarea>
          </label>

          <div class="form-grid">
            <label>
              <span>Status</span>
              <select class="control" formControlName="status">
                <option value="TODO">To Do</option>
                <option value="IN_PROGRESS">In progress</option>
                <option value="BLOCKED">Review</option>
                <option value="DONE">Done</option>
              </select>
            </label>

            <label>
              <span>Priority</span>
              <select class="control" formControlName="priority">
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="CRITICAL">Critical</option>
              </select>
            </label>
          </div>

          <div class="form-grid">
            <label>
              <span>Estimated hours</span>
              <input class="native-input" type="number" min="0" formControlName="estimatedHours" />
            </label>
            <label>
              <span>Spent hours</span>
              <input class="native-input" type="number" min="0" formControlName="spentHours" />
            </label>
          </div>

          <label>
            <span>Deadline</span>
            <input class="native-input" type="date" formControlName="deadline" />
          </label>

          <button tuiButton type="submit" [disabled]="form.invalid">Save task</button>
        </form>

        <aside class="side-stack">
          <article class="panel">
            <div class="panel__header"><h2>Time tracking</h2></div>
            <strong class="time-value">{{ form.controls.spentHours.value }} / {{ form.controls.estimatedHours.value }}h</strong>
            <ft-progress-bar [value]="timeProgress()" />
          </article>

          <article class="panel">
            <div class="panel__header"><h2>Comments</h2></div>
            <div class="comment-list">
              @for (comment of tasks.comments(); track comment.id) {
                <div class="comment">
                  <strong>{{ comment.authorName }}</strong>
                  <p>{{ comment.text }}</p>
                </div>
              } @empty {
                <p class="muted">No comments yet</p>
              }
            </div>
            <form class="comment-form" (ngSubmit)="addComment()">
              <input class="native-input" [formControl]="comment" placeholder="Add comment" />
              <button tuiButton type="submit" size="s" [disabled]="comment.invalid">Send</button>
            </form>
          </article>

          <article class="panel">
            <div class="panel__header"><h2>Attachments</h2></div>
            @for (attachment of tasks.selectedTask()?.attachments ?? []; track attachment) {
              <div class="attachment">{{ attachment }}</div>
            } @empty {
              <p class="muted">Mock attachments area</p>
            }
          </article>
        </aside>
      </div>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskDetailsComponent implements OnInit {
  readonly id = input.required<string>();
  readonly tasks = inject(TasksStore);
  readonly comment = new FormControl('', { nonNullable: true, validators: [Validators.required] });
  readonly form = new FormGroup<TaskDetailsForm>({
    title: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    description: new FormControl('', { nonNullable: true }),
    status: new FormControl('TODO', { nonNullable: true }),
    priority: new FormControl('MEDIUM', { nonNullable: true }),
    estimatedHours: new FormControl(0, { nonNullable: true, validators: [Validators.min(0)] }),
    spentHours: new FormControl(0, { nonNullable: true, validators: [Validators.min(0)] }),
    deadline: new FormControl('', { nonNullable: true }),
  });

  async ngOnInit(): Promise<void> {
    if (!this.tasks.tasks().length) {
      await this.tasks.load();
    }

    this.tasks.selectTask(this.id());
    const task = this.tasks.selectedTask();

    if (task) {
      this.form.patchValue({
        title: task.title,
        description: task.description ?? '',
        status: task.status,
        priority: task.priority,
        estimatedHours: task.estimatedHours,
        spentHours: task.spentHours,
        deadline: task.deadline ?? '',
      });
      await this.tasks.loadComments(task.id);
    }
  }

  async save(): Promise<void> {
    const task = this.tasks.selectedTask();

    if (!task || this.form.invalid) {
      return;
    }

    await this.tasks.update(task.id, this.form.getRawValue());
  }

  async addComment(): Promise<void> {
    const task = this.tasks.selectedTask();

    if (!task || this.comment.invalid) {
      return;
    }

    await this.tasks.addComment(task.id, this.comment.value);
    this.comment.reset('');
  }

  timeProgress(): number {
    const estimated = this.form.controls.estimatedHours.value;
    const spent = this.form.controls.spentHours.value;
    return estimated ? Math.min(100, Math.round((spent / estimated) * 100)) : 0;
  }
}
