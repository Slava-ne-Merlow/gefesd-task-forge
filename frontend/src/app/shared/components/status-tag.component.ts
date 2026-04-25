import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type TagTone = 'neutral' | 'blue' | 'green' | 'amber' | 'red' | 'purple';

@Component({
  selector: 'ft-status-tag',
  standalone: true,
  template: `<span class="status-tag" [class]="'status-tag status-tag--' + tone()">{{ label() }}</span>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusTagComponent {
  readonly label = input.required<string>();
  readonly tone = input<TagTone>('neutral');
}
