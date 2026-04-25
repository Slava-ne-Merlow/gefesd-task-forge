import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TuiButton, TuiInput } from '@taiga-ui/core';
import { AuthStore } from '../../core/stores/auth.store';

interface SettingsForm {
  name: FormControl<string>;
  email: FormControl<string>;
  mockMode: FormControl<boolean>;
}

@Component({
  selector: 'ft-settings',
  standalone: true,
  imports: [ReactiveFormsModule, TuiButton, TuiInput],
  template: `
    <section class="page">
      <header class="page-header">
        <div>
          <p class="eyebrow">Workspace controls</p>
          <h1>Settings</h1>
        </div>
        <button tuiButton type="button" appearance="flat" (click)="auth.logout()">Sign out</button>
      </header>

      <form class="panel settings-form" [formGroup]="form">
        <label>
          <span>Name</span>
          <tui-textfield><input tuiInput formControlName="name" /></tui-textfield>
        </label>
        <label>
          <span>Email</span>
          <tui-textfield><input tuiInput formControlName="email" /></tui-textfield>
        </label>
        <label class="toggle-row">
          <input type="checkbox" formControlName="mockMode" />
          <span>Mock API mode</span>
        </label>
        <button tuiButton type="button" [disabled]="form.invalid">Save settings</button>
      </form>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsComponent {
  readonly auth = inject(AuthStore);
  readonly form = new FormGroup<SettingsForm>({
    name: new FormControl(this.auth.user()?.name ?? 'Vyacheslav Kushchenko', { nonNullable: true, validators: [Validators.required] }),
    email: new FormControl(this.auth.user()?.email ?? 'manager@flowtrack.local', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    mockMode: new FormControl(true, { nonNullable: true }),
  });
}
