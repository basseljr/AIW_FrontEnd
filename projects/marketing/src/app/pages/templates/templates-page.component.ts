import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

type FilterKey = 'all' | 'restaurant' | 'retail' | 'service';

interface Template {
  key: string;
  type: FilterKey;
  nameKey: string;
  descKey: string;
  badgeKey: string;
  color: string;
}

@Component({
  selector: 'mk-templates-page',
  standalone: true,
  imports: [RouterLink, TranslateModule],
  template: `
    <div class="mk-templates">
      <!-- Header -->
      <div class="mk-page-header">
        <div class="mk-section-inner">
          <div class="mk-label">{{ 'templates.label' | translate }}</div>
          <h1 class="mk-page-header__title">{{ 'templates.title' | translate }}</h1>
          <p class="mk-page-header__sub">{{ 'templates.sub' | translate }}</p>
        </div>
      </div>

      <!-- Filters -->
      <div class="mk-templates__filters-wrap">
        <div class="mk-section-inner">
          <div class="mk-templates__filters">
            @for (f of filters; track f.key) {
              <button
                class="mk-templates__filter"
                [class.active]="activeFilter() === f.key"
                (click)="activeFilter.set(f.key)"
                type="button">
                {{ f.labelKey | translate }}
              </button>
            }
          </div>
        </div>
      </div>

      <!-- Grid -->
      <div class="mk-templates__grid-wrap">
        <div class="mk-section-inner">
          <div class="mk-templates__grid">
            @for (tpl of filteredTemplates(); track tpl.key) {
              <div class="mk-templates__card">
                <!-- Preview area -->
                <div class="mk-templates__card-preview" [style.--tpl-color]="tpl.color">
                  <div class="mk-templates__card-mockup">
                    <div class="mk-templates__mockup-nav"></div>
                    <div class="mk-templates__mockup-hero"></div>
                    <div class="mk-templates__mockup-cards">
                      <div></div><div></div><div></div>
                    </div>
                  </div>
                </div>
                <!-- Info -->
                <div class="mk-templates__card-body">
                  <div class="mk-templates__card-badge">{{ tpl.badgeKey | translate }}</div>
                  <h3 class="mk-templates__card-name">{{ tpl.nameKey | translate }}</h3>
                  <p class="mk-templates__card-desc">{{ tpl.descKey | translate }}</p>
                  <div class="mk-templates__card-actions">
                    <a class="mk-btn mk-btn--ghost mk-btn--sm" href="#">
                      {{ 'templates.preview' | translate }}
                    </a>
                    <a class="mk-btn mk-btn--primary mk-btn--sm"
                       [routerLink]="['/', currentLang(), 'get-started']">
                      {{ 'templates.use' | translate }}
                    </a>
                  </div>
                </div>
              </div>
            }
          </div>
        </div>
      </div>

      <!-- CTA -->
      <div class="mk-templates__cta-wrap">
        <div class="mk-section-inner">
          <div class="mk-templates__cta">
            <h2>{{ 'templates.cta.title' | translate }}</h2>
            <p>{{ 'templates.cta.sub' | translate }}</p>
            <a class="mk-btn mk-btn--primary mk-btn--lg"
               [routerLink]="['/', currentLang(), 'get-started']">
              {{ 'templates.cta.btn' | translate }}
            </a>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .mk-templates { padding-block-start: 5rem; }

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

    .mk-templates__filters-wrap {
      padding-block: 2rem;
      border-block-end: 1px solid var(--clr-border);
    }

    .mk-templates__filters {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
    }

    .mk-templates__filter {
      padding: 0.5rem 1.25rem;
      border-radius: 999px;
      border: 1px solid var(--clr-border-2);
      background: none;
      color: var(--clr-muted);
      font-size: 0.9375rem;
      font-weight: 500;
      cursor: pointer;
      transition: all var(--transition);
    }

    .mk-templates__filter.active,
    .mk-templates__filter:hover {
      border-color: var(--clr-accent);
      color: var(--clr-text);
      background: rgba(37, 99, 235, 0.1);
    }

    .mk-templates__grid-wrap { padding-block: 4rem; }

    .mk-templates__grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 2rem;
    }

    @media (min-width: 48rem) {
      .mk-templates__grid { grid-template-columns: repeat(2, 1fr); }
    }

    @media (min-width: 64rem) {
      .mk-templates__grid { grid-template-columns: repeat(3, 1fr); }
    }

    .mk-templates__card {
      border: 1px solid var(--clr-border);
      border-radius: var(--radius-lg);
      background: var(--clr-surface);
      overflow: hidden;
      transition: border-color var(--transition), transform var(--transition);
    }

    .mk-templates__card:hover {
      border-color: var(--clr-border-2);
      transform: translateY(-3px);
    }

    .mk-templates__card-preview {
      block-size: 200px;
      background: color-mix(in srgb, var(--tpl-color, var(--clr-surface-2)) 12%, var(--clr-surface-2));
      border-block-end: 1px solid var(--clr-border);
      padding: 1.25rem;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .mk-templates__card-mockup {
      inline-size: 100%;
      max-inline-size: 260px;
    }

    .mk-templates__mockup-nav {
      block-size: 28px;
      border-radius: 6px 6px 0 0;
      background: var(--clr-surface-2);
      border: 1px solid var(--clr-border);
      margin-block-end: 0.5rem;
    }

    .mk-templates__mockup-hero {
      block-size: 60px;
      border-radius: 6px;
      background: var(--clr-border-2);
      margin-block-end: 0.5rem;
    }

    .mk-templates__mockup-cards {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 0.375rem;
    }

    .mk-templates__mockup-cards div {
      block-size: 40px;
      border-radius: 4px;
      background: var(--clr-surface-2);
      border: 1px solid var(--clr-border);
    }

    .mk-templates__card-body { padding: 1.5rem; }

    .mk-templates__card-badge {
      display: inline-block;
      padding: 0.2rem 0.625rem;
      border-radius: 999px;
      background: rgba(37, 99, 235, 0.12);
      color: var(--clr-accent-light);
      font-size: 0.75rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      margin-block-end: 0.75rem;
    }

    .mk-templates__card-name {
      font-size: 1.125rem;
      font-weight: 700;
      color: var(--clr-text);
      margin-block-end: 0.5rem;
    }

    .mk-templates__card-desc {
      font-size: 0.9375rem;
      color: var(--clr-muted);
      line-height: 1.6;
      margin-block-end: 1.25rem;
    }

    .mk-templates__card-actions {
      display: flex;
      gap: 0.75rem;
    }

    .mk-templates__cta-wrap {
      padding-block: 5rem 6rem;
      border-block-start: 1px solid var(--clr-border);
      background: var(--clr-surface);
    }

    .mk-templates__cta {
      text-align: center;
      max-inline-size: 560px;
      margin-inline: auto;
    }

    .mk-templates__cta h2 {
      font-size: clamp(1.75rem, 3vw, 2.5rem);
      font-weight: 800;
      letter-spacing: -0.03em;
      color: var(--clr-text);
      margin-block-end: 0.875rem;
    }

    .mk-templates__cta p {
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

    .mk-btn--sm { padding: 0.5rem 1rem; font-size: 0.875rem; }
    .mk-btn--lg { padding: 0.875rem 1.75rem; font-size: 1rem; }

    .mk-btn--primary { background: var(--clr-accent); color: var(--clr-white); }
    .mk-btn--primary:hover { background: var(--clr-accent-dark); transform: translateY(-1px); }

    .mk-btn--ghost {
      background: transparent;
      color: var(--clr-text-2);
      border-color: var(--clr-border-2);
    }

    .mk-btn--ghost:hover {
      border-color: var(--clr-border);
      color: var(--clr-text);
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TemplatesPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);

  readonly currentLang = signal<string>('en');
  readonly activeFilter = signal<FilterKey>('all');

  readonly filters: { key: FilterKey; labelKey: string }[] = [
    { key: 'all', labelKey: 'templates.filters.all' },
    { key: 'restaurant', labelKey: 'templates.filters.restaurant' },
    { key: 'retail', labelKey: 'templates.filters.retail' },
    { key: 'service', labelKey: 'templates.filters.service' },
  ];

  readonly templates: Template[] = [
    {
      key: 'restaurant-dark',
      type: 'restaurant',
      nameKey: 'templates.list.restaurant.name',
      descKey: 'templates.list.restaurant.desc',
      badgeKey: 'templates.list.restaurant.badge',
      color: 'var(--clr-tpl-restaurant)',
    },
    {
      key: 'retail-modern',
      type: 'retail',
      nameKey: 'templates.list.retail.name',
      descKey: 'templates.list.retail.desc',
      badgeKey: 'templates.list.retail.badge',
      color: 'var(--clr-tpl-retail)',
    },
    {
      key: 'service-clean',
      type: 'service',
      nameKey: 'templates.list.service.name',
      descKey: 'templates.list.service.desc',
      badgeKey: 'templates.list.service.badge',
      color: 'var(--clr-tpl-service)',
    },
  ];

  filteredTemplates(): Template[] {
    const f = this.activeFilter();
    if (f === 'all') return this.templates;
    return this.templates.filter(t => t.type === f);
  }

  ngOnInit(): void {
    const lang = this.route.snapshot.paramMap.get('lang') ?? 'en';
    this.currentLang.set(lang === 'ar' ? 'ar' : 'en');
  }
}
