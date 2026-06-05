import {
  ChangeDetectionStrategy,
  Component,
  Injectable,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

import { API_BASE_URL } from '@shared/api';
import { LanguageToggleService } from '@shared/i18n';

// ─── Local Service ────────────────────────────────────────────────────────────

@Injectable({ providedIn: 'root' })
export class PasswordResetService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  resetPassword(token: string, newPassword: string) {
    return this.http.post<void>(
      `${this.baseUrl}/storefront/auth/reset-password`,
      { token, newPassword },
      { withCredentials: true },
    );
  }
}

// ─── Validator ────────────────────────────────────────────────────────────────

function passwordsMatch(group: FormGroup): { passwordsMismatch: true } | null {
  const pw = group.get('newPassword')?.value;
  const confirm = group.get('confirmPassword')?.value;
  return pw && confirm && pw !== confirm ? { passwordsMismatch: true } : null;
}

// ─── Component ───────────────────────────────────────────────────────────────

@Component({
  selector: 'sf-reset-password',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink, TranslateModule],
  template: `
    <div class="rp-page">
      <!-- Brand panel (desktop only) -->
      <div class="rp-page__brand">
        <div class="rp-page__brand-inner">
          <div class="rp-page__logo">
            <span class="rp-page__logo-icon">✦</span>
          </div>
          <h2 class="rp-page__brand-title">
            {{ 'auth.reset_password_page.title' | translate }}
          </h2>
          <p class="rp-page__brand-subtitle">
            {{ 'auth.reset_password_page.subtitle' | translate }}
          </p>
        </div>
      </div>

      <!-- Form panel -->
      <div class="rp-page__panel">
        <div class="rp-page__form-wrapper">

          <!-- No-token error state -->
          @if (noToken()) {
            <div class="rp-page__no-token">
              <div class="rp-page__error-icon" aria-hidden="true">✕</div>
              <h1 class="rp-page__error-title">
                {{ 'auth.reset_password_page.no_token_error' | translate }}
              </h1>
              <a
                class="rp-page__back-link"
                [routerLink]="['/', lang(), 'forgot-password']"
              >
                {{ 'auth.reset_password_page.back_to_login' | translate }}
              </a>
            </div>
          }

          <!-- Success state -->
          @else if (success()) {
            <div class="rp-page__success">
              <div class="rp-page__success-icon" aria-hidden="true">✓</div>
              <h1 class="rp-page__success-title">
                {{ 'auth.reset_password_page.success_title' | translate }}
              </h1>
              <p class="rp-page__success-message">
                {{ 'auth.reset_password_page.success_message' | translate }}
              </p>
              <a
                class="rp-page__back-link"
                [routerLink]="['/', lang(), 'login']"
              >
                {{ 'auth.reset_password_page.back_to_login' | translate }}
              </a>
            </div>
          }

          <!-- Form state -->
          @else {
            <h1 class="rp-page__title">
              {{ 'auth.reset_password_page.title' | translate }}
            </h1>
            <p class="rp-page__subtitle">
              {{ 'auth.reset_password_page.subtitle' | translate }}
            </p>

            <form
              class="rp-page__form"
              [formGroup]="form"
              (ngSubmit)="submit()"
              novalidate
            >
              <!-- API error -->
              @if (apiError()) {
                <div class="rp-page__api-error" role="alert">
                  {{ apiError() }}
                </div>
              }

              <!-- New password -->
              <div class="rp-page__field">
                <label class="rp-page__label" for="rp-new-password">
                  {{ 'auth.reset_password_page.new_password_label' | translate }}
                </label>
                <input
                  id="rp-new-password"
                  class="rp-page__input"
                  type="password"
                  formControlName="newPassword"
                  autocomplete="new-password"
                  [class.rp-page__input--error]="newPasswordInvalid"
                />
                @if (newPasswordInvalid) {
                  <span class="rp-page__field-error">
                    {{ 'errors.required' | translate }}
                  </span>
                }
              </div>

              <!-- Confirm password -->
              <div class="rp-page__field">
                <label class="rp-page__label" for="rp-confirm-password">
                  {{ 'auth.reset_password_page.confirm_password_label' | translate }}
                </label>
                <input
                  id="rp-confirm-password"
                  class="rp-page__input"
                  type="password"
                  formControlName="confirmPassword"
                  autocomplete="new-password"
                  [class.rp-page__input--error]="confirmPasswordInvalid || mismatch"
                />
                @if (mismatch) {
                  <span class="rp-page__field-error">
                    {{ 'auth.reset_password_page.passwords_mismatch' | translate }}
                  </span>
                } @else if (confirmPasswordInvalid) {
                  <span class="rp-page__field-error">
                    {{ 'errors.required' | translate }}
                  </span>
                }
              </div>

              <button
                type="submit"
                class="rp-page__submit"
                [disabled]="submitting()"
              >
                @if (submitting()) {
                  {{ 'auth.reset_password_page.submitting' | translate }}
                } @else {
                  {{ 'auth.reset_password_page.submit' | translate }}
                }
              </button>
            </form>

            <a
              class="rp-page__back-link"
              [routerLink]="['/', lang(), 'login']"
            >
              {{ 'auth.reset_password_page.back_to_login' | translate }}
            </a>
          }

        </div>
      </div>
    </div>
  `,
  styles: [`
    .rp-page {
      display: flex;
      min-block-size: 100vh;
      background: var(--color-bg, #0f0f0f);
    }

    /* Brand panel — desktop left column */
    .rp-page__brand {
      display: none;
      flex: 0 0 420px;
      background: var(--color-primary, #7c3aed);
      align-items: center;
      justify-content: center;
      padding: 3rem;
    }

    @media (min-width: 1024px) {
      .rp-page__brand {
        display: flex;
      }
    }

    .rp-page__brand-inner {
      text-align: center;
      color: #fff;
    }

    .rp-page__logo {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      inline-size: 72px;
      block-size: 72px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.15);
      margin-block-end: 1.5rem;
    }

    .rp-page__logo-icon {
      font-size: 2rem;
      color: #fff;
    }

    .rp-page__brand-title {
      font-size: 1.75rem;
      font-weight: 700;
      margin-block-end: 0.75rem;
      letter-spacing: -0.02em;
    }

    .rp-page__brand-subtitle {
      font-size: 1rem;
      opacity: 0.8;
      line-height: 1.6;
    }

    /* Form panel */
    .rp-page__panel {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2rem;
    }

    .rp-page__form-wrapper {
      inline-size: 100%;
      max-inline-size: 420px;
    }

    /* Titles */
    .rp-page__title {
      font-size: 1.75rem;
      font-weight: 700;
      color: var(--color-text, #fff);
      margin-block-end: 0.5rem;
      letter-spacing: -0.02em;
    }

    .rp-page__subtitle {
      font-size: 0.9375rem;
      color: var(--color-text-muted, rgba(255,255,255,0.6));
      margin-block-end: 2rem;
      line-height: 1.6;
    }

    /* Form */
    .rp-page__form {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
      margin-block-end: 1.5rem;
    }

    .rp-page__field {
      display: flex;
      flex-direction: column;
      gap: 0.375rem;
    }

    .rp-page__label {
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--color-text, #fff);
    }

    .rp-page__input {
      block-size: 48px;
      padding-inline: 1rem;
      border-radius: 8px;
      border: 1.5px solid var(--color-border, rgba(255,255,255,0.12));
      background: var(--color-surface, rgba(255,255,255,0.05));
      color: var(--color-text, #fff);
      font-size: 0.9375rem;
      outline: none;
      transition: border-color 0.2s;
      font-family: inherit;
    }

    .rp-page__input:focus {
      border-color: var(--color-primary, #7c3aed);
    }

    .rp-page__input--error {
      border-color: var(--color-error, #ef4444) !important;
    }

    .rp-page__field-error {
      font-size: 0.8125rem;
      color: var(--color-error, #ef4444);
    }

    .rp-page__api-error {
      background: rgba(239, 68, 68, 0.12);
      border: 1px solid rgba(239, 68, 68, 0.3);
      border-radius: 8px;
      padding-block: 0.625rem;
      padding-inline: 0.875rem;
      font-size: 0.875rem;
      color: var(--color-error, #ef4444);
    }

    .rp-page__submit {
      block-size: 48px;
      border-radius: 8px;
      background: var(--color-primary, #7c3aed);
      color: #fff;
      font-size: 0.9375rem;
      font-weight: 600;
      border: none;
      cursor: pointer;
      transition: opacity 0.2s;
      font-family: inherit;
    }

    .rp-page__submit:hover:not(:disabled) {
      opacity: 0.9;
    }

    .rp-page__submit:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .rp-page__back-link {
      display: block;
      text-align: center;
      font-size: 0.875rem;
      color: var(--color-primary, #7c3aed);
      text-decoration: none;
      margin-block-start: 0.75rem;
    }

    .rp-page__back-link:hover {
      text-decoration: underline;
    }

    /* Success state */
    .rp-page__success {
      text-align: center;
      padding-block: 2rem;
    }

    .rp-page__success-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      inline-size: 64px;
      block-size: 64px;
      border-radius: 50%;
      background: rgba(34, 197, 94, 0.12);
      border: 2px solid rgba(34, 197, 94, 0.35);
      color: var(--color-success, #22c55e);
      font-size: 1.5rem;
      font-weight: 700;
      margin-block-end: 1.5rem;
    }

    .rp-page__success-title {
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--color-text, #fff);
      margin-block-end: 0.75rem;
    }

    .rp-page__success-message {
      font-size: 0.9375rem;
      color: var(--color-text-muted, rgba(255,255,255,0.6));
      line-height: 1.6;
      margin-block-end: 2rem;
    }

    /* No-token error state */
    .rp-page__no-token {
      text-align: center;
      padding-block: 2rem;
    }

    .rp-page__error-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      inline-size: 64px;
      block-size: 64px;
      border-radius: 50%;
      background: rgba(239, 68, 68, 0.12);
      border: 2px solid rgba(239, 68, 68, 0.35);
      color: var(--color-error, #ef4444);
      font-size: 1.5rem;
      font-weight: 700;
      margin-block-end: 1.5rem;
    }

    .rp-page__error-title {
      font-size: 1.25rem;
      font-weight: 600;
      color: var(--color-text, #fff);
      margin-block-end: 1.5rem;
      line-height: 1.5;
    }
  `],
})
export class ResetPasswordComponent implements OnInit {
  private readonly passwordResetService = inject(PasswordResetService);
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly langService = inject(LanguageToggleService);

  readonly lang = this.langService.current;
  readonly submitting = signal(false);
  readonly success = signal(false);
  readonly noToken = signal(false);
  readonly apiError = signal<string>('');

  private token: string | null = null;

  readonly form: FormGroup = this.fb.group(
    {
      newPassword:     ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', [Validators.required]],
    },
    { validators: passwordsMatch },
  );

  get newPasswordInvalid(): boolean {
    const c = this.form.get('newPassword');
    return !!(c && c.invalid && c.touched);
  }

  get confirmPasswordInvalid(): boolean {
    const c = this.form.get('confirmPassword');
    return !!(c && c.invalid && c.touched && !this.mismatch);
  }

  get mismatch(): boolean {
    return !!(
      this.form.hasError('passwordsMismatch') &&
      this.form.get('confirmPassword')?.touched
    );
  }

  ngOnInit(): void {
    const token = this.route.snapshot.queryParamMap.get('token');
    if (!token) {
      this.noToken.set(true);
    } else {
      this.token = token;
    }
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (!this.token) {
      this.noToken.set(true);
      return;
    }

    this.submitting.set(true);
    this.apiError.set('');

    const { newPassword } = this.form.value as { newPassword: string };

    this.passwordResetService.resetPassword(this.token, newPassword).subscribe({
      next: () => {
        this.submitting.set(false);
        this.success.set(true);
      },
      error: (err: { error?: { message?: string } }) => {
        this.submitting.set(false);
        this.apiError.set(err?.error?.message ?? 'Failed to reset password');
      },
    });
  }
}
