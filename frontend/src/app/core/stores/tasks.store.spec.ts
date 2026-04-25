import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FLOWTRACK_API } from '../api/api.tokens';
import { MockFlowtrackApiService } from '../api/mock-flowtrack-api.service';
import { TasksStore } from './tasks.store';

describe('TasksStore', () => {
  let store: TasksStore;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: FLOWTRACK_API, useClass: MockFlowtrackApiService }],
    });
    store = TestBed.inject(TasksStore);
  });

  it('loads tasks and calculates stats', async () => {
    await store.load();

    expect(store.tasks().length).toBeGreaterThan(0);
    expect(store.stats().total).toBe(store.tasks().length);
    expect(store.stats().progress).toBeGreaterThan(0);
  });

  it('filters tasks by query', async () => {
    await store.load();
    store.patchFilters({ query: 'sensor' });

    expect(store.filteredTasks().every((task) => task.title.toLowerCase().includes('sensor'))).toBe(true);
  });

  it('creates, updates, and deletes a task', async () => {
    await store.load();
    const initialCount = store.tasks().length;
    const task = await store.create(store.tasks()[0].planId, store.tasks()[0].stageId, {
      title: 'Write release checklist',
      status: 'TODO',
      priority: 'HIGH',
    });

    expect(task).not.toBeNull();
    expect(store.tasks().length).toBe(initialCount + 1);

    await store.update(task?.id ?? '', { status: 'DONE' });
    expect(store.tasks().find((item) => item.id === task?.id)?.status).toBe('DONE');

    await store.delete(task?.id ?? '');
    expect(store.tasks().length).toBe(initialCount);
  });

  it('maps blocked tasks to review column', async () => {
    await store.load();

    const review = store.boardColumns().find((column) => column.id === 'REVIEW');
    expect(review?.tasks.every((task) => task.status === 'BLOCKED')).toBe(true);
  });
});
