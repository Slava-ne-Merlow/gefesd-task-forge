export type Role = 'ADMIN' | 'MANAGER' | 'EXECUTOR';
export type PlanStatus = 'PLANNED' | 'ACTIVE' | 'COMPLETED' | 'ARCHIVED';
export type StageStatus = 'PENDING' | 'ACTIVE' | 'COMPLETED';
export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE' | 'BLOCKED';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type NotificationType =
  | 'TASK_ASSIGNED'
  | 'COMMENT_ADDED'
  | 'STAGE_COMPLETED'
  | 'STAGE_ACTIVATED'
  | 'PLAN_COMPLETED';

export interface UserDto {
  id: string;
  email: string;
  name: string;
  role: Role;
}

export interface SignInRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  user: UserDto;
}

export interface PlanDto {
  id: string;
  title: string;
  description?: string;
  status: PlanStatus;
  progress: number;
  startDate?: string;
  deadline?: string;
  createdById: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
}

export interface StageDto {
  id: string;
  planId: string;
  title: string;
  order: number;
  status: StageStatus;
  progress: number;
  deadline?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PlanDetailsDto extends PlanDto {
  stages: StageDto[];
}

export interface TaskDto {
  id: string;
  planId: string;
  stageId: string;
  title: string;
  description?: string;
  assigneeId?: string;
  assigneeName?: string;
  status: TaskStatus;
  priority: TaskPriority;
  estimatedHours: number;
  spentHours: number;
  deadline?: string;
  attachments: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskRequest {
  title: string;
  description?: string;
  assigneeId?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  estimatedHours?: number;
  spentHours?: number;
  deadline?: string;
  attachments?: string[];
}

export interface UpdateTaskRequest extends Partial<CreateTaskRequest> {}

export interface CommentDto {
  id: string;
  taskId: string;
  authorId: string;
  authorName: string;
  text: string;
  createdAt: string;
}

export interface NotificationDto {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  createdAt: string;
}

export interface DashboardSummaryDto {
  totalPlans: number;
  activePlans: number;
  completedPlans: number;
  overdueTasks: number;
  totalTasks: number;
  completedTasks: number;
  plannedHours: number;
  spentHours: number;
}

export interface TeamWorkloadDto {
  userId: string;
  userName: string;
  assignedTasks: number;
  completedTasks: number;
  overdueTasks: number;
  plannedHours: number;
  spentHours: number;
}

export interface CreatePlanRequest {
  title: string;
  description?: string;
  startDate?: string;
  deadline?: string;
}

export interface UpdatePlanRequest extends Partial<CreatePlanRequest> {
  status?: PlanStatus;
}

export interface CreateStageRequest {
  title: string;
  order: number;
  deadline?: string;
}

export interface UpdateStageRequest extends Partial<CreateStageRequest> {
  status?: StageStatus;
}

export interface FlowtrackApi {
  signIn(request: SignInRequest): import('rxjs').Observable<AuthResponse>;
  getMe(): import('rxjs').Observable<UserDto>;
  getUsers(role?: Role): import('rxjs').Observable<UserDto[]>;
  getPlans(status?: PlanStatus): import('rxjs').Observable<PlanDto[]>;
  getPlan(planId: string): import('rxjs').Observable<PlanDetailsDto>;
  createPlan(request: CreatePlanRequest): import('rxjs').Observable<PlanDto>;
  updatePlan(planId: string, request: UpdatePlanRequest): import('rxjs').Observable<PlanDto>;
  getStages(planId: string): import('rxjs').Observable<StageDto[]>;
  updateStage(planId: string, stageId: string, request: UpdateStageRequest): import('rxjs').Observable<StageDto>;
  getTasks(filters?: TaskFilters): import('rxjs').Observable<TaskDto[]>;
  getTask(taskId: string): import('rxjs').Observable<TaskDto>;
  createTask(planId: string, stageId: string, request: CreateTaskRequest): import('rxjs').Observable<TaskDto>;
  updateTask(taskId: string, request: UpdateTaskRequest): import('rxjs').Observable<TaskDto>;
  deleteTask(taskId: string): import('rxjs').Observable<void>;
  getTaskComments(taskId: string): import('rxjs').Observable<CommentDto[]>;
  addTaskComment(taskId: string, text: string): import('rxjs').Observable<CommentDto>;
  getNotifications(unreadOnly?: boolean): import('rxjs').Observable<NotificationDto[]>;
  markNotificationRead(notificationId: string): import('rxjs').Observable<NotificationDto>;
  markAllNotificationsRead(): import('rxjs').Observable<void>;
  getDashboardSummary(): import('rxjs').Observable<DashboardSummaryDto>;
  getTeamWorkload(): import('rxjs').Observable<TeamWorkloadDto[]>;
}

export interface TaskFilters {
  planId?: string;
  stageId?: string;
  assigneeId?: string;
  status?: TaskStatus;
}

export type BoardColumnId = 'BACKLOG' | 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE';
