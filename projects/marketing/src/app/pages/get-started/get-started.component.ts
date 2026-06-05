import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  PLATFORM_ID,
  inject,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { FormsModule, NgForm } from '@angular/forms';
import { LeadsService, CreateLeadRequest } from '../../core/services/leads.service';

type BusinessType = 'restaurant' | 'retail' | 'service' | 'other';
type LangPref = 'en' | 'ar' | 'both';

@Component({
  selector: 'mk-get-started',
  standalone: true,
  imports: [RouterLink, TranslateModule, FormsModule],
  template: `
    <div class="mk-gs">
      <!-- Header -->
      <div class="mk-gs__header">
        <div class="mk-section-inner">
          <div class="mk-label">{{ 'get_started.label' | translate }}</div>
          <h1 class="mk-gs__title">{{ 'get_started.title' | translate }}</h1>
          <p class="mk-gs__sub">{{ 'get_started.sub' | translate }}</p>

          <!-- Progress -->
          @if (!success()) {
            <div class="mk-gs__progress">
              <div class="mk-gs__progress-step active">
                <span class="mk-gs__progress-num">1</span>
                <span>{{ 'get_started.progress.form' | translate }}</span>
              </div>
              <div class="mk-gs__progress-line" aria-hidden="true"></div>
              <div class="mk-gs__progress-step">
                <span class="mk-gs__progress-num">2</span>
                <span>{{ 'get_started.progress.success' | translate }}</span>
              </div>
            </div>
          }
        </div>
      </div>

      <div class="mk-section-inner mk-gs__body">
        @if (!success()) {
          <!-- Lead capture form -->
          <form class="mk-gs__form" #gsForm="ngForm" (ngSubmit)="onSubmit(gsForm)" novalidate>

            <div class="mk-gs__form-grid">
              <!-- Full Name -->
              <div class="mk-form-group" [class.has-error]="gsForm.submitted && nameCtrl.invalid">
                <label for="gs-name">{{ 'get_started.form.name' | translate }} <span class="mk-form-req">*</span></label>
                <input
                  id="gs-name"
                  type="text"
                  name="businessOwnerName"
                  [(ngModel)]="model.businessOwnerName"
                  #nameCtrl="ngModel"
                  required
                  [placeholder]="'get_started.form.name_ph' | translate"
                />
                @if (gsForm.submitted && nameCtrl.invalid) {
                  <span class="mk-form-error">{{ 'get_started.form.required' | translate }}</span>
                }
              </div>

              <!-- Email -->
              <div class="mk-form-group" [class.has-error]="gsForm.submitted && emailCtrl.invalid">
                <label for="gs-email">{{ 'get_started.form.email' | translate }} <span class="mk-form-req">*</span></label>
                <input
                  id="gs-email"
                  type="email"
                  name="email"
                  [(ngModel)]="model.email"
                  #emailCtrl="ngModel"
                  required
                  email
                  [placeholder]="'get_started.form.email_ph' | translate"
                />
                @if (gsForm.submitted && emailCtrl.invalid) {
                  <span class="mk-form-error">{{ 'get_started.form.email_invalid' | translate }}</span>
                }
              </div>

              <!-- Phone -->
              <div class="mk-form-group" [class.has-error]="gsForm.submitted && phoneCtrl.invalid">
                <label for="gs-phone">{{ 'get_started.form.phone' | translate }} <span class="mk-form-req">*</span></label>
                <div class="mk-form-phone">
                  <span class="mk-form-phone__prefix">+965</span>
                  <input
                    id="gs-phone"
                    type="tel"
                    name="phone"
                    [(ngModel)]="model.phone"
                    #phoneCtrl="ngModel"
                    required
                    [placeholder]="'get_started.form.phone_ph' | translate"
                  />
                </div>
                @if (gsForm.submitted && phoneCtrl.invalid) {
                  <span class="mk-form-error">{{ 'get_started.form.required' | translate }}</span>
                }
              </div>

              <!-- Business Name -->
              <div class="mk-form-group" [class.has-error]="gsForm.submitted && bizNameCtrl.invalid">
                <label for="gs-bizname">{{ 'get_started.form.biz_name' | translate }} <span class="mk-form-req">*</span></label>
                <input
                  id="gs-bizname"
                  type="text"
                  name="businessName"
                  [(ngModel)]="model.businessName"
                  #bizNameCtrl="ngModel"
                  required
                  [placeholder]="'get_started.form.biz_name_ph' | translate"
                />
                @if (gsForm.submitted && bizNameCtrl.invalid) {
                  <span class="mk-form-error">{{ 'get_started.form.required' | translate }}</span>
                }
              </div>

              <!-- Preferred Website Name -->
              <div class="mk-form-group">
                <label for="gs-sitename">{{ 'get_started.form.site_name' | translate }}</label>
                <div class="mk-form-site-name">
                  <input
                    id="gs-sitename"
                    type="text"
                    name="preferredWebsiteName"
                    [(ngModel)]="model.preferredWebsiteName"
                    [placeholder]="'get_started.form.site_name_ph' | translate"
                  />
                  <span class="mk-form-site-name__suffix">.numu.app</span>
                </div>
              </div>
            </div>

            <!-- Business Type -->
            <div class="mk-form-group mk-form-group--full" [class.has-error]="gsForm.submitted && !model.businessType">
              <label>{{ 'get_started.form.biz_type' | translate }} <span class="mk-form-req">*</span></label>
              <div class="mk-gs__biz-types">
                @for (bt of businessTypes; track bt.key) {
                  <button
                    type="button"
                    class="mk-gs__biz-type"
                    [class.selected]="model.businessType === bt.key"
                    (click)="model.businessType = bt.key">
                    <span class="mk-gs__biz-type-icon">{{ bt.icon }}</span>
                    <span>{{ bt.labelKey | translate }}</span>
                  </button>
                }
              </div>
              @if (gsForm.submitted && !model.businessType) {
                <span class="mk-form-error">{{ 'get_started.form.required' | translate }}</span>
              }
            </div>

            <!-- Language Preference -->
            <div class="mk-form-group mk-form-group--full" [class.has-error]="gsForm.submitted && !model.languagePreference">
              <label>{{ 'get_started.form.lang_pref' | translate }} <span class="mk-form-req">*</span></label>
              <div class="mk-gs__lang-options">
                @for (lp of langPrefs; track lp.key) {
                  <label class="mk-gs__lang-option" [class.selected]="model.languagePreference === lp.key">
                    <input
                      type="radio"
                      name="languagePreference"
                      [value]="lp.key"
                      [(ngModel)]="model.languagePreference"
                      required
                    />
                    <span>{{ lp.labelKey | translate }}</span>
                  </label>
                }
              </div>
              @if (gsForm.submitted && !model.languagePreference) {
                <span class="mk-form-error">{{ 'get_started.form.required' | translate }}</span>
              }
            </div>

            <!-- Notes -->
            <div class="mk-form-group mk-form-group--full">
              <label for="gs-notes">{{ 'get_started.form.notes' | translate }}</label>
              <textarea
                id="gs-notes"
                name="notes"
                rows="3"
                [(ngModel)]="model.notes"
                [placeholder]="'get_started.form.notes_ph' | translate"
              ></textarea>
            </div>

            <!-- GDPR Consent -->
            <div class="mk-form-group mk-form-group--full" [class.has-error]="gsForm.submitted && !model.gdprConsent">
              <label class="mk-gs__consent">
                <input
                  type="checkbox"
                  name="gdprConsent"
                  [(ngModel)]="model.gdprConsent"
                  required
                />
                <span>{{ 'get_started.form.consent' | translate }}</span>
              </label>
              @if (gsForm.submitted && !model.gdprConsent) {
                <span class="mk-form-error">{{ 'get_started.form.consent_required' | translate }}</span>
              }
            </div>

            @if (submitError()) {
              <div class="mk-form-group mk-form-group--full">
                <div class="mk-gs__error-banner">{{ submitError() }}</div>
              </div>
            }

            <div class="mk-form-group mk-form-group--full">
              <button class="mk-btn mk-btn--primary mk-btn--block" type="submit" [disabled]="submitting()">
                @if (submitting()) {
                  <span class="mk-spinner" aria-hidden="true"></span>
                }
                {{ 'get_started.form.submit' | translate }}
              </button>
            </div>
          </form>

        } @else {
          <!-- Success state -->
          <div class="mk-gs__success">
            <div class="mk-gs__success-progress">
              <div class="mk-gs__progress-step">
                <span class="mk-gs__progress-num done">✓</span>
                <span>{{ 'get_started.progress.form' | translate }}</span>
              </div>
              <div class="mk-gs__progress-line done" aria-hidden="true"></div>
              <div class="mk-gs__progress-step active">
                <span class="mk-gs__progress-num">2</span>
                <span>{{ 'get_started.progress.success' | translate }}</span>
              </div>
            </div>
            <div class="mk-gs__success-card">
              <div class="mk-gs__success-icon">🎉</div>
              <h2>{{ 'get_started.success.title' | translate }}</h2>
              <p>{{ 'get_started.success.sub' | translate }}</p>
              @if (referenceNumber()) {
                <div class="mk-gs__success-ref">
                  <span class="mk-gs__success-ref-label">{{ 'get_started.success.ref' | translate }}</span>
                  <span class="mk-gs__success-ref-num">{{ referenceNumber() }}</span>
                </div>
              }
              <p class="mk-gs__success-next">{{ 'get_started.success.next' | translate }}</p>
            </div>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .mk-gs { padding-block-start: 5rem; }

    .mk-gs__header {
      padding-block: 4rem 3rem;
      text-align: center;
      background: var(--clr-surface);
      border-block-end: 1px solid var(--clr-border);
    }

    .mk-label {
      display: inline-block;
      font-size: 0.75rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      color: var(--clr-accent-light);
      margin-block-end: 0.875rem;
    }

    .mk-gs__title {
      font-size: clamp(2rem, 4vw, 3rem);
      font-weight: 800;
      letter-spacing: -0.03em;
      color: var(--clr-text);
      margin-block-end: 0.875rem;
    }

    .mk-gs__sub {
      font-size: 1.0625rem;
      color: var(--clr-muted);
      max-inline-size: 52ch;
      margin-inline: auto;
      line-height: 1.7;
      margin-block-end: 2.5rem;
    }

    /* Progress indicator */
    .mk-gs__progress {
      display: inline-flex;
      align-items: center;
      gap: 0.75rem;
    }

    .mk-gs__progress-step {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.875rem;
      color: var(--clr-muted);
    }

    .mk-gs__progress-step.active {
      color: var(--clr-text);
      font-weight: 600;
    }

    .mk-gs__progress-num {
      display: flex;
      align-items: center;
      justify-content: center;
      inline-size: 28px;
      block-size: 28px;
      border-radius: 50%;
      background: var(--clr-surface-2);
      border: 1px solid var(--clr-border-2);
      font-size: 0.8125rem;
      font-weight: 700;
    }

    .mk-gs__progress-step.active .mk-gs__progress-num {
      background: var(--clr-accent);
      border-color: var(--clr-accent);
      color: var(--clr-white);
    }

    .mk-gs__progress-num.done {
      background: var(--clr-success);
      border-color: var(--clr-success);
      color: var(--clr-white);
    }

    .mk-gs__progress-line {
      inline-size: 60px;
      block-size: 1px;
      background: var(--clr-border-2);
    }

    .mk-gs__progress-line.done {
      background: var(--clr-success);
    }

    /* Body / Form */
    .mk-section-inner {
      max-inline-size: 1280px;
      margin-inline: auto;
      padding-inline: 1.5rem;
    }

    .mk-gs__body {
      padding-block: 4rem 6rem;
    }

    .mk-gs__form {
      max-inline-size: 720px;
      margin-inline: auto;
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .mk-gs__form-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 1.25rem;
    }

    @media (min-width: 48rem) {
      .mk-gs__form-grid { grid-template-columns: repeat(2, 1fr); }
    }

    .mk-form-group {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .mk-form-group--full {
      grid-column: 1 / -1;
    }

    .mk-form-group label {
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--clr-text-2);
    }

    .mk-form-req { color: var(--clr-error); }

    .mk-form-group input,
    .mk-form-group textarea {
      background: var(--clr-surface);
      border: 1px solid var(--clr-border-2);
      border-radius: var(--radius-sm);
      padding: 0.75rem 1rem;
      font-size: 0.9375rem;
      color: var(--clr-text);
      font-family: inherit;
      transition: border-color var(--transition);
      inline-size: 100%;
    }

    .mk-form-group input:focus,
    .mk-form-group textarea:focus {
      outline: none;
      border-color: var(--clr-accent);
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
    }

    .mk-form-group.has-error input,
    .mk-form-group.has-error textarea {
      border-color: var(--clr-error);
    }

    .mk-form-error {
      font-size: 0.8125rem;
      color: var(--clr-error);
    }

    .mk-form-phone {
      display: flex;
      align-items: center;
      background: var(--clr-surface);
      border: 1px solid var(--clr-border-2);
      border-radius: var(--radius-sm);
      overflow: hidden;
      transition: border-color var(--transition);
    }

    .mk-form-phone:focus-within {
      border-color: var(--clr-accent);
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
    }

    .mk-form-phone__prefix {
      padding: 0.75rem 0.875rem;
      font-size: 0.9375rem;
      font-weight: 600;
      color: var(--clr-muted);
      border-inline-end: 1px solid var(--clr-border-2);
      background: var(--clr-surface-2);
      white-space: nowrap;
    }

    .mk-form-phone input {
      border: none !important;
      box-shadow: none !important;
      border-radius: 0 !important;
      flex: 1;
    }

    .mk-form-site-name {
      display: flex;
      align-items: center;
      background: var(--clr-surface);
      border: 1px solid var(--clr-border-2);
      border-radius: var(--radius-sm);
      overflow: hidden;
      transition: border-color var(--transition);
    }

    .mk-form-site-name:focus-within {
      border-color: var(--clr-accent);
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
    }

    .mk-form-site-name input {
      flex: 1;
      border: none !important;
      box-shadow: none !important;
      border-radius: 0 !important;
    }

    .mk-form-site-name__suffix {
      padding: 0.75rem 0.875rem;
      font-size: 0.875rem;
      color: var(--clr-muted-2);
      background: var(--clr-surface-2);
      border-inline-start: 1px solid var(--clr-border-2);
      white-space: nowrap;
    }

    /* Business type cards */
    .mk-gs__biz-types {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 0.75rem;
    }

    @media (min-width: 48rem) {
      .mk-gs__biz-types { grid-template-columns: repeat(4, 1fr); }
    }

    .mk-gs__biz-type {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.5rem;
      padding: 1.25rem 1rem;
      background: var(--clr-surface);
      border: 1px solid var(--clr-border-2);
      border-radius: var(--radius-md);
      cursor: pointer;
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--clr-muted);
      transition: all var(--transition);
    }

    .mk-gs__biz-type:hover {
      border-color: var(--clr-border);
      color: var(--clr-text-2);
    }

    .mk-gs__biz-type.selected {
      border-color: var(--clr-accent);
      background: rgba(37, 99, 235, 0.1);
      color: var(--clr-text);
    }

    .mk-gs__biz-type-icon { font-size: 1.5rem; }

    /* Language preference */
    .mk-gs__lang-options {
      display: flex;
      gap: 0.75rem;
      flex-wrap: wrap;
    }

    .mk-gs__lang-option {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.625rem 1.25rem;
      background: var(--clr-surface);
      border: 1px solid var(--clr-border-2);
      border-radius: var(--radius-sm);
      cursor: pointer;
      font-size: 0.9375rem;
      font-weight: 500;
      color: var(--clr-muted);
      transition: all var(--transition);
    }

    .mk-gs__lang-option input[type="radio"] {
      display: none;
    }

    .mk-gs__lang-option.selected,
    .mk-gs__lang-option:has(input:checked) {
      border-color: var(--clr-accent);
      background: rgba(37, 99, 235, 0.1);
      color: var(--clr-text);
    }

    .mk-gs__lang-option:hover {
      border-color: var(--clr-border);
      color: var(--clr-text-2);
    }

    textarea { resize: vertical; }

    /* Consent */
    .mk-gs__consent {
      display: flex;
      align-items: flex-start;
      gap: 0.75rem;
      cursor: pointer;
    }

    .mk-gs__consent input[type="checkbox"] {
      inline-size: 18px;
      block-size: 18px;
      flex-shrink: 0;
      margin-block-start: 0.1rem;
      accent-color: var(--clr-accent);
    }

    .mk-gs__consent span {
      font-size: 0.875rem;
      color: var(--clr-muted);
      line-height: 1.6;
    }

    .mk-gs__error-banner {
      padding: 0.875rem 1rem;
      background: rgba(239, 68, 68, 0.1);
      border: 1px solid rgba(239, 68, 68, 0.3);
      border-radius: var(--radius-sm);
      font-size: 0.9375rem;
      color: var(--clr-error-light);
    }

    /* Submit button */
    .mk-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      padding: 0.625rem 1.375rem;
      border-radius: var(--radius-sm);
      font-size: 0.9375rem;
      font-weight: 600;
      text-decoration: none;
      cursor: pointer;
      border: 1px solid transparent;
      transition: all var(--transition);
    }

    .mk-btn--block { inline-size: 100%; padding-block: 0.875rem; }

    .mk-btn--primary { background: var(--clr-accent); color: var(--clr-white); }
    .mk-btn--primary:hover:not(:disabled) {
      background: var(--clr-accent-dark);
    }
    .mk-btn--primary:disabled { opacity: 0.6; cursor: not-allowed; }

    .mk-btn--ghost {
      background: transparent;
      border-color: var(--clr-border-2);
      color: var(--clr-text-2);
    }

    .mk-spinner {
      inline-size: 16px;
      block-size: 16px;
      border: 2px solid rgba(255,255,255,0.3);
      border-block-start-color: var(--clr-white);
      border-radius: 50%;
      animation: spin 0.6s linear infinite;
    }

    @keyframes spin { to { transform: rotate(360deg); } }

    /* Success */
    .mk-gs__success {
      max-inline-size: 560px;
      margin-inline: auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2.5rem;
    }

    .mk-gs__success-progress {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .mk-gs__success-card {
      inline-size: 100%;
      text-align: center;
      padding: 3rem 2.5rem;
      background: var(--clr-surface);
      border: 1px solid var(--clr-border);
      border-radius: var(--radius-xl);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1rem;
    }

    .mk-gs__success-icon { font-size: 3rem; }

    .mk-gs__success-card h2 {
      font-size: 1.75rem;
      font-weight: 800;
      color: var(--clr-text);
    }

    .mk-gs__success-card p {
      font-size: 1rem;
      color: var(--clr-muted);
      line-height: 1.7;
      max-inline-size: 42ch;
    }

    .mk-gs__success-ref {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.875rem 1.5rem;
      background: var(--clr-surface-2);
      border: 1px solid var(--clr-border-2);
      border-radius: var(--radius-md);
    }

    .mk-gs__success-ref-label {
      font-size: 0.8125rem;
      color: var(--clr-muted);
    }

    .mk-gs__success-ref-num {
      font-size: 1rem;
      font-weight: 700;
      color: var(--clr-accent-light);
      font-variant-numeric: tabular-nums;
    }

    .mk-gs__success-next {
      font-size: 0.875rem;
      color: var(--clr-muted-2);
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GetStartedComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly leadsService = inject(LeadsService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly currentLang = signal<string>('en');
  readonly submitting = signal(false);
  readonly success = signal(false);
  readonly submitError = signal<string | null>(null);
  readonly referenceNumber = signal<string | null>(null);

  model: {
    businessOwnerName: string;
    email: string;
    phone: string;
    businessName: string;
    businessType: BusinessType | null;
    preferredWebsiteName?: string;
    languagePreference: LangPref | null;
    notes?: string;
    utmSource?: string;
    utmMedium?: string;
    utmCampaign?: string;
    gdprConsent: boolean;
  } = {
    businessOwnerName: '',
    email: '',
    phone: '',
    businessName: '',
    businessType: null,
    preferredWebsiteName: '',
    languagePreference: null,
    notes: '',
    gdprConsent: false,
  };

  readonly businessTypes: { key: BusinessType; icon: string; labelKey: string }[] = [
    { key: 'restaurant', icon: '🍽', labelKey: 'home.types.restaurant.name' },
    { key: 'retail', icon: '🛍', labelKey: 'home.types.retail.name' },
    { key: 'service', icon: '📅', labelKey: 'home.types.service.name' },
    { key: 'other', icon: '✦', labelKey: 'get_started.form.biz_type_other' },
  ];

  readonly langPrefs: { key: LangPref; labelKey: string }[] = [
    { key: 'ar', labelKey: 'get_started.form.lang_ar' },
    { key: 'en', labelKey: 'get_started.form.lang_en' },
    { key: 'both', labelKey: 'get_started.form.lang_both' },
  ];

  ngOnInit(): void {
    const lang = this.route.snapshot.paramMap.get('lang') ?? 'en';
    this.currentLang.set(lang === 'ar' ? 'ar' : 'en');

    if (isPlatformBrowser(this.platformId)) {
      const params = new URLSearchParams(window.location.search);
      this.model.utmSource = params.get('utm_source') ?? undefined;
      this.model.utmMedium = params.get('utm_medium') ?? undefined;
      this.model.utmCampaign = params.get('utm_campaign') ?? undefined;
    }
  }

  onSubmit(f: NgForm): void {
    // Additional validation for non-ngModel fields
    if (f.invalid || !this.model.businessType || !this.model.languagePreference || !this.model.gdprConsent) {
      return;
    }

    this.submitting.set(true);
    this.submitError.set(null);

    const payload: CreateLeadRequest = {
      businessOwnerName: this.model.businessOwnerName,
      email: this.model.email,
      phone: '+965' + this.model.phone,
      businessName: this.model.businessName,
      businessType: this.model.businessType,
      preferredWebsiteName: this.model.preferredWebsiteName || undefined,
      languagePreference: this.model.languagePreference,
      notes: this.model.notes || undefined,
      utmSource: this.model.utmSource,
      utmMedium: this.model.utmMedium,
      utmCampaign: this.model.utmCampaign,
      gdprConsent: this.model.gdprConsent,
    };

    this.leadsService.create(payload).subscribe({
      next: (res) => {
        this.submitting.set(false);
        this.referenceNumber.set(res.referenceNumber);
        this.success.set(true);
      },
      error: () => {
        this.submitting.set(false);
        this.submitError.set('An error occurred. Please try again.');
      },
    });
  }
}
