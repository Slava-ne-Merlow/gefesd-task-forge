import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'ft-stat-card',
  standalone: true,
  template: `
    <article class="stat-card">
      <div class="stat-card__icon">{{ icon() }}</div>
      <div>
        <p class="stat-card__label">{{ label() }}</p>
        <strong class="stat-card__value">{{ value() }}</strong>
        <span class="stat-card__hint">{{ hint() }}</span>
      </div>
    </article>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatCardComponent {
  readonly label = input.required<string>();
  readonly value = input.required<string | number>();
  readonly hint = input('');
  readonly icon = input('*');
}
