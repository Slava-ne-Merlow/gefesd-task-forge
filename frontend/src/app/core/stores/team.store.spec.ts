import { TestBed } from '@angular/core/testing';
import { FLOWTRACK_API } from '../api/api.tokens';
import { MockFlowtrackApiService } from '../api/mock-flowtrack-api.service';
import { workloadStatus } from '../../shared/utils/workload';
import { TeamStore } from './team.store';

describe('TeamStore', () => {
  it('loads workload and totals hours', async () => {
    TestBed.configureTestingModule({
      providers: [{ provide: FLOWTRACK_API, useClass: MockFlowtrackApiService }],
    });
    const store = TestBed.inject(TeamStore);

    await store.load();

    expect(store.members().length).toBeGreaterThan(0);
    expect(store.plannedHours()).toBeGreaterThan(0);
    expect(store.spentHours()).toBeGreaterThan(0);
  });

  it('classifies overloaded workload', () => {
    expect(workloadStatus(10, 11)).toBe('Overloaded');
    expect(workloadStatus(10, 9)).toBe('At risk');
    expect(workloadStatus(10, 5)).toBe('Balanced');
  });
});
