import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { TuiTable } from '@taiga-ui/addon-table';
import { TeamStore } from '../../../core/stores/team.store';
import { StatCardComponent } from '../../../shared/components/stat-card.component';
import { ProgressBarComponent } from '../../../shared/components/progress-bar.component';
import { StatusTagComponent, TagTone } from '../../../shared/components/status-tag.component';
import { workloadStatus, WorkloadStatus } from '../../../shared/utils/workload';

@Component({
  selector: 'ft-team-workload',
  standalone: true,
  imports: [TuiTable, StatCardComponent, ProgressBarComponent, StatusTagComponent],
  template: `
    <section class="page">
      <header class="page-header">
        <div>
          <p class="eyebrow">Capacity planning</p>
          <h1>Team Workload</h1>
        </div>
      </header>

      <div class="stats-grid">
        <ft-stat-card label="Planned hours" [value]="team.plannedHours()" hint="This production cycle" icon="P" />
        <ft-stat-card label="Actual hours" [value]="team.spentHours()" hint="Logged by operators" icon="A" />
        <ft-stat-card label="At capacity" [value]="team.overloadedCount()" hint="Members over target" icon="C" />
        <ft-stat-card label="Members" [value]="team.members().length" hint="Active assignees" icon="M" />
      </div>

      <div class="workload-grid">
        <article class="panel panel--wide">
          <div class="panel__header"><h2>Capacity by member</h2></div>
          <div class="bar-chart">
            @for (member of team.members(); track member.userId) {
              <div class="chart-row">
                <span>{{ member.userName }}</span>
                <ft-progress-bar [value]="memberProgress(member.plannedHours, member.spentHours)" />
                <strong>{{ member.spentHours }}h</strong>
              </div>
            }
          </div>
        </article>

        <article class="panel panel--wide">
          <div class="panel__header"><h2>Workload table</h2></div>
          <div class="table-wrap">
            <table tuiTable class="data-table">
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Tasks</th>
                  <th>Done</th>
                  <th>Overdue</th>
                  <th>Hours</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                @for (member of team.members(); track member.userId) {
                  <tr>
                    <td>{{ member.userName }}</td>
                    <td>{{ member.assignedTasks }}</td>
                    <td>{{ member.completedTasks }}</td>
                    <td>{{ member.overdueTasks }}</td>
                    <td>{{ member.spentHours }} / {{ member.plannedHours }}</td>
                    <td>
                      <ft-status-tag [label]="status(member.plannedHours, member.spentHours)" [tone]="statusTone(status(member.plannedHours, member.spentHours))" />
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </article>
      </div>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TeamWorkloadComponent implements OnInit {
  readonly team = inject(TeamStore);

  ngOnInit(): void {
    void this.team.load();
  }

  memberProgress(plannedHours: number, spentHours: number): number {
    return plannedHours ? Math.min(100, Math.round((spentHours / plannedHours) * 100)) : 0;
  }

  status(plannedHours: number, spentHours: number): WorkloadStatus {
    return workloadStatus(plannedHours, spentHours);
  }

  statusTone(status: WorkloadStatus): TagTone {
    return status === 'Overloaded' ? 'red' : status === 'At risk' ? 'amber' : 'green';
  }
}
