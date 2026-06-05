import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  PLATFORM_ID,
  ViewChildren,
  QueryList,
  inject,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'mk-home',
  standalone: true,
  imports: [RouterLink, TranslateModule],
  template: `
    <div class="mk-home">

      <!-- Hero -->
      <section class="mk-hero" #fadeUp>
        <div class="mk-hero__bg-grid" aria-hidden="true"></div>
        <div class="mk-hero__glow" aria-hidden="true"></div>
        <div class="mk-section-inner">
          <div class="mk-hero__badge">
            <span class="mk-hero__badge-dot"></span>
            {{ 'home.hero.badge' | translate }}
          </div>
          <h1 class="mk-hero__headline">
            {{ 'home.hero.headline_1' | translate }}
            <span class="mk-hero__headline-accent"> {{ 'home.hero.headline_accent' | translate }}</span>
            <br />{{ 'home.hero.headline_2' | translate }}
          </h1>
          <p class="mk-hero__sub">{{ 'home.hero.subheadline' | translate }}</p>
          <div class="mk-hero__ctas">
            <a class="mk-btn mk-btn--primary mk-btn--lg"
               [routerLink]="['/', currentLang(), 'get-started']">
              {{ 'home.hero.cta_primary' | translate }}
              <svg class="arrow-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>
            </a>
            <a class="mk-btn mk-btn--ghost mk-btn--lg"
               [routerLink]="['/', currentLang(), 'templates']">
              {{ 'home.hero.cta_secondary' | translate }}
            </a>
          </div>
          <!-- Dashboard mockup -->
          <div class="mk-hero__mockup" aria-hidden="true">
            <div class="mk-hero__mockup-bar">
              <span></span><span></span><span></span>
              <div class="mk-hero__mockup-url">numu.app / dashboard</div>
            </div>
            <div class="mk-hero__mockup-body">
              <div class="mk-hero__mockup-sidebar">
                <div class="mk-hero__mockup-nav-item active"></div>
                <div class="mk-hero__mockup-nav-item"></div>
                <div class="mk-hero__mockup-nav-item"></div>
                <div class="mk-hero__mockup-nav-item"></div>
                <div class="mk-hero__mockup-nav-item"></div>
              </div>
              <div class="mk-hero__mockup-content">
                <div class="mk-hero__mockup-stats">
                  <div class="mk-hero__mockup-stat">
                    <div class="mk-hero__mockup-stat-val"></div>
                    <div class="mk-hero__mockup-stat-lbl"></div>
                  </div>
                  <div class="mk-hero__mockup-stat">
                    <div class="mk-hero__mockup-stat-val"></div>
                    <div class="mk-hero__mockup-stat-lbl"></div>
                  </div>
                  <div class="mk-hero__mockup-stat">
                    <div class="mk-hero__mockup-stat-val"></div>
                    <div class="mk-hero__mockup-stat-lbl"></div>
                  </div>
                </div>
                <div class="mk-hero__mockup-chart">
                  <div class="mk-hero__mockup-chart-bars">
                    @for (h of chartBars; track $index) {
                      <div class="mk-hero__mockup-chart-bar" [style.height.%]="h"></div>
                    }
                  </div>
                </div>
                <div class="mk-hero__mockup-table">
                  @for (row of [1,2,3,4]; track $index) {
                    <div class="mk-hero__mockup-row">
                      <div class="mk-hero__mockup-cell wide"></div>
                      <div class="mk-hero__mockup-cell"></div>
                      <div class="mk-hero__mockup-cell accent"></div>
                    </div>
                  }
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Social proof bar -->
      <section class="mk-proof" #fadeUp>
        <div class="mk-section-inner">
          <div class="mk-proof__grid">
            <div class="mk-proof__stat">
              <span class="mk-proof__num">500+</span>
              <span class="mk-proof__label">{{ 'home.proof.businesses' | translate }}</span>
            </div>
            <div class="mk-proof__divider" aria-hidden="true"></div>
            <div class="mk-proof__stat">
              <span class="mk-proof__num">50K+</span>
              <span class="mk-proof__label">{{ 'home.proof.orders' | translate }}</span>
            </div>
            <div class="mk-proof__divider" aria-hidden="true"></div>
            <div class="mk-proof__stat">
              <span class="mk-proof__num">6</span>
              <span class="mk-proof__label">{{ 'home.proof.cities' | translate }}</span>
            </div>
          </div>
        </div>
      </section>

      <!-- Business types -->
      <section class="mk-section" #fadeUp>
        <div class="mk-section-inner">
          <div class="mk-section__header">
            <div class="mk-label">{{ 'home.types.label' | translate }}</div>
            <h2 class="mk-section__title">{{ 'home.types.title' | translate }}</h2>
            <p class="mk-section__sub">{{ 'home.types.sub' | translate }}</p>
          </div>
          <div class="mk-biz-grid">
            <div class="mk-biz-card">
              <div class="mk-biz-card__icon">🍽</div>
              <h3 class="mk-biz-card__name">{{ 'home.types.restaurant.name' | translate }}</h3>
              <p class="mk-biz-card__desc">{{ 'home.types.restaurant.desc' | translate }}</p>
              <ul class="mk-biz-card__features">
                <li>{{ 'home.types.restaurant.f1' | translate }}</li>
                <li>{{ 'home.types.restaurant.f2' | translate }}</li>
                <li>{{ 'home.types.restaurant.f3' | translate }}</li>
              </ul>
            </div>
            <div class="mk-biz-card mk-biz-card--accent">
              <div class="mk-biz-card__icon">🛍</div>
              <h3 class="mk-biz-card__name">{{ 'home.types.retail.name' | translate }}</h3>
              <p class="mk-biz-card__desc">{{ 'home.types.retail.desc' | translate }}</p>
              <ul class="mk-biz-card__features">
                <li>{{ 'home.types.retail.f1' | translate }}</li>
                <li>{{ 'home.types.retail.f2' | translate }}</li>
                <li>{{ 'home.types.retail.f3' | translate }}</li>
              </ul>
            </div>
            <div class="mk-biz-card">
              <div class="mk-biz-card__icon">📅</div>
              <h3 class="mk-biz-card__name">{{ 'home.types.service.name' | translate }}</h3>
              <p class="mk-biz-card__desc">{{ 'home.types.service.desc' | translate }}</p>
              <ul class="mk-biz-card__features">
                <li>{{ 'home.types.service.f1' | translate }}</li>
                <li>{{ 'home.types.service.f2' | translate }}</li>
                <li>{{ 'home.types.service.f3' | translate }}</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <!-- How it works -->
      <section class="mk-section mk-how" #fadeUp>
        <div class="mk-section-inner">
          <div class="mk-section__header">
            <div class="mk-label">{{ 'home.how.label' | translate }}</div>
            <h2 class="mk-section__title">{{ 'home.how.title' | translate }}</h2>
          </div>
          <div class="mk-how__steps">
            @for (step of howSteps; track step.num) {
              <div class="mk-how__step">
                <div class="mk-how__step-num">{{ step.num }}</div>
                <div class="mk-how__step-line" aria-hidden="true"></div>
                <h3 class="mk-how__step-title">{{ step.titleKey | translate }}</h3>
                <p class="mk-how__step-desc">{{ step.descKey | translate }}</p>
              </div>
            }
          </div>
        </div>
      </section>

      <!-- Features -->
      <section class="mk-section" #fadeUp>
        <div class="mk-section-inner">
          <div class="mk-section__header">
            <div class="mk-label">{{ 'home.features.label' | translate }}</div>
            <h2 class="mk-section__title">{{ 'home.features.title' | translate }}</h2>
            <p class="mk-section__sub">{{ 'home.features.sub' | translate }}</p>
          </div>
          <div class="mk-feat-grid">
            @for (feat of features; track feat.icon) {
              <div class="mk-feat-card">
                <div class="mk-feat-card__icon">{{ feat.icon }}</div>
                <h3 class="mk-feat-card__title">{{ feat.titleKey | translate }}</h3>
                <p class="mk-feat-card__desc">{{ feat.descKey | translate }}</p>
              </div>
            }
          </div>
        </div>
      </section>

      <!-- Template preview -->
      <section class="mk-section mk-tpl" #fadeUp>
        <div class="mk-section-inner">
          <div class="mk-section__header">
            <div class="mk-label">{{ 'home.templates.label' | translate }}</div>
            <h2 class="mk-section__title">{{ 'home.templates.title' | translate }}</h2>
            <p class="mk-section__sub">{{ 'home.templates.sub' | translate }}</p>
          </div>
          <div class="mk-tpl__tabs">
            @for (tab of tplTabs; track tab.key) {
              <button
                class="mk-tpl__tab"
                [class.active]="activeTpl() === tab.key"
                (click)="activeTpl.set(tab.key)"
                type="button">
                {{ tab.labelKey | translate }}
              </button>
            }
          </div>
          <div class="mk-tpl__preview">
            <div class="mk-tpl__device">
              <div class="mk-tpl__device-frame">
                <div class="mk-tpl__device-screen" [attr.data-tpl]="activeTpl()">
                  <div class="mk-tpl__screen-header"></div>
                  <div class="mk-tpl__screen-hero"></div>
                  <div class="mk-tpl__screen-cards">
                    <div class="mk-tpl__screen-card"></div>
                    <div class="mk-tpl__screen-card"></div>
                    <div class="mk-tpl__screen-card"></div>
                  </div>
                </div>
              </div>
            </div>
            <div class="mk-tpl__info">
              @switch (activeTpl()) {
                @case ('restaurant') {
                  <h3>{{ 'home.templates.restaurant.name' | translate }}</h3>
                  <p>{{ 'home.templates.restaurant.desc' | translate }}</p>
                }
                @case ('retail') {
                  <h3>{{ 'home.templates.retail.name' | translate }}</h3>
                  <p>{{ 'home.templates.retail.desc' | translate }}</p>
                }
                @case ('service') {
                  <h3>{{ 'home.templates.service.name' | translate }}</h3>
                  <p>{{ 'home.templates.service.desc' | translate }}</p>
                }
              }
              <a class="mk-btn mk-btn--outline"
                 [routerLink]="['/', currentLang(), 'templates']">
                {{ 'home.templates.cta' | translate }}
              </a>
            </div>
          </div>
        </div>
      </section>

      <!-- Pricing preview -->
      <section class="mk-section mk-pricing-preview" #fadeUp>
        <div class="mk-section-inner">
          <div class="mk-section__header">
            <div class="mk-label">{{ 'home.pricing.label' | translate }}</div>
            <h2 class="mk-section__title">{{ 'home.pricing.title' | translate }}</h2>
            <p class="mk-section__sub">{{ 'home.pricing.sub' | translate }}</p>
          </div>
          <div class="mk-pricing-preview__cards">
            <div class="mk-pricing-preview__card">
              <div class="mk-pricing-preview__card-icon">📋</div>
              <h3>{{ 'home.pricing.subscription.name' | translate }}</h3>
              <p>{{ 'home.pricing.subscription.desc' | translate }}</p>
              <div class="mk-pricing-preview__price">
                {{ 'home.pricing.subscription.from' | translate }}
                <strong>29 KWD</strong>
                {{ 'home.pricing.subscription.period' | translate }}
              </div>
            </div>
            <div class="mk-pricing-preview__card mk-pricing-preview__card--alt">
              <div class="mk-pricing-preview__card-icon">💰</div>
              <h3>{{ 'home.pricing.commission.name' | translate }}</h3>
              <p>{{ 'home.pricing.commission.desc' | translate }}</p>
              <div class="mk-pricing-preview__price">
                <strong>{{ 'home.pricing.commission.free' | translate }}</strong>
                {{ 'home.pricing.commission.detail' | translate }}
              </div>
            </div>
          </div>
          <div class="mk-pricing-preview__cta">
            <a class="mk-btn mk-btn--outline" [routerLink]="['/', currentLang(), 'pricing']">
              {{ 'home.pricing.cta' | translate }}
            </a>
          </div>
        </div>
      </section>

      <!-- Final CTA -->
      <section class="mk-section mk-final-cta" #fadeUp>
        <div class="mk-section-inner">
          <div class="mk-final-cta__inner">
            <div class="mk-final-cta__glow" aria-hidden="true"></div>
            <h2 class="mk-final-cta__title">{{ 'home.cta.title' | translate }}</h2>
            <p class="mk-final-cta__sub">{{ 'home.cta.sub' | translate }}</p>
            <div class="mk-final-cta__actions">
              <a class="mk-btn mk-btn--primary mk-btn--lg"
                 [routerLink]="['/', currentLang(), 'get-started']">
                {{ 'home.cta.primary' | translate }}
                <svg class="arrow-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>
              </a>
              <a class="mk-btn mk-btn--ghost"
                 [routerLink]="['/', currentLang(), 'contact']">
                {{ 'home.cta.secondary' | translate }}
              </a>
            </div>
          </div>
        </div>
      </section>

    </div>
  `,
  styles: [`
    .mk-home {
      padding-block-start: 5rem;
    }

    /* ---- Hero ---- */
    .mk-hero {
      position: relative;
      padding-block: 6rem 4rem;
      text-align: center;
      overflow: hidden;
    }

    .mk-hero__bg-grid {
      position: absolute;
      inset: 0;
      background-image:
        linear-gradient(var(--clr-border) 1px, transparent 1px),
        linear-gradient(90deg, var(--clr-border) 1px, transparent 1px);
      background-size: 48px 48px;
      mask-image: radial-gradient(ellipse 70% 60% at 50% 0%, black 40%, transparent 100%);
      opacity: 0.4;
    }

    .mk-hero__glow {
      position: absolute;
      inset-block-start: -10%;
      inset-inline: 20%;
      block-size: 50vh;
      background: radial-gradient(ellipse, rgba(37, 99, 235, 0.22) 0%, transparent 70%);
      pointer-events: none;
    }

    .mk-hero__badge {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.375rem 0.875rem;
      border: 1px solid rgba(37, 99, 235, 0.35);
      border-radius: 999px;
      font-size: 0.8125rem;
      font-weight: 500;
      color: var(--clr-accent-light);
      background: rgba(37, 99, 235, 0.08);
      margin-block-end: 1.75rem;
    }

    .mk-hero__badge-dot {
      display: block;
      inline-size: 6px;
      block-size: 6px;
      border-radius: 50%;
      background: var(--clr-accent);
      animation: pulse 2s infinite;
    }

    @keyframes pulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.5; transform: scale(0.85); }
    }

    .mk-hero__headline {
      font-size: clamp(2.25rem, 5vw, 4.5rem);
      font-weight: 800;
      line-height: 1.1;
      letter-spacing: -0.03em;
      color: var(--clr-text);
      max-inline-size: 18ch;
      margin-inline: auto;
      margin-block-end: 1.25rem;
    }

    .mk-hero__headline-accent {
      background: linear-gradient(135deg, var(--clr-accent-light) 0%, var(--clr-accent) 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .mk-hero__sub {
      font-size: clamp(1rem, 2vw, 1.25rem);
      color: var(--clr-muted);
      max-inline-size: 52ch;
      margin-inline: auto;
      margin-block-end: 2.5rem;
      line-height: 1.7;
    }

    .mk-hero__ctas {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 1rem;
      flex-wrap: wrap;
      margin-block-end: 4rem;
    }

    /* ---- Mockup ---- */
    .mk-hero__mockup {
      max-inline-size: 860px;
      margin-inline: auto;
      border-radius: var(--radius-lg);
      border: 1px solid var(--clr-border-2);
      background: var(--clr-surface);
      box-shadow: var(--shadow-lg), 0 0 0 1px rgba(37,99,235,0.1);
      overflow: hidden;
    }

    .mk-hero__mockup-bar {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 0.75rem 1rem;
      background: var(--clr-surface-2);
      border-block-end: 1px solid var(--clr-border);
    }

    .mk-hero__mockup-bar span {
      inline-size: 10px;
      block-size: 10px;
      border-radius: 50%;
      background: var(--clr-border-2);
    }

    .mk-hero__mockup-url {
      font-size: 0.6875rem;
      color: var(--clr-muted-2);
      background: var(--clr-border);
      padding: 0.2rem 0.75rem;
      border-radius: 4px;
      margin-inline-start: 0.5rem;
    }

    .mk-hero__mockup-body {
      display: flex;
      block-size: 280px;
    }

    .mk-hero__mockup-sidebar {
      inline-size: 56px;
      background: var(--clr-surface-2);
      border-inline-end: 1px solid var(--clr-border);
      padding: 1rem 0.5rem;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .mk-hero__mockup-nav-item {
      block-size: 8px;
      border-radius: 4px;
      background: var(--clr-border-2);
    }

    .mk-hero__mockup-nav-item.active {
      background: var(--clr-accent);
      opacity: 0.7;
    }

    .mk-hero__mockup-content {
      flex: 1;
      padding: 1rem;
      display: flex;
      flex-direction: column;
      gap: 1rem;
      overflow: hidden;
    }

    .mk-hero__mockup-stats {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 0.75rem;
    }

    .mk-hero__mockup-stat {
      background: var(--clr-surface-2);
      border: 1px solid var(--clr-border);
      border-radius: var(--radius-sm);
      padding: 0.625rem;
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }

    .mk-hero__mockup-stat-val {
      block-size: 14px;
      border-radius: 4px;
      background: var(--clr-accent);
      opacity: 0.5;
      inline-size: 60%;
    }

    .mk-hero__mockup-stat-lbl {
      block-size: 8px;
      border-radius: 4px;
      background: var(--clr-border-2);
      inline-size: 80%;
    }

    .mk-hero__mockup-chart {
      flex: 1;
      background: var(--clr-surface-2);
      border: 1px solid var(--clr-border);
      border-radius: var(--radius-sm);
      padding: 0.75rem;
      overflow: hidden;
    }

    .mk-hero__mockup-chart-bars {
      display: flex;
      align-items: flex-end;
      gap: 4px;
      block-size: 100%;
    }

    .mk-hero__mockup-chart-bar {
      flex: 1;
      background: linear-gradient(180deg, var(--clr-accent) 0%, rgba(37,99,235,0.3) 100%);
      border-radius: 3px 3px 0 0;
      min-block-size: 8px;
    }

    .mk-hero__mockup-table {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }

    .mk-hero__mockup-row {
      display: flex;
      gap: 0.5rem;
      align-items: center;
    }

    .mk-hero__mockup-cell {
      block-size: 8px;
      border-radius: 3px;
      background: var(--clr-border-2);
      inline-size: 20%;
    }

    .mk-hero__mockup-cell.wide { inline-size: 45%; }
    .mk-hero__mockup-cell.accent { background: rgba(16, 185, 129, 0.4); }

    /* ---- Social proof ---- */
    .mk-proof {
      padding-block: 3rem;
      border-block: 1px solid var(--clr-border);
      background: var(--clr-surface);
    }

    .mk-proof__grid {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 2rem;
      flex-wrap: wrap;
    }

    .mk-proof__stat {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.25rem;
    }

    .mk-proof__num {
      font-size: 2.25rem;
      font-weight: 800;
      letter-spacing: -0.04em;
      color: var(--clr-text);
    }

    .mk-proof__label {
      font-size: 0.875rem;
      color: var(--clr-muted);
    }

    .mk-proof__divider {
      inline-size: 1px;
      block-size: 48px;
      background: var(--clr-border-2);
    }

    /* ---- Section base ---- */
    .mk-section {
      padding-block: 6rem;
    }

    .mk-section-inner {
      max-inline-size: 1280px;
      margin-inline: auto;
      padding-inline: 1.5rem;
    }

    .mk-section__header {
      text-align: center;
      margin-block-end: 3.5rem;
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

    .mk-section__title {
      font-size: clamp(1.75rem, 3.5vw, 2.75rem);
      font-weight: 800;
      letter-spacing: -0.03em;
      color: var(--clr-text);
      margin-block-end: 0.875rem;
    }

    .mk-section__sub {
      font-size: 1.0625rem;
      color: var(--clr-muted);
      max-inline-size: 52ch;
      margin-inline: auto;
      line-height: 1.7;
    }

    /* ---- Business types ---- */
    .mk-biz-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 1.25rem;
    }

    @media (min-width: 48rem) {
      .mk-biz-grid {
        grid-template-columns: repeat(3, 1fr);
      }
    }

    .mk-biz-card {
      padding: 2rem;
      background: var(--clr-surface);
      border: 1px solid var(--clr-border);
      border-radius: var(--radius-lg);
      transition: border-color var(--transition), transform var(--transition);
    }

    .mk-biz-card:hover {
      border-color: var(--clr-border-2);
      transform: translateY(-3px);
    }

    .mk-biz-card--accent {
      border-color: rgba(37, 99, 235, 0.3);
      background: linear-gradient(135deg, rgba(37,99,235,0.06) 0%, var(--clr-surface) 100%);
    }

    .mk-biz-card--accent:hover {
      border-color: rgba(37, 99, 235, 0.5);
    }

    .mk-biz-card__icon {
      font-size: 2rem;
      margin-block-end: 1rem;
    }

    .mk-biz-card__name {
      font-size: 1.25rem;
      font-weight: 700;
      color: var(--clr-text);
      margin-block-end: 0.625rem;
    }

    .mk-biz-card__desc {
      font-size: 0.9375rem;
      color: var(--clr-muted);
      line-height: 1.6;
      margin-block-end: 1.25rem;
    }

    .mk-biz-card__features {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .mk-biz-card__features li {
      font-size: 0.875rem;
      color: var(--clr-text-2);
      padding-inline-start: 1.25rem;
      position: relative;
    }

    .mk-biz-card__features li::before {
      content: '';
      position: absolute;
      inset-inline-start: 0;
      inset-block-start: 0.45em;
      inline-size: 6px;
      block-size: 6px;
      border-radius: 50%;
      background: var(--clr-accent);
    }

    /* ---- How it works ---- */
    .mk-how {
      background: var(--clr-surface);
      border-block: 1px solid var(--clr-border);
    }

    .mk-how__steps {
      display: grid;
      grid-template-columns: 1fr;
      gap: 2.5rem;
    }

    @media (min-width: 48rem) {
      .mk-how__steps {
        grid-template-columns: repeat(4, 1fr);
      }
    }

    .mk-how__step {
      position: relative;
    }

    .mk-how__step-num {
      inline-size: 40px;
      block-size: 40px;
      border-radius: 50%;
      background: var(--clr-accent);
      color: var(--clr-white);
      font-size: 0.9375rem;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-block-end: 1rem;
    }

    .mk-how__step-line {
      display: none;
    }

    @media (min-width: 48rem) {
      .mk-how__step:not(:last-child) .mk-how__step-line {
        display: block;
        position: absolute;
        inset-block-start: 20px;
        inset-inline-start: 56px;
        inline-size: calc(100% - 40px);
        block-size: 1px;
        background: linear-gradient(90deg, var(--clr-accent) 0%, var(--clr-border-2) 100%);
      }
    }

    .mk-how__step-title {
      font-size: 1.0625rem;
      font-weight: 700;
      color: var(--clr-text);
      margin-block-end: 0.5rem;
    }

    .mk-how__step-desc {
      font-size: 0.9375rem;
      color: var(--clr-muted);
      line-height: 1.6;
    }

    /* ---- Features ---- */
    .mk-feat-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 1px;
      background: var(--clr-border);
      border: 1px solid var(--clr-border);
      border-radius: var(--radius-lg);
      overflow: hidden;
    }

    @media (min-width: 48rem) {
      .mk-feat-grid {
        grid-template-columns: repeat(4, 1fr);
      }
    }

    .mk-feat-card {
      background: var(--clr-surface);
      padding: 1.75rem;
      transition: background var(--transition);
    }

    .mk-feat-card:hover {
      background: var(--clr-surface-2);
    }

    .mk-feat-card__icon {
      font-size: 1.5rem;
      margin-block-end: 0.875rem;
    }

    .mk-feat-card__title {
      font-size: 0.9375rem;
      font-weight: 700;
      color: var(--clr-text);
      margin-block-end: 0.375rem;
    }

    .mk-feat-card__desc {
      font-size: 0.8125rem;
      color: var(--clr-muted);
      line-height: 1.6;
    }

    /* ---- Templates ---- */
    .mk-tpl__tabs {
      display: flex;
      gap: 0.5rem;
      justify-content: center;
      margin-block-end: 2.5rem;
      flex-wrap: wrap;
    }

    .mk-tpl__tab {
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

    .mk-tpl__tab.active,
    .mk-tpl__tab:hover {
      border-color: var(--clr-accent);
      color: var(--clr-text);
      background: rgba(37, 99, 235, 0.1);
    }

    .mk-tpl__preview {
      display: grid;
      grid-template-columns: 1fr;
      gap: 3rem;
      align-items: center;
    }

    @media (min-width: 48rem) {
      .mk-tpl__preview {
        grid-template-columns: 1fr 1fr;
      }
    }

    .mk-tpl__device {
      display: flex;
      justify-content: center;
    }

    .mk-tpl__device-frame {
      inline-size: 320px;
      border: 2px solid var(--clr-border-2);
      border-radius: var(--radius-lg);
      overflow: hidden;
      box-shadow: var(--shadow-lg);
    }

    .mk-tpl__device-screen {
      background: var(--clr-surface);
      padding-block-end: 1rem;
    }

    .mk-tpl__device-screen[data-tpl="restaurant"] .mk-tpl__screen-header {
      background: var(--clr-preview-restaurant);
    }
    .mk-tpl__device-screen[data-tpl="retail"] .mk-tpl__screen-header {
      background: var(--clr-white);
    }
    .mk-tpl__device-screen[data-tpl="service"] .mk-tpl__screen-header {
      background: var(--clr-preview-service);
    }

    .mk-tpl__screen-header {
      block-size: 100px;
      background: var(--clr-surface-2);
      margin-block-end: 1rem;
    }

    .mk-tpl__screen-hero {
      block-size: 80px;
      margin-inline: 1rem;
      margin-block-end: 0.75rem;
      background: var(--clr-border-2);
      border-radius: var(--radius-sm);
    }

    .mk-tpl__screen-cards {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 0.5rem;
      padding-inline: 1rem;
    }

    .mk-tpl__screen-card {
      block-size: 60px;
      background: var(--clr-surface-2);
      border-radius: var(--radius-sm);
      border: 1px solid var(--clr-border);
    }

    .mk-tpl__info {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .mk-tpl__info h3 {
      font-size: 1.625rem;
      font-weight: 700;
      color: var(--clr-text);
    }

    .mk-tpl__info p {
      font-size: 1rem;
      color: var(--clr-muted);
      line-height: 1.7;
    }

    /* ---- Pricing preview ---- */
    .mk-pricing-preview {
      background: var(--clr-surface);
      border-block: 1px solid var(--clr-border);
    }

    .mk-pricing-preview__cards {
      display: grid;
      grid-template-columns: 1fr;
      gap: 1.25rem;
      max-inline-size: 700px;
      margin-inline: auto;
      margin-block-end: 2.5rem;
    }

    @media (min-width: 48rem) {
      .mk-pricing-preview__cards {
        grid-template-columns: repeat(2, 1fr);
      }
    }

    .mk-pricing-preview__card {
      padding: 2rem;
      border: 1px solid var(--clr-border);
      border-radius: var(--radius-lg);
      background: var(--clr-surface-2);
      text-align: center;
    }

    .mk-pricing-preview__card--alt {
      border-color: rgba(37, 99, 235, 0.3);
      background: linear-gradient(135deg, rgba(37,99,235,0.07) 0%, var(--clr-surface-2) 100%);
    }

    .mk-pricing-preview__card-icon {
      font-size: 2rem;
      margin-block-end: 0.875rem;
    }

    .mk-pricing-preview__card h3 {
      font-size: 1.125rem;
      font-weight: 700;
      color: var(--clr-text);
      margin-block-end: 0.5rem;
    }

    .mk-pricing-preview__card p {
      font-size: 0.9375rem;
      color: var(--clr-muted);
      line-height: 1.6;
      margin-block-end: 1.25rem;
    }

    .mk-pricing-preview__price {
      font-size: 0.875rem;
      color: var(--clr-text-2);
    }

    .mk-pricing-preview__price strong {
      font-size: 1.375rem;
      font-weight: 800;
      color: var(--clr-accent-light);
    }

    .mk-pricing-preview__cta {
      text-align: center;
    }

    /* ---- Final CTA ---- */
    .mk-final-cta {
      padding-block: 8rem;
    }

    .mk-final-cta__inner {
      position: relative;
      text-align: center;
      padding: 4rem 2rem;
      border: 1px solid var(--clr-border-2);
      border-radius: var(--radius-xl);
      background: var(--clr-surface);
      overflow: hidden;
    }

    .mk-final-cta__glow {
      position: absolute;
      inset: 0;
      background: radial-gradient(ellipse 60% 60% at 50% 50%, rgba(37, 99, 235, 0.12) 0%, transparent 70%);
      pointer-events: none;
    }

    .mk-final-cta__title {
      font-size: clamp(1.75rem, 3.5vw, 3rem);
      font-weight: 800;
      letter-spacing: -0.03em;
      color: var(--clr-text);
      margin-block-end: 1rem;
      position: relative;
    }

    .mk-final-cta__sub {
      font-size: 1.125rem;
      color: var(--clr-muted);
      max-inline-size: 48ch;
      margin-inline: auto;
      line-height: 1.7;
      margin-block-end: 2.5rem;
      position: relative;
    }

    .mk-final-cta__actions {
      display: flex;
      justify-content: center;
      gap: 1rem;
      flex-wrap: wrap;
      position: relative;
    }

    /* ---- Buttons ---- */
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

    .mk-btn--lg {
      padding: 0.875rem 1.75rem;
      font-size: 1rem;
    }

    .mk-btn--primary {
      background: var(--clr-accent);
      color: var(--clr-white);
    }

    .mk-btn--primary:hover {
      background: var(--clr-accent-dark);
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(37, 99, 235, 0.35);
    }

    .mk-btn--ghost {
      background: transparent;
      color: var(--clr-text-2);
      border-color: var(--clr-border-2);
    }

    .mk-btn--ghost:hover {
      border-color: var(--clr-border);
      color: var(--clr-text);
      background: var(--clr-surface-2);
    }

    .mk-btn--outline {
      background: transparent;
      color: var(--clr-accent-light);
      border-color: rgba(37, 99, 235, 0.4);
    }

    .mk-btn--outline:hover {
      background: rgba(37, 99, 235, 0.1);
      border-color: var(--clr-accent);
    }

    /* ---- Fade-up animation ---- */
    .fade-up-ready {
      opacity: 0;
      transform: translateY(24px);
      transition: opacity 0.6s ease, transform 0.6s ease;
    }

    .fade-up-ready.visible {
      opacity: 1;
      transform: none;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent implements AfterViewInit, OnDestroy {
  @ViewChildren('fadeUp') fadeUpEls!: QueryList<ElementRef<HTMLElement>>;

  private readonly platformId = inject(PLATFORM_ID);
  private readonly route = inject(ActivatedRoute);

  readonly currentLang = signal<string>('en');
  readonly activeTpl = signal<string>('restaurant');

  readonly chartBars = [30, 55, 42, 70, 63, 85, 75, 90, 68, 95, 80, 100];

  readonly howSteps = [
    { num: '1', titleKey: 'home.how.step1.title', descKey: 'home.how.step1.desc' },
    { num: '2', titleKey: 'home.how.step2.title', descKey: 'home.how.step2.desc' },
    { num: '3', titleKey: 'home.how.step3.title', descKey: 'home.how.step3.desc' },
    { num: '4', titleKey: 'home.how.step4.title', descKey: 'home.how.step4.desc' },
  ];

  readonly features = [
    { icon: '🌐', titleKey: 'home.features.f1.title', descKey: 'home.features.f1.desc' },
    { icon: '📦', titleKey: 'home.features.f2.title', descKey: 'home.features.f2.desc' },
    { icon: '💳', titleKey: 'home.features.f3.title', descKey: 'home.features.f3.desc' },
    { icon: '📊', titleKey: 'home.features.f4.title', descKey: 'home.features.f4.desc' },
    { icon: '🌍', titleKey: 'home.features.f5.title', descKey: 'home.features.f5.desc' },
    { icon: '⚡', titleKey: 'home.features.f6.title', descKey: 'home.features.f6.desc' },
    { icon: '📱', titleKey: 'home.features.f7.title', descKey: 'home.features.f7.desc' },
    { icon: '🔒', titleKey: 'home.features.f8.title', descKey: 'home.features.f8.desc' },
  ];

  readonly tplTabs = [
    { key: 'restaurant', labelKey: 'home.types.restaurant.name' },
    { key: 'retail', labelKey: 'home.types.retail.name' },
    { key: 'service', labelKey: 'home.types.service.name' },
  ];

  private observer?: IntersectionObserver;

  ngOnInit(): void {
    const lang = this.route.snapshot.paramMap.get('lang') ?? 'en';
    this.currentLang.set(lang === 'ar' ? 'ar' : 'en');
  }

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    this.fadeUpEls.forEach(el => el.nativeElement.classList.add('fade-up-ready'));

    this.observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -60px 0px' },
    );

    this.fadeUpEls.forEach(el => this.observer!.observe(el.nativeElement));
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
