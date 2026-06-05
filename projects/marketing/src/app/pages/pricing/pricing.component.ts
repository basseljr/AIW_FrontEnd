import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
  computed,
} from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

interface Plan {
  key: string;
  nameKey: string;
  descKey: string;
  monthlyPrice: number;
  featured: boolean;
  featuresKeys: string[];
}

@Component({
  selector: 'mk-pricing',
  standalone: true,
  imports: [RouterLink, TranslateModule],
  template: `
    <div class="mk-pricing">
      <!-- Header -->
      <div class="mk-page-header">
        <div class="mk-section-inner">
          <div class="mk-label">{{ 'pricing.label' | translate }}</div>
          <h1 class="mk-page-header__title">{{ 'pricing.title' | translate }}</h1>
          <p class="mk-page-header__sub">{{ 'pricing.sub' | translate }}</p>

          <!-- Billing toggle -->
          <div class="mk-pricing__billing-toggle">
            <span [class.active]="!annual()">{{ 'pricing.monthly' | translate }}</span>
            <button class="mk-pricing__toggle-btn" (click)="annual.set(!annual())" type="button"
              [attr.aria-pressed]="annual()">
              <span class="mk-pricing__toggle-thumb" [class.annual]="annual()"></span>
            </button>
            <span [class.active]="annual()">
              {{ 'pricing.annual' | translate }}
              <span class="mk-pricing__save-badge">{{ 'pricing.save' | translate }}</span>
            </span>
          </div>
        </div>
      </div>

      <!-- Model cards -->
      <section class="mk-section">
        <div class="mk-section-inner">
          <h2 class="mk-pricing__section-title">{{ 'pricing.models.title' | translate }}</h2>
          <div class="mk-pricing__models">
            <div class="mk-pricing__model-card">
              <div class="mk-pricing__model-icon">📋</div>
              <h3>{{ 'pricing.models.subscription.name' | translate }}</h3>
              <p>{{ 'pricing.models.subscription.desc' | translate }}</p>
            </div>
            <div class="mk-pricing__model-card mk-pricing__model-card--alt">
              <div class="mk-pricing__model-icon">💰</div>
              <h3>{{ 'pricing.models.commission.name' | translate }}</h3>
              <p>{{ 'pricing.models.commission.desc' | translate }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Plans -->
      <section class="mk-section mk-pricing__plans-section">
        <div class="mk-section-inner">
          <h2 class="mk-pricing__section-title">{{ 'pricing.plans.title' | translate }}</h2>
          <div class="mk-pricing__plans">
            @for (plan of plans; track plan.key) {
              <div class="mk-pricing__plan" [class.featured]="plan.featured">
                @if (plan.featured) {
                  <div class="mk-pricing__plan-badge">{{ 'pricing.popular' | translate }}</div>
                }
                <h3 class="mk-pricing__plan-name">{{ plan.nameKey | translate }}</h3>
                <p class="mk-pricing__plan-desc">{{ plan.descKey | translate }}</p>
                <div class="mk-pricing__plan-price">
                  <span class="mk-pricing__plan-currency">KWD</span>
                  <span class="mk-pricing__plan-amount">{{ getPlanPrice(plan) }}</span>
                  <span class="mk-pricing__plan-period">/ {{ 'pricing.mo' | translate }}</span>
                </div>
                @if (annual()) {
                  <div class="mk-pricing__plan-billed">
                    {{ 'pricing.billed_annually' | translate }}
                  </div>
                }
                <a class="mk-pricing__plan-cta"
                   [class.primary]="plan.featured"
                   [routerLink]="['/', currentLang(), 'get-started']">
                  {{ 'pricing.get_started' | translate }}
                </a>
                <ul class="mk-pricing__plan-features">
                  @for (fk of plan.featuresKeys; track fk) {
                    <li>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>
                      {{ fk | translate }}
                    </li>
                  }
                </ul>
              </div>
            }
          </div>
        </div>
      </section>

      <!-- Comparison table -->
      <section class="mk-section">
        <div class="mk-section-inner">
          <h2 class="mk-pricing__section-title">{{ 'pricing.compare.title' | translate }}</h2>
          <div class="mk-pricing__table-wrap">
            <table class="mk-pricing__table">
              <thead>
                <tr>
                  <th>{{ 'pricing.compare.feature' | translate }}</th>
                  <th>{{ 'pricing.plans.basic.name' | translate }}</th>
                  <th class="featured-col">{{ 'pricing.plans.pro.name' | translate }}</th>
                  <th>{{ 'pricing.plans.enterprise.name' | translate }}</th>
                </tr>
              </thead>
              <tbody>
                @for (row of compareRows; track row.featureKey) {
                  <tr>
                    <td>{{ row.featureKey | translate }}</td>
                    <td>{{ row.basic }}</td>
                    <td class="featured-col">{{ row.pro }}</td>
                    <td>{{ row.enterprise }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- Commission section -->
      <section class="mk-section mk-pricing__commission-section">
        <div class="mk-section-inner">
          <div class="mk-pricing__commission">
            <div class="mk-pricing__commission-icon">💰</div>
            <h2>{{ 'pricing.commission_model.title' | translate }}</h2>
            <p>{{ 'pricing.commission_model.desc' | translate }}</p>
            <div class="mk-pricing__commission-rate">
              <span class="mk-pricing__commission-pct">3%</span>
              <span class="mk-pricing__commission-label">{{ 'pricing.commission_model.label' | translate }}</span>
            </div>
          </div>
        </div>
      </section>

      <!-- FAQ -->
      <section class="mk-section">
        <div class="mk-section-inner">
          <h2 class="mk-pricing__section-title">{{ 'pricing.faq.title' | translate }}</h2>
          <div class="mk-pricing__faq">
            @for (faq of faqs; track faq.qKey; let i = $index) {
              <div class="mk-pricing__faq-item" [class.open]="openFaq() === i">
                <button class="mk-pricing__faq-q" (click)="toggleFaq(i)" type="button">
                  {{ faq.qKey | translate }}
                  <svg class="mk-pricing__faq-arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>
                </button>
                @if (openFaq() === i) {
                  <div class="mk-pricing__faq-a">{{ faq.aKey | translate }}</div>
                }
              </div>
            }
          </div>
        </div>
      </section>

      <!-- CTA -->
      <section class="mk-section mk-pricing__cta-section">
        <div class="mk-section-inner">
          <div class="mk-pricing__cta">
            <h2>{{ 'pricing.cta.title' | translate }}</h2>
            <p>{{ 'pricing.cta.sub' | translate }}</p>
            <a class="mk-btn mk-btn--primary mk-btn--lg"
               [routerLink]="['/', currentLang(), 'get-started']">
              {{ 'pricing.cta.btn' | translate }}
            </a>
          </div>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .mk-pricing { padding-block-start: 5rem; }

    .mk-page-header {
      padding-block: 5rem 3.5rem;
      text-align: center;
      border-block-end: 1px solid var(--clr-border);
      background: var(--clr-surface);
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
      margin-block-end: 2rem;
    }

    .mk-section-inner {
      max-inline-size: 1280px;
      margin-inline: auto;
      padding-inline: 1.5rem;
    }

    .mk-section { padding-block: 4rem; }

    .mk-pricing__billing-toggle {
      display: inline-flex;
      align-items: center;
      gap: 0.75rem;
      font-size: 0.9375rem;
      color: var(--clr-muted);
    }

    .mk-pricing__billing-toggle span.active { color: var(--clr-text); font-weight: 600; }

    .mk-pricing__toggle-btn {
      inline-size: 44px;
      block-size: 24px;
      border-radius: 999px;
      background: var(--clr-border-2);
      border: none;
      cursor: pointer;
      position: relative;
      transition: background var(--transition);
    }

    .mk-pricing__toggle-btn[aria-pressed="true"] {
      background: var(--clr-accent);
    }

    .mk-pricing__toggle-thumb {
      position: absolute;
      inset-block-start: 3px;
      inset-inline-start: 3px;
      inline-size: 18px;
      block-size: 18px;
      border-radius: 50%;
      background: var(--clr-white);
      transition: transform var(--transition);
    }

    .mk-pricing__toggle-thumb.annual {
      transform: translateX(20px);
    }

    .mk-pricing__save-badge {
      display: inline-block;
      padding: 0.1rem 0.5rem;
      border-radius: 999px;
      background: rgba(16, 185, 129, 0.15);
      color: var(--clr-success);
      font-size: 0.75rem;
      font-weight: 700;
      margin-inline-start: 0.35rem;
    }

    .mk-pricing__section-title {
      font-size: clamp(1.5rem, 3vw, 2.25rem);
      font-weight: 800;
      letter-spacing: -0.03em;
      color: var(--clr-text);
      text-align: center;
      margin-block-end: 2.5rem;
    }

    .mk-pricing__models {
      display: grid;
      grid-template-columns: 1fr;
      gap: 1.25rem;
      max-inline-size: 700px;
      margin-inline: auto;
    }

    @media (min-width: 48rem) {
      .mk-pricing__models { grid-template-columns: repeat(2, 1fr); }
    }

    .mk-pricing__model-card {
      padding: 2rem;
      border: 1px solid var(--clr-border);
      border-radius: var(--radius-lg);
      background: var(--clr-surface);
      text-align: center;
    }

    .mk-pricing__model-card--alt {
      border-color: rgba(37, 99, 235, 0.3);
      background: linear-gradient(135deg, rgba(37,99,235,0.07) 0%, var(--clr-surface) 100%);
    }

    .mk-pricing__model-icon { font-size: 2rem; margin-block-end: 0.875rem; }

    .mk-pricing__model-card h3 {
      font-size: 1.125rem;
      font-weight: 700;
      color: var(--clr-text);
      margin-block-end: 0.5rem;
    }

    .mk-pricing__model-card p {
      font-size: 0.9375rem;
      color: var(--clr-muted);
      line-height: 1.6;
    }

    .mk-pricing__plans-section { background: var(--clr-surface); border-block: 1px solid var(--clr-border); }

    .mk-pricing__plans {
      display: grid;
      grid-template-columns: 1fr;
      gap: 1.25rem;
      align-items: start;
    }

    @media (min-width: 48rem) {
      .mk-pricing__plans { grid-template-columns: repeat(3, 1fr); }
    }

    .mk-pricing__plan {
      padding: 2rem;
      border: 1px solid var(--clr-border);
      border-radius: var(--radius-lg);
      background: var(--clr-surface-2);
      position: relative;
    }

    .mk-pricing__plan.featured {
      border-color: var(--clr-accent);
      background: linear-gradient(135deg, rgba(37,99,235,0.1) 0%, var(--clr-surface-2) 100%);
      box-shadow: 0 0 0 1px rgba(37,99,235,0.2), var(--shadow-md);
    }

    .mk-pricing__plan-badge {
      position: absolute;
      inset-block-start: -12px;
      inset-inline-start: 50%;
      transform: translateX(-50%);
      background: var(--clr-accent);
      color: var(--clr-white);
      font-size: 0.75rem;
      font-weight: 700;
      padding: 0.2rem 0.75rem;
      border-radius: 999px;
      white-space: nowrap;
    }

    .mk-pricing__plan-name {
      font-size: 1.125rem;
      font-weight: 700;
      color: var(--clr-text);
      margin-block-end: 0.375rem;
    }

    .mk-pricing__plan-desc {
      font-size: 0.875rem;
      color: var(--clr-muted);
      margin-block-end: 1.5rem;
    }

    .mk-pricing__plan-price {
      display: flex;
      align-items: baseline;
      gap: 0.25rem;
      margin-block-end: 0.375rem;
    }

    .mk-pricing__plan-currency {
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--clr-muted);
    }

    .mk-pricing__plan-amount {
      font-size: 2.75rem;
      font-weight: 900;
      color: var(--clr-text);
      letter-spacing: -0.04em;
    }

    .mk-pricing__plan-period {
      font-size: 0.875rem;
      color: var(--clr-muted);
    }

    .mk-pricing__plan-billed {
      font-size: 0.8125rem;
      color: var(--clr-success);
      margin-block-end: 1.25rem;
    }

    .mk-pricing__plan-cta {
      display: block;
      text-align: center;
      padding: 0.75rem;
      border-radius: var(--radius-sm);
      font-size: 0.9375rem;
      font-weight: 600;
      text-decoration: none;
      border: 1px solid var(--clr-border-2);
      color: var(--clr-text);
      margin-block: 1.5rem;
      transition: all var(--transition);
    }

    .mk-pricing__plan-cta:hover {
      border-color: var(--clr-accent);
      background: rgba(37,99,235,0.08);
    }

    .mk-pricing__plan-cta.primary {
      background: var(--clr-accent);
      border-color: transparent;
      color: var(--clr-white);
    }

    .mk-pricing__plan-cta.primary:hover {
      background: var(--clr-accent-dark);
    }

    .mk-pricing__plan-features {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 0.625rem;
    }

    .mk-pricing__plan-features li {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.875rem;
      color: var(--clr-text-2);
    }

    .mk-pricing__plan-features li svg {
      color: var(--clr-success);
      flex-shrink: 0;
    }

    /* Table */
    .mk-pricing__table-wrap {
      overflow-x: auto;
      border-radius: var(--radius-lg);
      border: 1px solid var(--clr-border);
    }

    .mk-pricing__table {
      inline-size: 100%;
      border-collapse: collapse;
      font-size: 0.9375rem;
    }

    .mk-pricing__table th,
    .mk-pricing__table td {
      padding: 0.875rem 1.25rem;
      text-align: start;
      border-block-end: 1px solid var(--clr-border);
      color: var(--clr-text-2);
    }

    .mk-pricing__table th {
      background: var(--clr-surface-2);
      font-weight: 700;
      color: var(--clr-text);
    }

    .mk-pricing__table .featured-col {
      background: rgba(37,99,235,0.05);
      color: var(--clr-accent-light);
    }

    .mk-pricing__table th.featured-col {
      color: var(--clr-accent-light);
    }

    /* Commission */
    .mk-pricing__commission-section { background: var(--clr-surface); border-block: 1px solid var(--clr-border); }

    .mk-pricing__commission {
      text-align: center;
      max-inline-size: 560px;
      margin-inline: auto;
    }

    .mk-pricing__commission-icon { font-size: 2.5rem; margin-block-end: 1rem; }

    .mk-pricing__commission h2 {
      font-size: clamp(1.5rem, 3vw, 2.25rem);
      font-weight: 800;
      letter-spacing: -0.03em;
      color: var(--clr-text);
      margin-block-end: 0.875rem;
    }

    .mk-pricing__commission p {
      font-size: 1rem;
      color: var(--clr-muted);
      line-height: 1.7;
      margin-block-end: 2rem;
    }

    .mk-pricing__commission-rate {
      display: flex;
      align-items: baseline;
      justify-content: center;
      gap: 0.5rem;
    }

    .mk-pricing__commission-pct {
      font-size: 4rem;
      font-weight: 900;
      letter-spacing: -0.04em;
      background: linear-gradient(135deg, var(--clr-accent-light), var(--clr-accent));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .mk-pricing__commission-label {
      font-size: 1.0625rem;
      color: var(--clr-muted);
    }

    /* FAQ */
    .mk-pricing__faq {
      max-inline-size: 720px;
      margin-inline: auto;
      display: flex;
      flex-direction: column;
      gap: 0;
      border: 1px solid var(--clr-border);
      border-radius: var(--radius-lg);
      overflow: hidden;
    }

    .mk-pricing__faq-item {
      border-block-end: 1px solid var(--clr-border);
    }

    .mk-pricing__faq-item:last-child { border-block-end: none; }

    .mk-pricing__faq-q {
      inline-size: 100%;
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1.25rem 1.5rem;
      background: var(--clr-surface);
      border: none;
      cursor: pointer;
      font-size: 0.9375rem;
      font-weight: 600;
      color: var(--clr-text);
      text-align: start;
      transition: background var(--transition);
    }

    .mk-pricing__faq-q:hover { background: var(--clr-surface-2); }

    .mk-pricing__faq-arrow {
      flex-shrink: 0;
      transition: transform 0.25s ease;
    }

    .mk-pricing__faq-item.open .mk-pricing__faq-arrow {
      transform: rotate(180deg);
    }

    .mk-pricing__faq-a {
      padding: 0 1.5rem 1.25rem;
      font-size: 0.9375rem;
      color: var(--clr-muted);
      line-height: 1.7;
      background: var(--clr-surface);
    }

    .mk-pricing__cta-section { padding-block: 5rem 6rem; }

    .mk-pricing__cta {
      text-align: center;
      max-inline-size: 560px;
      margin-inline: auto;
    }

    .mk-pricing__cta h2 {
      font-size: clamp(1.75rem, 3vw, 2.5rem);
      font-weight: 800;
      letter-spacing: -0.03em;
      color: var(--clr-text);
      margin-block-end: 0.875rem;
    }

    .mk-pricing__cta p {
      font-size: 1.0625rem;
      color: var(--clr-muted);
      line-height: 1.7;
      margin-block-end: 2rem;
    }

    .mk-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.625rem 1.375rem;
      border-radius: var(--radius-sm);
      font-size: 0.9375rem;
      font-weight: 600;
      text-decoration: none;
      border: 1px solid transparent;
      transition: all var(--transition);
    }

    .mk-btn--lg { padding: 0.875rem 1.75rem; font-size: 1rem; }

    .mk-btn--primary {
      background: var(--clr-accent);
      color: var(--clr-white);
    }

    .mk-btn--primary:hover {
      background: var(--clr-accent-dark);
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(37, 99, 235, 0.35);
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PricingComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);

  readonly currentLang = signal<string>('en');
  readonly annual = signal(false);
  readonly openFaq = signal<number | null>(null);

  readonly plans: Plan[] = [
    {
      key: 'basic',
      nameKey: 'pricing.plans.basic.name',
      descKey: 'pricing.plans.basic.desc',
      monthlyPrice: 29,
      featured: false,
      featuresKeys: [
        'pricing.plans.basic.f1',
        'pricing.plans.basic.f2',
        'pricing.plans.basic.f3',
        'pricing.plans.basic.f4',
        'pricing.plans.basic.f5',
      ],
    },
    {
      key: 'pro',
      nameKey: 'pricing.plans.pro.name',
      descKey: 'pricing.plans.pro.desc',
      monthlyPrice: 59,
      featured: true,
      featuresKeys: [
        'pricing.plans.pro.f1',
        'pricing.plans.pro.f2',
        'pricing.plans.pro.f3',
        'pricing.plans.pro.f4',
        'pricing.plans.pro.f5',
        'pricing.plans.pro.f6',
      ],
    },
    {
      key: 'enterprise',
      nameKey: 'pricing.plans.enterprise.name',
      descKey: 'pricing.plans.enterprise.desc',
      monthlyPrice: 119,
      featured: false,
      featuresKeys: [
        'pricing.plans.enterprise.f1',
        'pricing.plans.enterprise.f2',
        'pricing.plans.enterprise.f3',
        'pricing.plans.enterprise.f4',
        'pricing.plans.enterprise.f5',
        'pricing.plans.enterprise.f6',
      ],
    },
  ];

  readonly compareRows = [
    { featureKey: 'pricing.compare.products', basic: '50', pro: '500', enterprise: 'pricing.compare.unlimited' },
    { featureKey: 'pricing.compare.orders', basic: '200/mo', pro: '2000/mo', enterprise: 'pricing.compare.unlimited' },
    { featureKey: 'pricing.compare.staff', basic: '2', pro: '10', enterprise: 'pricing.compare.unlimited' },
    { featureKey: 'pricing.compare.analytics', basic: '—', pro: '✓', enterprise: '✓' },
    { featureKey: 'pricing.compare.custom_domain', basic: '—', pro: '✓', enterprise: '✓' },
    { featureKey: 'pricing.compare.priority_support', basic: '—', pro: '—', enterprise: '✓' },
  ];

  readonly faqs = [
    { qKey: 'pricing.faq.q1', aKey: 'pricing.faq.a1' },
    { qKey: 'pricing.faq.q2', aKey: 'pricing.faq.a2' },
    { qKey: 'pricing.faq.q3', aKey: 'pricing.faq.a3' },
    { qKey: 'pricing.faq.q4', aKey: 'pricing.faq.a4' },
    { qKey: 'pricing.faq.q5', aKey: 'pricing.faq.a5' },
  ];

  getPlanPrice(plan: Plan): number {
    if (this.annual()) {
      return Math.round(plan.monthlyPrice * 0.8);
    }
    return plan.monthlyPrice;
  }

  toggleFaq(i: number): void {
    this.openFaq.set(this.openFaq() === i ? null : i);
  }

  ngOnInit(): void {
    const lang = this.route.snapshot.paramMap.get('lang') ?? 'en';
    this.currentLang.set(lang === 'ar' ? 'ar' : 'en');
  }
}
