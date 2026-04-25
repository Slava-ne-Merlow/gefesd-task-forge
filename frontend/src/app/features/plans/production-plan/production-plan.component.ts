import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { TuiButton } from '@taiga-ui/core';
import { PlansStore } from '../../../core/stores/plans.store';
import { StatCardComponent } from '../../../shared/components/stat-card.component';
import { ProgressBarComponent } from '../../../shared/components/progress-bar.component';
import { StatusTagComponent, TagTone } from '../../../shared/components/status-tag.component';
import { DateLabelPipe } from '../../../shared/pipes/date-label.pipe';
import { StageStatus } from '../../../core/api/flowtrack-api.types';
import { stageStatusLabels } from '../../../shared/utils/labels';

@Component({
  selector: 'ft-production-plan',
  standalone: true,
  imports: [TuiButton, StatCardComponent, ProgressBarComponent, StatusTagComponent, DateLabelPipe],
  template: `
    <section class="page">
      <header class="page-header">
        <div>
          <p class="eyebrow">Manufacturing roadmap</p>
          <h1>Production Plan</h1>
        </div>
        <button tuiButton type="button" size="m" (click)="plans.activateNextStage()">Advance stage</button>
      </header>

      <div class="stats-grid">
        <ft-stat-card label="Active plan" [value]="plans.activePlan()?.title ?? 'None'" hint="Current production cycle" icon="A" />
        <ft-stat-card label="Plan progress" [value]="(plans.activePlan()?.progress ?? 0) + '%'" hint="Backend progress" icon="P" />
        <ft-stat-card label="Stage progress" [value]="plans.stageProgress() + '%'" hint="Average stage completion" icon="S" />
        <ft-stat-card label="Active stage" [value]="plans.activeStage()?.title ?? 'None'" hint="Auto transition target" icon="N" />
      </div>

      <article class="panel">
        <div class="panel__header">
          <h2>{{ plans.selectedPlan()?.title }}</h2>
          <span>{{ plans.selectedPlan()?.deadline | dateLabel }}</span>
        </div>
        <ft-progress-bar [value]="plans.selectedPlan()?.progress ?? 0" />
      </article>

      <section class="timeline">
        @for (stage of plans.selectedPlan()?.stages ?? []; track stage.id) {
          <article class="stage-card" [class.stage-card--active]="stage.status === 'ACTIVE'">
            <div class="stage-card__order">{{ stage.order }}</div>
            <div class="stage-card__body">
              <div class="stage-card__top">
                <h2>{{ stage.title }}</h2>
                <ft-status-tag [label]="stageStatusLabels[stage.status]" [tone]="statusTone(stage.status)" />
              </div>
              <p>Deadline {{ stage.deadline | dateLabel }}</p>
              <ft-progress-bar [value]="stage.progress" />
            </div>
          </article>
        }
      </section>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductionPlanComponent implements OnInit {
  readonly plans = inject(PlansStore);
  readonly stageStatusLabels = stageStatusLabels;

  ngOnInit(): void {
    void this.plans.load();
  }

  statusTone(status: StageStatus): TagTone {
    return status === 'COMPLETED' ? 'green' : status === 'ACTIVE' ? 'blue' : 'neutral';
  }
}
