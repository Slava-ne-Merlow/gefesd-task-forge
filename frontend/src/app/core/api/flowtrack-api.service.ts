import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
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
  TeamWorkloadDto,
  UpdatePlanRequest,
  UpdateStageRequest,
  UpdateTaskRequest,
  UserDto,
} from './flowtrack-api.types';

@Injectable()
export class FlowtrackApiService implements FlowtrackApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiBaseUrl;

  signIn(request: SignInRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.baseUrl}/api/auth/sign-in`, request);
  }

  getMe(): Observable<UserDto> {
    return this.http.get<UserDto>(`${this.baseUrl}/api/users/me`);
  }

  getUsers(role?: Role): Observable<UserDto[]> {
    const params = role ? new HttpParams().set('role', role) : undefined;
    return this.http.get<UserDto[]>(`${this.baseUrl}/api/users`, { params });
  }

  getPlans(status?: PlanStatus): Observable<PlanDto[]> {
    const params = status ? new HttpParams().set('status', status) : undefined;
    return this.http.get<PlanDto[]>(`${this.baseUrl}/api/plans`, { params });
  }

  getPlan(planId: string): Observable<PlanDetailsDto> {
    return this.http.get<PlanDetailsDto>(`${this.baseUrl}/api/plans/${planId}`);
  }

  createPlan(request: CreatePlanRequest): Observable<PlanDto> {
    return this.http.post<PlanDto>(`${this.baseUrl}/api/plans`, request);
  }

  updatePlan(planId: string, request: UpdatePlanRequest): Observable<PlanDto> {
    return this.http.patch<PlanDto>(`${this.baseUrl}/api/plans/${planId}`, request);
  }

  getStages(planId: string): Observable<StageDto[]> {
    return this.http.get<StageDto[]>(`${this.baseUrl}/api/plans/${planId}/stages`);
  }

  updateStage(planId: string, stageId: string, request: UpdateStageRequest): Observable<StageDto> {
    return this.http.patch<StageDto>(`${this.baseUrl}/api/plans/${planId}/stages/${stageId}`, request);
  }

  getTasks(filters: TaskFilters = {}): Observable<TaskDto[]> {
    let params = new HttpParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) {
        params = params.set(key, value);
      }
    });
    return this.http.get<TaskDto[]>(`${this.baseUrl}/api/tasks`, { params });
  }

  getTask(taskId: string): Observable<TaskDto> {
    return this.http.get<TaskDto>(`${this.baseUrl}/api/tasks/${taskId}`);
  }

  createTask(planId: string, stageId: string, request: CreateTaskRequest): Observable<TaskDto> {
    return this.http.post<TaskDto>(`${this.baseUrl}/api/plans/${planId}/stages/${stageId}/tasks`, request);
  }

  updateTask(taskId: string, request: UpdateTaskRequest): Observable<TaskDto> {
    return this.http.patch<TaskDto>(`${this.baseUrl}/api/tasks/${taskId}`, request);
  }

  deleteTask(taskId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/api/tasks/${taskId}`);
  }

  getTaskComments(taskId: string): Observable<CommentDto[]> {
    return this.http.get<CommentDto[]>(`${this.baseUrl}/api/tasks/${taskId}/comments`);
  }

  addTaskComment(taskId: string, text: string): Observable<CommentDto> {
    return this.http.post<CommentDto>(`${this.baseUrl}/api/tasks/${taskId}/comments`, { text });
  }

  getNotifications(unreadOnly = false): Observable<NotificationDto[]> {
    return this.http.get<NotificationDto[]>(`${this.baseUrl}/api/notifications`, {
      params: new HttpParams().set('unreadOnly', unreadOnly),
    });
  }

  markNotificationRead(notificationId: string): Observable<NotificationDto> {
    return this.http.patch<NotificationDto>(`${this.baseUrl}/api/notifications/${notificationId}/read`, {});
  }

  markAllNotificationsRead(): Observable<void> {
    return this.http.post<{ message: string }>(`${this.baseUrl}/api/notifications/read-all`, {}).pipe(map(() => undefined));
  }

  getDashboardSummary(): Observable<DashboardSummaryDto> {
    return this.http.get<DashboardSummaryDto>(`${this.baseUrl}/api/analytics/dashboard`);
  }

  getTeamWorkload(): Observable<TeamWorkloadDto[]> {
    return this.http.get<TeamWorkloadDto[]>(`${this.baseUrl}/api/analytics/team-workload`);
  }
}
