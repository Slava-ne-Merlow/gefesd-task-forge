import { Injectable } from '@angular/core';
import { Observable, delay, of, throwError } from 'rxjs';
import {
  AuthResponse,
  CommentDto,
  CreatePlanRequest,
  CreateTaskRequest,
  DashboardSummaryDto,
  FlowtrackApi,
  NotificationDto,
  PlanDetailsDto,
  PlanDto,
  PlanStatus,
  Role,
  SignInRequest,
  StageDto,
  TaskDto,
  TaskFilters,
  TaskStatus,
  TeamWorkloadDto,
  UpdatePlanRequest,
  UpdateStageRequest,
  UpdateTaskRequest,
  UserDto,
} from './flowtrack-api.types';

const now = '2026-04-25T10:00:00Z';
const planId = '11111111-1111-4111-8111-111111111111';
const stageDiscovery = '22222222-2222-4222-8222-222222222221';
const stageBuild = '22222222-2222-4222-8222-222222222222';
const stageReview = '22222222-2222-4222-8222-222222222223';
const managerId = '33333333-3333-4333-8333-333333333331';
const userAnnaId = '33333333-3333-4333-8333-333333333332';
const userIvanId = '33333333-3333-4333-8333-333333333333';
const userMiraId = '33333333-3333-4333-8333-333333333334';

@Injectable()
export class MockFlowtrackApiService implements FlowtrackApi {
  private users: UserDto[] = [
    { id: managerId, email: 'manager@flowtrack.local', name: 'Vyacheslav Kushchenko', role: 'MANAGER' },
    { id: userAnnaId, email: 'anna@flowtrack.local', name: 'Anna Petrova', role: 'EXECUTOR' },
    { id: userIvanId, email: 'ivan@flowtrack.local', name: 'Ivan Smirnov', role: 'EXECUTOR' },
    { id: userMiraId, email: 'mira@flowtrack.local', name: 'Mira Volkova', role: 'EXECUTOR' },
  ];

  private plans: PlanDto[] = [
    {
      id: planId,
      title: 'Q2 Manufacturing Rollout',
      description: 'Production launch plan for FlowTrack pilot.',
      status: 'ACTIVE',
      progress: 62,
      startDate: '2026-04-01',
      deadline: '2026-05-24',
      createdById: managerId,
      createdByName: 'Vyacheslav Kushchenko',
      createdAt: now,
      updatedAt: now,
    },
  ];

  private stages: StageDto[] = [
    {
      id: stageDiscovery,
      planId,
      title: 'Planning',
      order: 1,
      status: 'COMPLETED',
      progress: 100,
      deadline: '2026-04-12',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: stageBuild,
      planId,
      title: 'Production',
      order: 2,
      status: 'ACTIVE',
      progress: 67,
      deadline: '2026-05-05',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: stageReview,
      planId,
      title: 'Quality Review',
      order: 3,
      status: 'PENDING',
      progress: 18,
      deadline: '2026-05-18',
      createdAt: now,
      updatedAt: now,
    },
  ];

  private tasks: TaskDto[] = [
    this.task('task-1001', stageDiscovery, 'Finalize production scope', 'DONE', 'HIGH', userAnnaId, 12, 12, '2026-04-10'),
    this.task('task-1002', stageBuild, 'Calibrate assembly line sensors', 'IN_PROGRESS', 'CRITICAL', userIvanId, 16, 9, '2026-04-28'),
    this.task('task-1003', stageBuild, 'Prepare operator checklist', 'TODO', 'MEDIUM', userMiraId, 8, 2, '2026-05-02'),
    this.task('task-1004', stageBuild, 'Validate packaging labels', 'BLOCKED', 'HIGH', userAnnaId, 10, 4, '2026-04-24'),
    this.task('task-1005', stageReview, 'Review batch acceptance criteria', 'TODO', 'MEDIUM', userIvanId, 14, 0, '2026-05-09'),
    this.task('task-1006', stageReview, 'Release pilot shipment report', 'DONE', 'LOW', userMiraId, 6, 7, '2026-04-22'),
  ];

  private comments: CommentDto[] = [
    {
      id: 'comment-1',
      taskId: 'task-1002',
      authorId: managerId,
      authorName: 'Vyacheslav Kushchenko',
      text: 'Keep QA in the loop before closing calibration.',
      createdAt: '2026-04-24T13:30:00Z',
    },
  ];

  private notifications: NotificationDto[] = [
    {
      id: 'notification-1',
      userId: managerId,
      title: 'Stage activated',
      message: 'Production stage is now active.',
      type: 'STAGE_ACTIVATED',
      read: false,
      createdAt: '2026-04-25T09:00:00Z',
    },
    {
      id: 'notification-2',
      userId: managerId,
      title: 'Overdue task',
      message: 'Validate packaging labels needs attention.',
      type: 'TASK_ASSIGNED',
      read: false,
      createdAt: '2026-04-24T15:00:00Z',
    },
  ];

  signIn(request: SignInRequest): Observable<AuthResponse> {
    if (!request.email || request.password.length < 8) {
      return throwError(() => new Error('Invalid credentials'));
    }

    return this.respond({
      accessToken: 'mock-flowtrack-token',
      user: this.users[0],
    });
  }

  getMe(): Observable<UserDto> {
    return this.respond(this.users[0]);
  }

  getUsers(role?: Role): Observable<UserDto[]> {
    return this.respond(role ? this.users.filter((user) => user.role === role) : this.users);
  }

  getPlans(status?: PlanStatus): Observable<PlanDto[]> {
    return this.respond(status ? this.plans.filter((plan) => plan.status === status) : this.plans);
  }

  getPlan(planIdValue: string): Observable<PlanDetailsDto> {
    const plan = this.plans.find((item) => item.id === planIdValue);

    if (!plan) {
      return throwError(() => new Error('Plan not found'));
    }

    return this.respond({ ...plan, stages: this.stages.filter((stage) => stage.planId === plan.id) });
  }

  createPlan(request: CreatePlanRequest): Observable<PlanDto> {
    const plan: PlanDto = {
      id: this.id('plan'),
      title: request.title,
      description: request.description,
      status: 'PLANNED',
      progress: 0,
      startDate: request.startDate,
      deadline: request.deadline,
      createdById: managerId,
      createdByName: 'Vyacheslav Kushchenko',
      createdAt: now,
      updatedAt: now,
    };
    this.plans = [plan, ...this.plans];
    return this.respond(plan);
  }

  updatePlan(planIdValue: string, request: UpdatePlanRequest): Observable<PlanDto> {
    const plan = this.requirePlan(planIdValue);
    const updated = { ...plan, ...request, updatedAt: now };
    this.plans = this.plans.map((item) => (item.id === planIdValue ? updated : item));
    return this.respond(updated);
  }

  getStages(planIdValue: string): Observable<StageDto[]> {
    return this.respond(this.stages.filter((stage) => stage.planId === planIdValue).sort((a, b) => a.order - b.order));
  }

  updateStage(planIdValue: string, stageId: string, request: UpdateStageRequest): Observable<StageDto> {
    const stage = this.stages.find((item) => item.planId === planIdValue && item.id === stageId);

    if (!stage) {
      return throwError(() => new Error('Stage not found'));
    }

    const updated = { ...stage, ...request, updatedAt: now };
    this.stages = this.stages.map((item) => (item.id === stageId ? updated : item));
    return this.respond(updated);
  }

  getTasks(filters: TaskFilters = {}): Observable<TaskDto[]> {
    const filtered = this.tasks.filter((task) => {
      return (
        (!filters.planId || task.planId === filters.planId) &&
        (!filters.stageId || task.stageId === filters.stageId) &&
        (!filters.assigneeId || task.assigneeId === filters.assigneeId) &&
        (!filters.status || task.status === filters.status)
      );
    });

    return this.respond(filtered);
  }

  getTask(taskId: string): Observable<TaskDto> {
    const task = this.tasks.find((item) => item.id === taskId);
    return task ? this.respond(task) : throwError(() => new Error('Task not found'));
  }

  createTask(planIdValue: string, stageId: string, request: CreateTaskRequest): Observable<TaskDto> {
    const task = this.task(
      this.id('task'),
      stageId,
      request.title,
      request.status ?? 'TODO',
      request.priority ?? 'MEDIUM',
      request.assigneeId,
      request.estimatedHours ?? 4,
      request.spentHours ?? 0,
      request.deadline,
      request.description,
      planIdValue,
      request.attachments ?? [],
    );
    this.tasks = [task, ...this.tasks];
    return this.respond(task);
  }

  updateTask(taskId: string, request: UpdateTaskRequest): Observable<TaskDto> {
    const task = this.tasks.find((item) => item.id === taskId);

    if (!task) {
      return throwError(() => new Error('Task not found'));
    }

    const assignee = request.assigneeId ? this.users.find((user) => user.id === request.assigneeId) : undefined;
    const updated: TaskDto = {
      ...task,
      ...request,
      assigneeName: assignee?.name ?? task.assigneeName,
      updatedAt: now,
    };
    this.tasks = this.tasks.map((item) => (item.id === taskId ? updated : item));
    return this.respond(updated);
  }

  deleteTask(taskId: string): Observable<void> {
    this.tasks = this.tasks.filter((task) => task.id !== taskId);
    return this.respond(undefined);
  }

  getTaskComments(taskId: string): Observable<CommentDto[]> {
    return this.respond(this.comments.filter((comment) => comment.taskId === taskId));
  }

  addTaskComment(taskId: string, text: string): Observable<CommentDto> {
    const comment: CommentDto = {
      id: this.id('comment'),
      taskId,
      authorId: managerId,
      authorName: 'Vyacheslav Kushchenko',
      text,
      createdAt: now,
    };
    this.comments = [comment, ...this.comments];
    return this.respond(comment);
  }

  getNotifications(unreadOnly = false): Observable<NotificationDto[]> {
    return this.respond(unreadOnly ? this.notifications.filter((item) => !item.read) : this.notifications);
  }

  markNotificationRead(notificationId: string): Observable<NotificationDto> {
    const notification = this.notifications.find((item) => item.id === notificationId);

    if (!notification) {
      return throwError(() => new Error('Notification not found'));
    }

    const updated = { ...notification, read: true };
    this.notifications = this.notifications.map((item) => (item.id === notificationId ? updated : item));
    return this.respond(updated);
  }

  markAllNotificationsRead(): Observable<void> {
    this.notifications = this.notifications.map((item) => ({ ...item, read: true }));
    return this.respond(undefined);
  }

  getDashboardSummary(): Observable<DashboardSummaryDto> {
    const completedTasks = this.tasks.filter((task) => task.status === 'DONE').length;
    const overdueTasks = this.tasks.filter((task) => task.deadline && task.deadline < '2026-04-25' && task.status !== 'DONE').length;

    return this.respond({
      totalPlans: this.plans.length,
      activePlans: this.plans.filter((plan) => plan.status === 'ACTIVE').length,
      completedPlans: this.plans.filter((plan) => plan.status === 'COMPLETED').length,
      overdueTasks,
      totalTasks: this.tasks.length,
      completedTasks,
      plannedHours: this.tasks.reduce((sum, task) => sum + task.estimatedHours, 0),
      spentHours: this.tasks.reduce((sum, task) => sum + task.spentHours, 0),
    });
  }

  getTeamWorkload(): Observable<TeamWorkloadDto[]> {
    return this.respond(
      this.users
        .filter((user) => user.role === 'EXECUTOR')
        .map((user) => {
          const tasks = this.tasks.filter((task) => task.assigneeId === user.id);

          return {
            userId: user.id,
            userName: user.name,
            assignedTasks: tasks.length,
            completedTasks: tasks.filter((task) => task.status === 'DONE').length,
            overdueTasks: tasks.filter((task) => task.deadline && task.deadline < '2026-04-25' && task.status !== 'DONE').length,
            plannedHours: tasks.reduce((sum, task) => sum + task.estimatedHours, 0),
            spentHours: tasks.reduce((sum, task) => sum + task.spentHours, 0),
          };
        }),
    );
  }

  private task(
    id: string,
    stageId: string,
    title: string,
    status: TaskStatus,
    priority: TaskDto['priority'],
    assigneeId: string | undefined,
    estimatedHours: number,
    spentHours: number,
    deadline?: string,
    description = 'Production task',
    taskPlanId = planId,
    attachments: string[] = [],
  ): TaskDto {
    const assignee = this.users.find((user) => user.id === assigneeId);

    return {
      id,
      planId: taskPlanId,
      stageId,
      title,
      description,
      assigneeId,
      assigneeName: assignee?.name,
      status,
      priority,
      estimatedHours,
      spentHours,
      deadline,
      attachments,
      createdAt: now,
      updatedAt: now,
    };
  }

  private requirePlan(planIdValue: string): PlanDto {
    const plan = this.plans.find((item) => item.id === planIdValue);

    if (!plan) {
      throw new Error('Plan not found');
    }

    return plan;
  }

  private respond<T>(value: T): Observable<T> {
    return of(value).pipe(delay(80));
  }

  private id(prefix: string): string {
    return `${prefix}-${Math.random().toString(16).slice(2, 10)}`;
  }
}
