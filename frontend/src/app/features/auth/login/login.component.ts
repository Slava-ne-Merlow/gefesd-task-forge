import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TuiButton, TuiInput } from '@taiga-ui/core';
import { AuthStore } from '../../../core/stores/auth.store';

interface LoginForm {
  email: FormControl<string>;
  password: FormControl<string>;
}

@Component({
  selector: 'ft-login',
  standalone: true,
  imports: [ReactiveFormsModule, TuiButton, TuiInput],
  template: `
    <main class="login-page">
      <section class="login-panel">
        <div class="login-brand">
          <span class="brand__mark">FT</span>
          <div>
            <h1>FlowTrack</h1>
            <p>Production task control</p>
          </div>
        </div>

        <form [formGroup]="form" (ngSubmit)="submit()" class="login-form" data-testid="login-form">
          <label>
            <span>Email</span>
            <tui-textfield>
              <input tuiInput type="email" formControlName="email" data-testid="email-input" />
            </tui-textfield>
          </label>

          <label>
            <span>Password</span>
            <tui-textfield>
              <input tuiInput type="password" formControlName="password" data-testid="password-input" />
            </tui-textfield>
          </label>

          @if (auth.error()) {
            <p class="form-error">{{ auth.error() }}</p>
          }

          <button tuiButton type="submit" size="m" [disabled]="form.invalid || auth.loading()" data-testid="login-submit">
            Sign in
          </button>
        </form>
      </section>
    </main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent {
  readonly auth = inject(AuthStore);
  readonly form = new FormGroup<LoginForm>({
    email: new FormControl('manager@flowtrack.local', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    password: new FormControl('password123', { nonNullable: true, validators: [Validators.required, Validators.minLength(8)] }),
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    void this.auth.login(this.form.getRawValue());
  }
}
