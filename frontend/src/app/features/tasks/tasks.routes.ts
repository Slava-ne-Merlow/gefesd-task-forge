import { Routes } from '@angular/router';

export const TASKS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./task-board/task-board.component').then((m) => m.TaskBoardComponent),
  },
  {
    path: ':id',
    loadComponent: () => import('./task-details/task-details.component').then((m) => m.TaskDetailsComponent),
  },
];
