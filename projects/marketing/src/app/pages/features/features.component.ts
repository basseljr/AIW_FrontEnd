import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

type TabKey = 'all' | 'restaurant' | 'retail' | 'service';

interface Feature {
  icon: string;
  titleKey: string;
  descKey: string;
  bullets: string[];
  tabs: TabKey[];
}

@Component({
  selector: 'mk-features',
  standalone: true,
  imports: [RouterLink, TranslateModule],
  template: `
    <div class="mk-features">
      <!-- Page header -->
      <div class="mk-page-header">
        <div class="mk-section-inner">
          <div class="mk-label">{{ 'features.label' | translate }}</div>
          <h1 class="mk-page-header__title">{{ 'features.title' | translate }}</h1>
          <p class="mk-page-header__sub">{{ 'features.sub' | translate }}</p>
        </div>
      </div>

      <!-- Tab pills -->
      <div class="mk-features__tabs-wrap">
        <div class="mk-section-inner">
          <div class="mk-features__tabs" role="tablist">
            @for (tab of tabs; track tab.key) {
              <button
                class="mk-features__tab"
                role="tab"
                [class.active]="activeTab() === tab.key"
                [attr.aria-selected]="activeTab() === tab.key"
                (click)="activeTab.set(tab.key)"
                type="button">
                {{ tab.labelKey | translate }}
              </button>
            }
          </div>
        </div>
      </div>

      <!-- Feature sections -->
      <div class="mk-section-inner mk-features__grid-wrap">
        <div class="mk-features__grid">
          @for (feat of filteredFeatures(); track feat.titleKey) {
            <div class="mk-features__card">
              <div class="mk-features__card-icon">{{ feat.icon }}</div>
              <h3 class="mk-features__card-title">{{ feat.titleKey | translate }}</h3>
              <p class="mk-features__card-desc">{{ feat.descKey | translate }}</p>
              <ul class="mk-features__card-list">
                @for (b of feat.bullets; track b) {
                  <li>{{ b | translate }}</li>
                }
              </ul>
            </div>
          }
        </div>
      </div>

      <!-- Bottom CTA -->
      <div class="mk-features__cta-wrap">
        <div class="mk-section-inner">
          <div class="mk-features__cta">
            <h2>{{ 'features.cta.title' | translate }}</h2>
            <p>{{ 'features.cta.sub' | translate }}</p>
            <a class="mk-btn mk-btn--primary mk-btn--lg"
               [routerLink]="['/', currentLang(), 'get-started']">
              {{ 'features.cta.btn' | translate }}
              <svg class="arrow-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>
            </a>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .mk-features {
      padding-block-start: 5rem;
    }

    .mk-page-header {
      padding-block: 5rem 3rem;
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
    }

    .mk-section-inner {
      max-inline-size: 1280px;
      margin-inline: auto;
      padding-inline: 1.5rem;
    }

    .mk-features__tabs-wrap {
      padding-block: 2rem;
      border-block-end: 1px solid var(--clr-border);
      position: sticky;
      inset-block-start: 64px;
      z-index: 10;
      background: rgba(0, 0, 0, 0.85);
      backdrop-filter: blur(12px);
    }

    .mk-features__tabs {
      display: flex;
      gap: 0.5rem;
      overflow-x: auto;
      padding-block-end: 0.125rem;
    }

    .mk-features__tab {
      white-space: nowrap;
      padding: 0.5rem 1.25rem;
      border-radius: 999px;
      border: 1px solid var(--clr-border-2);
      background: none;
      color: var(--clr-muted);
      font-size: 0.9375rem;
      font-weight: 500;
      cursor: pointer;
      transition: all var(--transition);
      flex-shrink: 0;
    }

    .mk-features__tab.active,
    .mk-features__tab:hover {
      border-color: var(--clr-accent);
      color: var(--clr-text);
      background: rgba(37, 99, 235, 0.1);
    }

    .mk-features__grid-wrap {
      padding-block: 4rem;
    }

    .mk-features__grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 1.25rem;
    }

    @media (min-width: 48rem) {
      .mk-features__grid {
        grid-template-columns: repeat(2, 1fr);
      }
    }

    @media (min-width: 64rem) {
      .mk-features__grid {
        grid-template-columns: repeat(3, 1fr);
      }
    }

    .mk-features__card {
      padding: 2rem;
      background: var(--clr-surface);
      border: 1px solid var(--clr-border);
      border-radius: var(--radius-lg);
      transition: border-color var(--transition), transform var(--transition);
    }

    .mk-features__card:hover {
      border-color: var(--clr-border-2);
      transform: translateY(-2px);
    }

    .mk-features__card-icon {
      font-size: 1.75rem;
      margin-block-end: 1rem;
    }

    .mk-features__card-title {
      font-size: 1.0625rem;
      font-weight: 700;
      color: var(--clr-text);
      margin-block-end: 0.5rem;
    }

    .mk-features__card-desc {
      font-size: 0.9375rem;
      color: var(--clr-muted);
      line-height: 1.6;
      margin-block-end: 1.25rem;
    }

    .mk-features__card-list {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .mk-features__card-list li {
      font-size: 0.875rem;
      color: var(--clr-text-2);
      padding-inline-start: 1.25rem;
      position: relative;
    }

    .mk-features__card-list li::before {
      content: '';
      position: absolute;
      inset-inline-start: 0;
      inset-block-start: 0.45em;
      inline-size: 6px;
      block-size: 6px;
      border-radius: 50%;
      background: var(--clr-accent);
    }

    .mk-features__cta-wrap {
      padding-block: 5rem 6rem;
      border-block-start: 1px solid var(--clr-border);
      background: var(--clr-surface);
    }

    .mk-features__cta {
      text-align: center;
      max-inline-size: 600px;
      margin-inline: auto;
    }

    .mk-features__cta h2 {
      font-size: clamp(1.75rem, 3vw, 2.5rem);
      font-weight: 800;
      letter-spacing: -0.03em;
      color: var(--clr-text);
      margin-block-end: 0.875rem;
    }

    .mk-features__cta p {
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
      cursor: pointer;
      transition: all var(--transition);
      border: 1px solid transparent;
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
export class FeaturesComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);

  readonly currentLang = signal<string>('en');
  readonly activeTab = signal<TabKey>('all');

  readonly tabs: { key: TabKey; labelKey: string }[] = [
    { key: 'all', labelKey: 'features.tabs.all' },
    { key: 'restaurant', labelKey: 'features.tabs.restaurant' },
    { key: 'retail', labelKey: 'features.tabs.retail' },
    { key: 'service', labelKey: 'features.tabs.service' },
  ];

  readonly allFeatures: Feature[] = [
    { icon: '🌐', titleKey: 'features.list.storefront.title', descKey: 'features.list.storefront.desc', bullets: ['features.list.storefront.b1', 'features.list.storefront.b2', 'features.list.storefront.b3'], tabs: ['all', 'restaurant', 'retail', 'service'] },
    { icon: '📦', titleKey: 'features.list.catalog.title', descKey: 'features.list.catalog.desc', bullets: ['features.list.catalog.b1', 'features.list.catalog.b2', 'features.list.catalog.b3'], tabs: ['all', 'restaurant', 'retail'] },
    { icon: '💳', titleKey: 'features.list.payments.title', descKey: 'features.list.payments.desc', bullets: ['features.list.payments.b1', 'features.list.payments.b2', 'features.list.payments.b3'], tabs: ['all', 'restaurant', 'retail', 'service'] },
    { icon: '📊', titleKey: 'features.list.analytics.title', descKey: 'features.list.analytics.desc', bullets: ['features.list.analytics.b1', 'features.list.analytics.b2', 'features.list.analytics.b3'], tabs: ['all', 'restaurant', 'retail', 'service'] },
    { icon: '🌍', titleKey: 'features.list.bilingual.title', descKey: 'features.list.bilingual.desc', bullets: ['features.list.bilingual.b1', 'features.list.bilingual.b2', 'features.list.bilingual.b3'], tabs: ['all', 'restaurant', 'retail', 'service'] },
    { icon: '🍽', titleKey: 'features.list.kds.title', descKey: 'features.list.kds.desc', bullets: ['features.list.kds.b1', 'features.list.kds.b2', 'features.list.kds.b3'], tabs: ['all', 'restaurant'] },
    { icon: '📅', titleKey: 'features.list.booking.title', descKey: 'features.list.booking.desc', bullets: ['features.list.booking.b1', 'features.list.booking.b2', 'features.list.booking.b3'], tabs: ['all', 'service'] },
    { icon: '🏷', titleKey: 'features.list.loyalty.title', descKey: 'features.list.loyalty.desc', bullets: ['features.list.loyalty.b1', 'features.list.loyalty.b2', 'features.list.loyalty.b3'], tabs: ['all', 'restaurant', 'retail'] },
    { icon: '📱', titleKey: 'features.list.mobile.title', descKey: 'features.list.mobile.desc', bullets: ['features.list.mobile.b1', 'features.list.mobile.b2', 'features.list.mobile.b3'], tabs: ['all', 'restaurant', 'retail', 'service'] },
  ];

  filteredFeatures(): Feature[] {
    const tab = this.activeTab();
    if (tab === 'all') return this.allFeatures;
    return this.allFeatures.filter(f => f.tabs.includes(tab));
  }

  ngOnInit(): void {
    const lang = this.route.snapshot.paramMap.get('lang') ?? 'en';
    this.currentLang.set(lang === 'ar' ? 'ar' : 'en');
  }
}
