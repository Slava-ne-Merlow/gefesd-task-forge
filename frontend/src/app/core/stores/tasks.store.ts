import { computed, inject, Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { FLOWTRACK_API } from '../api/api.tokens';
import {
  BoardColumnId,
  CommentDto,
  CreateTaskRequest,
  TaskDto,
  TaskPriority,
  TaskStatus,
  UpdateTaskRequest,
  UserDto,
} from '../api/flowtrack-api.types';

export interface TaskBoardColumn {
  id: BoardColumnId;
  tasks: TaskDto[];
}

export interface TaskBoardFilters {
  query: string;
  assigneeId: string;
  priority: '' | TaskPriority;
  sort: 'deadline' | 'priority' | 'updated';
}

const priorityRank: Record<TaskPriority, number> = {
  CRITICAL: 4,
  HIGH: 3,
  MEDIUM: 2,
  LOW: 1,
};

@Injectable({ providedIn: 'root' })
export class TasksStore {
  private readonly api = inject(FLOWTRACK_API);

  readonly tasks = signal<TaskDto[]>([]);
  readonly users = signal<UserDto[]>([]);
  readonly comments = signal<CommentDto[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly filters = signal<TaskBoardFilters>({ query: '', assigneeId: '', priority: '', sort: 'deadline' });
  readonly selectedTaskId = signal<string | null>(null);

  readonly selectedTask = computed(() => this.tasks().find((task) => task.id === this.selectedTaskId()) ?? null);
  readonly filteredTasks = computed(() => {
    const filters = this.filters();
    const query = filters.query.trim().toLowerCase();
    const tasks = this.tasks().filter((task) => {
      return (
        (!query || task.title.toLowerCase().includes(query) || task.description?.toLowerCase().includes(query)) &&
        (!filters.assigneeId || task.assigneeId === filters.assigneeId) &&
        (!filters.priority || task.priority === filters.priority)
      );
    });

    return [...tasks].sort((a, b) => this.compareTasks(a, b, filters.sort));
  });
  readonly boardColumns = computed<TaskBoardColumn[]>(() => [
    { id: 'BACKLOG', tasks: this.filteredTasks().filter((task) => task.status === 'TODO' && !task.assigneeId) },
    { id: 'TODO', tasks: this.filteredTasks().filter((task) => task.status === 'TODO' && Boolean(task.assigneeId)) },
    { id: 'IN_PROGRESS', tasks: this.filteredTasks().filter((task) => task.status === 'IN_PROGRESS') },
    { id: 'REVIEW', tasks: this.filteredTasks().filter((task) => task.status === 'BLOCKED') },
    { id: 'DONE', tasks: this.filteredTasks().filter((task) => task.status === 'DONE') },
  ]);
  readonly stats = computed(() => {
    const tasks = this.tasks();
    const done = tasks.filter((task) => task.status === 'DONE').length;

    return {
      total: tasks.length,
      done,
      overdue: tasks.filter((task) => task.deadline && task.deadline < '2026-04-25' && task.status !== 'DONE').length,
      progress: tasks.length ? Math.round((done / tasks.length) * 100) : 0,
    };
  });

  async load(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);

    try {
      const [tasks, users] = await Promise.all([firstValueFrom(this.api.getTasks()), firstValueFrom(this.api.getUsers())]);
      this.tasks.set(tasks);
      this.users.set(users);
      this.selectedTaskId.set(this.selectedTaskId() ?? tasks[0]?.id ?? null);
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Failed to load tasks');
    } finally {
      this.loading.set(false);
    }
  }

  async create(planId: string, stageId: string, request: CreateTaskRequest): Promise<TaskDto | null> {
    this.loading.set(true);

    try {
      const task = await firstValueFrom(this.api.createTask(planId, stageId, request));
      this.tasks.update((tasks) => [task, ...tasks]);
      this.selectedTaskId.set(task.id);
      return task;
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Failed to create task');
      return null;
    } finally {
      this.loading.set(false);
    }
  }

  async update(taskId: string, request: UpdateTaskRequest): Promise<void> {
    const updated = await firstValueFrom(this.api.updateTask(taskId, request));
    this.tasks.update((tasks) => tasks.map((task) => (task.id === taskId ? updated : task)));
  }

  async delete(taskId: string): Promise<void> {
    await firstValueFrom(this.api.deleteTask(taskId));
    this.tasks.update((tasks) => tasks.filter((task) => task.id !== taskId));
    this.selectedTaskId.set(this.tasks()[0]?.id ?? null);
  }

  async loadComments(taskId: string): Promise<void> {
    this.comments.set(await firstValueFrom(this.api.getTaskComments(taskId)));
  }

  async addComment(taskId: string, text: string): Promise<void> {
    const comment = await firstValueFrom(this.api.addTaskComment(taskId, text));
    this.comments.update((comments) => [comment, ...comments]);
  }

  patchFilters(filters: Partial<TaskBoardFilters>): void {
    this.filters.update((current) => ({ ...current, ...filters }));
  }

  selectTask(taskId: string): void {
    this.selectedTaskId.set(taskId);
  }

  private compareTasks(a: TaskDto, b: TaskDto, sort: TaskBoardFilters['sort']): number {
    if (sort === 'priority') {
      return priorityRank[b.priority] - priorityRank[a.priority];
    }

    if (sort === 'updated') {
      return b.updatedAt.localeCompare(a.updatedAt);
    }

    return (a.deadline ?? '9999-12-31').localeCompare(b.deadline ?? '9999-12-31');
  }
}
