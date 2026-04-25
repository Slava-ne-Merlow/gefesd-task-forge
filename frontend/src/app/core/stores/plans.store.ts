import { computed, inject, Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { FLOWTRACK_API } from '../api/api.tokens';
import { PlanDetailsDto, PlanDto, StageDto } from '../api/flowtrack-api.types';

@Injectable({ providedIn: 'root' })
export class PlansStore {
  private readonly api = inject(FLOWTRACK_API);

  readonly plans = signal<PlanDto[]>([]);
  readonly selectedPlan = signal<PlanDetailsDto | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly activePlan = computed(() => this.selectedPlan() ?? this.plans().find((plan) => plan.status === 'ACTIVE') ?? null);
  readonly activeStage = computed(() => this.selectedPlan()?.stages.find((stage) => stage.status === 'ACTIVE') ?? null);
  readonly stageProgress = computed(() => {
    const stages = this.selectedPlan()?.stages ?? [];

    return stages.length ? Math.round(stages.reduce((sum, stage) => sum + stage.progress, 0) / stages.length) : 0;
  });

  async load(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);

    try {
      const plans = await firstValueFrom(this.api.getPlans());
      this.plans.set(plans);

      if (plans[0]) {
        this.selectedPlan.set(await firstValueFrom(this.api.getPlan(plans[0].id)));
      }
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Failed to load plans');
    } finally {
      this.loading.set(false);
    }
  }

  async activateNextStage(): Promise<void> {
    const plan = this.selectedPlan();

    if (!plan) {
      return;
    }

    const activeIndex = plan.stages.findIndex((stage) => stage.status === 'ACTIVE');
    const next = plan.stages[activeIndex + 1];

    if (!next) {
      return;
    }

    const updates: StageDto[] = [];
    const active = plan.stages[activeIndex];

    if (active) {
      updates.push(await firstValueFrom(this.api.updateStage(plan.id, active.id, { status: 'COMPLETED' })));
    }

    updates.push(await firstValueFrom(this.api.updateStage(plan.id, next.id, { status: 'ACTIVE' })));
    const updateById = new Map(updates.map((stage) => [stage.id, stage]));
    this.selectedPlan.set({
      ...plan,
      stages: plan.stages.map((stage) => updateById.get(stage.id) ?? stage),
    });
  }
}
