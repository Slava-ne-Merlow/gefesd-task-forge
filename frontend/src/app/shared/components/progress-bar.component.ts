import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'ft-progress-bar',
  standalone: true,
  template: `
    <div class="progress" [attr.aria-label]="label()" role="progressbar" [attr.aria-valuenow]="value()" aria-valuemin="0" aria-valuemax="100">
      <span [style.width.%]="value()" class="progress__fill"></span>
    </div>
  `,
  styles: [
    `
      .progress {
        width: 100%;
        height: 8px;
        overflow: hidden;
        border-radius: 999px;
        background: #e8edf5;
      }

      .progress__fill {
        display: block;
        height: 100%;
        min-width: 4px;
        border-radius: inherit;
        background: #2563eb;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProgressBarComponent {
  readonly value = input.required<number>();
  readonly label = input('Progress');
}
