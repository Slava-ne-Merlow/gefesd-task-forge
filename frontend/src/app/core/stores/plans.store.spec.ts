import { TestBed } from '@angular/core/testing';
import { FLOWTRACK_API } from '../api/api.tokens';
import { MockFlowtrackApiService } from '../api/mock-flowtrack-api.service';
import { PlansStore } from './plans.store';

describe('PlansStore', () => {
  let store: PlansStore;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: FLOWTRACK_API, useClass: MockFlowtrackApiService }],
    });
    store = TestBed.inject(PlansStore);
  });

  it('loads active plan with stages', async () => {
    await store.load();

    expect(store.activePlan()?.status).toBe('ACTIVE');
    expect(store.selectedPlan()?.stages.length).toBeGreaterThan(0);
  });

  it('computes average stage progress', async () => {
    await store.load();

    expect(store.stageProgress()).toBeGreaterThan(0);
    expect(store.stageProgress()).toBeLessThanOrEqual(100);
  });

  it('advances active stage', async () => {
    await store.load();
    const previous = store.activeStage()?.id;

    await store.activateNextStage();

    expect(store.activeStage()?.id).not.toBe(previous);
  });
});
