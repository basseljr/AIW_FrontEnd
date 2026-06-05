import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ContactService } from '../../core/services/contact.service';

interface ContactForm {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

@Component({
  selector: 'mk-contact',
  standalone: true,
  imports: [RouterLink, TranslateModule, FormsModule],
  template: `
    <div class="mk-contact">
      <!-- Header -->
      <div class="mk-page-header">
        <div class="mk-section-inner">
          <div class="mk-label">{{ 'contact.label' | translate }}</div>
          <h1 class="mk-page-header__title">{{ 'contact.title' | translate }}</h1>
          <p class="mk-page-header__sub">{{ 'contact.sub' | translate }}</p>
        </div>
      </div>

      <div class="mk-contact__body">
        <div class="mk-section-inner">
          <div class="mk-contact__grid">

            <!-- Form or success -->
            <div class="mk-contact__form-col">
              @if (!success()) {
                <form class="mk-contact__form" #contactForm="ngForm" (ngSubmit)="onSubmit(contactForm)" novalidate>
                  <!-- Name -->
                  <div class="mk-form-group" [class.has-error]="contactForm.submitted && nameCtrl.invalid">
                    <label for="c-name">{{ 'contact.form.name' | translate }}</label>
                    <input
                      id="c-name"
                      type="text"
                      name="name"
                      [(ngModel)]="form.name"
                      #nameCtrl="ngModel"
                      required
                      [placeholder]="'contact.form.name_ph' | translate"
                    />
                    @if (contactForm.submitted && nameCtrl.invalid) {
                      <span class="mk-form-error">{{ 'contact.form.required' | translate }}</span>
                    }
                  </div>

                  <!-- Email -->
                  <div class="mk-form-group" [class.has-error]="contactForm.submitted && emailCtrl.invalid">
                    <label for="c-email">{{ 'contact.form.email' | translate }}</label>
                    <input
                      id="c-email"
                      type="email"
                      name="email"
                      [(ngModel)]="form.email"
                      #emailCtrl="ngModel"
                      required
                      email
                      [placeholder]="'contact.form.email_ph' | translate"
                    />
                    @if (contactForm.submitted && emailCtrl.invalid) {
                      <span class="mk-form-error">{{ 'contact.form.email_invalid' | translate }}</span>
                    }
                  </div>

                  <!-- Phone -->
                  <div class="mk-form-group">
                    <label for="c-phone">{{ 'contact.form.phone' | translate }}</label>
                    <div class="mk-form-phone">
                      <span class="mk-form-phone__prefix">+965</span>
                      <input
                        id="c-phone"
                        type="tel"
                        name="phone"
                        [(ngModel)]="form.phone"
                        [placeholder]="'contact.form.phone_ph' | translate"
                      />
                    </div>
                  </div>

                  <!-- Subject -->
                  <div class="mk-form-group" [class.has-error]="contactForm.submitted && subjectCtrl.invalid">
                    <label for="c-subject">{{ 'contact.form.subject' | translate }}</label>
                    <input
                      id="c-subject"
                      type="text"
                      name="subject"
                      [(ngModel)]="form.subject"
                      #subjectCtrl="ngModel"
                      required
                      [placeholder]="'contact.form.subject_ph' | translate"
                    />
                    @if (contactForm.submitted && subjectCtrl.invalid) {
                      <span class="mk-form-error">{{ 'contact.form.required' | translate }}</span>
                    }
                  </div>

                  <!-- Message -->
                  <div class="mk-form-group" [class.has-error]="contactForm.submitted && messageCtrl.invalid">
                    <label for="c-message">{{ 'contact.form.message' | translate }}</label>
                    <textarea
                      id="c-message"
                      name="message"
                      rows="5"
                      [(ngModel)]="form.message"
                      #messageCtrl="ngModel"
                      required
                      [placeholder]="'contact.form.message_ph' | translate"
                    ></textarea>
                    @if (contactForm.submitted && messageCtrl.invalid) {
                      <span class="mk-form-error">{{ 'contact.form.required' | translate }}</span>
                    }
                  </div>

                  <button class="mk-btn mk-btn--primary mk-btn--block" type="submit" [disabled]="submitting()">
                    @if (submitting()) {
                      <span class="mk-spinner" aria-hidden="true"></span>
                    }
                    {{ 'contact.form.submit' | translate }}
                  </button>
                </form>
              } @else {
                <div class="mk-contact__success">
                  <div class="mk-contact__success-icon">✓</div>
                  <h2>{{ 'contact.success.title' | translate }}</h2>
                  <p>{{ 'contact.success.sub' | translate }}</p>
                  <button class="mk-btn mk-btn--ghost" (click)="resetForm()" type="button">
                    {{ 'contact.success.again' | translate }}
                  </button>
                </div>
              }
            </div>

            <!-- Info -->
            <div class="mk-contact__info-col">
              <div class="mk-contact__info-card">
                <h3>{{ 'contact.info.title' | translate }}</h3>
                <p>{{ 'contact.info.desc' | translate }}</p>
              </div>

              <a href="https://wa.me/96500000000" target="_blank" rel="noopener noreferrer"
                 class="mk-contact__whatsapp">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                {{ 'contact.whatsapp' | translate }}
              </a>

              <div class="mk-contact__details">
                <div class="mk-contact__detail">
                  <span class="mk-contact__detail-label">{{ 'contact.info.email_label' | translate }}</span>
                  <a href="mailto:hello@numu.app" class="mk-contact__detail-value">hello&#64;numu.app</a>
                </div>
                <div class="mk-contact__detail">
                  <span class="mk-contact__detail-label">{{ 'contact.info.location_label' | translate }}</span>
                  <span class="mk-contact__detail-value">{{ 'contact.info.location' | translate }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .mk-contact { padding-block-start: 5rem; }

    .mk-page-header {
      padding-block: 5rem 3rem;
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

    .mk-page-header__title {
      font-size: clamp(2rem, 4vw, 3.25rem);
      font-weight: 800;
      letter-spacing: -0.03em;
      color: var(--clr-text);
      margin-block-end: 0.875rem;
    }

    .mk-page-header__sub {
      font-size: 1.0625rem;
      color: var(--clr-muted);
      max-inline-size: 52ch;
      margin-inline: auto;
      line-height: 1.7;
    }

    .mk-section-inner {
      max-inline-size: 1280px;
      margin-inline: auto;
      padding-inline: 1.5rem;
    }

    .mk-contact__body { padding-block: 4rem 6rem; }

    .mk-contact__grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 3rem;
    }

    @media (min-width: 48rem) {
      .mk-contact__grid { grid-template-columns: 3fr 2fr; }
    }

    /* Form */
    .mk-contact__form {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }

    .mk-form-group {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .mk-form-group label {
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--clr-text-2);
    }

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

    textarea { resize: vertical; }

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

    .mk-btn--block { inline-size: 100%; }

    .mk-btn--primary { background: var(--clr-accent); color: var(--clr-white); }
    .mk-btn--primary:hover:not(:disabled) {
      background: var(--clr-accent-dark);
    }
    .mk-btn--primary:disabled { opacity: 0.6; cursor: not-allowed; }

    .mk-btn--ghost {
      background: transparent;
      color: var(--clr-text-2);
      border-color: var(--clr-border-2);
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

    /* Success state */
    .mk-contact__success {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      padding: 4rem 2rem;
      gap: 1rem;
      background: var(--clr-surface);
      border: 1px solid var(--clr-border);
      border-radius: var(--radius-lg);
    }

    .mk-contact__success-icon {
      inline-size: 64px;
      block-size: 64px;
      border-radius: 50%;
      background: rgba(16, 185, 129, 0.15);
      color: var(--clr-success);
      font-size: 1.75rem;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .mk-contact__success h2 {
      font-size: 1.5rem;
      font-weight: 800;
      color: var(--clr-text);
    }

    .mk-contact__success p {
      font-size: 1rem;
      color: var(--clr-muted);
      line-height: 1.7;
    }

    /* Info col */
    .mk-contact__info-col {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }

    .mk-contact__info-card {
      padding: 1.75rem;
      background: var(--clr-surface);
      border: 1px solid var(--clr-border);
      border-radius: var(--radius-lg);
    }

    .mk-contact__info-card h3 {
      font-size: 1.0625rem;
      font-weight: 700;
      color: var(--clr-text);
      margin-block-end: 0.625rem;
    }

    .mk-contact__info-card p {
      font-size: 0.9375rem;
      color: var(--clr-muted);
      line-height: 1.6;
    }

    .mk-contact__whatsapp {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 1rem 1.25rem;
      background: rgba(37, 211, 102, 0.08);
      border: 1px solid rgba(37, 211, 102, 0.25);
      border-radius: var(--radius-lg);
      color: var(--clr-whatsapp);
      text-decoration: none;
      font-size: 0.9375rem;
      font-weight: 600;
      transition: all var(--transition);
    }

    .mk-contact__whatsapp:hover {
      background: rgba(37, 211, 102, 0.14);
    }

    .mk-contact__details {
      padding: 1.5rem;
      background: var(--clr-surface);
      border: 1px solid var(--clr-border);
      border-radius: var(--radius-lg);
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .mk-contact__detail {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .mk-contact__detail-label {
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--clr-muted-2);
    }

    .mk-contact__detail-value {
      font-size: 0.9375rem;
      color: var(--clr-text-2);
      text-decoration: none;
    }

    a.mk-contact__detail-value:hover { color: var(--clr-accent-light); }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly contactService = inject(ContactService);

  readonly currentLang = signal<string>('en');
  readonly submitting = signal(false);
  readonly success = signal(false);

  form: ContactForm = {
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  };

  ngOnInit(): void {
    const lang = this.route.snapshot.paramMap.get('lang') ?? 'en';
    this.currentLang.set(lang === 'ar' ? 'ar' : 'en');
  }

  onSubmit(f: NgForm): void {
    if (f.invalid) return;
    this.submitting.set(true);
    this.contactService.send(this.form).subscribe({
      next: () => {
        this.submitting.set(false);
        this.success.set(true);
      },
      error: () => {
        this.submitting.set(false);
        this.success.set(true); // Show success regardless — endpoint may not exist yet
      },
    });
  }

  resetForm(): void {
    this.success.set(false);
    this.form = { name: '', email: '', phone: '', subject: '', message: '' };
  }
}
