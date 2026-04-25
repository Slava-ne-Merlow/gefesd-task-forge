import { computed, inject, Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { FLOWTRACK_API } from '../api/api.tokens';
import { TeamWorkloadDto } from '../api/flowtrack-api.types';
import { workloadStatus } from '../../shared/utils/workload';

@Injectable({ providedIn: 'root' })
export class TeamStore {
  private readonly api = inject(FLOWTRACK_API);

  readonly members = signal<TeamWorkloadDto[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly plannedHours = computed(() => this.members().reduce((sum, member) => sum + member.plannedHours, 0));
  readonly spentHours = computed(() => this.members().reduce((sum, member) => sum + member.spentHours, 0));
  readonly overloadedCount = computed(() =>
    this.members().filter((member) => workloadStatus(member.plannedHours, member.spentHours) === 'Overloaded').length,
  );

  async load(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);

    try {
      this.members.set(await firstValueFrom(this.api.getTeamWorkload()));
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Failed to load workload');
    } finally {
      this.loading.set(false);
    }
  }
}
