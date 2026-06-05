import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'mk-about',
  standalone: true,
  imports: [RouterLink, TranslateModule],
  template: `
    <div class="mk-about">
      <!-- Header -->
      <div class="mk-page-header">
        <div class="mk-section-inner">
          <div class="mk-label">{{ 'about.label' | translate }}</div>
          <h1 class="mk-page-header__title">{{ 'about.title' | translate }}</h1>
          <p class="mk-page-header__sub">{{ 'about.sub' | translate }}</p>
        </div>
      </div>

      <!-- Story -->
      <section class="mk-section">
        <div class="mk-section-inner">
          <div class="mk-about__story">
            <div class="mk-about__story-content">
              <div class="mk-label">{{ 'about.story.label' | translate }}</div>
              <h2>{{ 'about.story.title' | translate }}</h2>
              <p>{{ 'about.story.p1' | translate }}</p>
              <p>{{ 'about.story.p2' | translate }}</p>
            </div>
            <div class="mk-about__story-visual" aria-hidden="true">
              <div class="mk-about__story-card">
                <div class="mk-about__story-card-icon">🌍</div>
                <div class="mk-about__story-stat">
                  <span class="mk-about__story-num">2024</span>
                  <span class="mk-about__story-lbl">{{ 'about.story.founded' | translate }}</span>
                </div>
              </div>
              <div class="mk-about__story-card">
                <div class="mk-about__story-card-icon">📍</div>
                <div class="mk-about__story-stat">
                  <span class="mk-about__story-num">GCC</span>
                  <span class="mk-about__story-lbl">{{ 'about.story.region' | translate }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Mission -->
      <section class="mk-section mk-about__mission-section">
        <div class="mk-section-inner">
          <div class="mk-about__mission">
            <div class="mk-label">{{ 'about.mission.label' | translate }}</div>
            <blockquote class="mk-about__mission-quote">
              {{ 'about.mission.statement' | translate }}
            </blockquote>
          </div>
        </div>
      </section>

      <!-- Values -->
      <section class="mk-section">
        <div class="mk-section-inner">
          <div class="mk-section__header">
            <div class="mk-label">{{ 'about.values.label' | translate }}</div>
            <h2 class="mk-section__title">{{ 'about.values.title' | translate }}</h2>
          </div>
          <div class="mk-about__values">
            @for (value of values; track value.icon) {
              <div class="mk-about__value-card">
                <div class="mk-about__value-icon">{{ value.icon }}</div>
                <h3>{{ value.titleKey | translate }}</h3>
                <p>{{ value.descKey | translate }}</p>
              </div>
            }
          </div>
        </div>
      </section>

      <!-- Team -->
      <section class="mk-section mk-about__team-section">
        <div class="mk-section-inner">
          <div class="mk-section__header">
            <div class="mk-label">{{ 'about.team.label' | translate }}</div>
            <h2 class="mk-section__title">{{ 'about.team.title' | translate }}</h2>
            <p class="mk-section__sub">{{ 'about.team.sub' | translate }}</p>
          </div>
          <div class="mk-about__team">
            @for (member of team; track member.nameKey) {
              <div class="mk-about__team-card">
                <div class="mk-about__team-avatar">
                  <div class="mk-about__team-avatar-inner">{{ member.initials }}</div>
                </div>
                <h3 class="mk-about__team-name">{{ member.nameKey | translate }}</h3>
                <p class="mk-about__team-role">{{ member.roleKey | translate }}</p>
              </div>
            }
          </div>
        </div>
      </section>

      <!-- CTA -->
      <div class="mk-about__cta-wrap">
        <div class="mk-section-inner">
          <div class="mk-about__cta">
            <h2>{{ 'about.cta.title' | translate }}</h2>
            <a class="mk-btn mk-btn--primary mk-btn--lg"
               [routerLink]="['/', currentLang(), 'get-started']">
              {{ 'about.cta.btn' | translate }}
            </a>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .mk-about { padding-block-start: 5rem; }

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

    .mk-section { padding-block: 5rem; }

    .mk-section__header {
      text-align: center;
      margin-block-end: 3rem;
    }

    .mk-section__title {
      font-size: clamp(1.75rem, 3vw, 2.5rem);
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

    /* Story */
    .mk-about__story {
      display: grid;
      grid-template-columns: 1fr;
      gap: 3rem;
      align-items: center;
    }

    @media (min-width: 48rem) {
      .mk-about__story { grid-template-columns: 1fr 1fr; }
    }

    .mk-about__story-content h2 {
      font-size: clamp(1.75rem, 3vw, 2.5rem);
      font-weight: 800;
      letter-spacing: -0.03em;
      color: var(--clr-text);
      margin-block-end: 1.25rem;
    }

    .mk-about__story-content p {
      font-size: 1rem;
      color: var(--clr-muted);
      line-height: 1.8;
      margin-block-end: 1rem;
    }

    .mk-about__story-visual {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .mk-about__story-card {
      padding: 1.75rem;
      background: var(--clr-surface);
      border: 1px solid var(--clr-border);
      border-radius: var(--radius-lg);
      display: flex;
      align-items: center;
      gap: 1.25rem;
    }

    .mk-about__story-card-icon { font-size: 1.75rem; }

    .mk-about__story-stat {
      display: flex;
      flex-direction: column;
      gap: 0.125rem;
    }

    .mk-about__story-num {
      font-size: 1.5rem;
      font-weight: 800;
      letter-spacing: -0.03em;
      color: var(--clr-text);
    }

    .mk-about__story-lbl {
      font-size: 0.875rem;
      color: var(--clr-muted);
    }

    /* Mission */
    .mk-about__mission-section {
      background: var(--clr-surface);
      border-block: 1px solid var(--clr-border);
    }

    .mk-about__mission {
      text-align: center;
      max-inline-size: 760px;
      margin-inline: auto;
    }

    .mk-about__mission-quote {
      font-size: clamp(1.5rem, 3vw, 2.25rem);
      font-weight: 700;
      line-height: 1.4;
      color: var(--clr-text);
      border: none;
      padding: 0;
      margin: 0;
      font-style: italic;
    }

    /* Values */
    .mk-about__values {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 1.25rem;
    }

    @media (min-width: 48rem) {
      .mk-about__values { grid-template-columns: repeat(4, 1fr); }
    }

    .mk-about__value-card {
      padding: 1.75rem;
      background: var(--clr-surface);
      border: 1px solid var(--clr-border);
      border-radius: var(--radius-lg);
      text-align: center;
    }

    .mk-about__value-icon { font-size: 1.75rem; margin-block-end: 0.875rem; }

    .mk-about__value-card h3 {
      font-size: 1rem;
      font-weight: 700;
      color: var(--clr-text);
      margin-block-end: 0.5rem;
    }

    .mk-about__value-card p {
      font-size: 0.875rem;
      color: var(--clr-muted);
      line-height: 1.6;
    }

    /* Team */
    .mk-about__team-section {
      background: var(--clr-surface);
      border-block: 1px solid var(--clr-border);
    }

    .mk-about__team {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 1.5rem;
    }

    @media (min-width: 48rem) {
      .mk-about__team { grid-template-columns: repeat(4, 1fr); }
    }

    .mk-about__team-card { text-align: center; }

    .mk-about__team-avatar {
      inline-size: 72px;
      block-size: 72px;
      border-radius: 50%;
      background: var(--clr-surface-2);
      border: 2px solid var(--clr-border-2);
      margin-inline: auto;
      margin-block-end: 1rem;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }

    .mk-about__team-avatar-inner {
      font-size: 1.25rem;
      font-weight: 700;
      color: var(--clr-accent-light);
    }

    .mk-about__team-name {
      font-size: 0.9375rem;
      font-weight: 700;
      color: var(--clr-text);
      margin-block-end: 0.25rem;
    }

    .mk-about__team-role {
      font-size: 0.8125rem;
      color: var(--clr-muted);
    }

    /* CTA */
    .mk-about__cta-wrap {
      padding-block: 5rem 6rem;
    }

    .mk-about__cta {
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1.75rem;
    }

    .mk-about__cta h2 {
      font-size: clamp(1.75rem, 3vw, 2.5rem);
      font-weight: 800;
      letter-spacing: -0.03em;
      color: var(--clr-text);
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

    .mk-btn--primary { background: var(--clr-accent); color: var(--clr-white); }
    .mk-btn--primary:hover {
      background: var(--clr-accent-dark);
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(37, 99, 235, 0.35);
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AboutComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);

  readonly currentLang = signal<string>('en');

  readonly values = [
    { icon: '⚡', titleKey: 'about.values.speed.title', descKey: 'about.values.speed.desc' },
    { icon: '🛡', titleKey: 'about.values.reliability.title', descKey: 'about.values.reliability.desc' },
    { icon: '🌍', titleKey: 'about.values.regional.title', descKey: 'about.values.regional.desc' },
    { icon: '✦', titleKey: 'about.values.simplicity.title', descKey: 'about.values.simplicity.desc' },
  ];

  readonly team = [
    { initials: 'AK', nameKey: 'about.team.m1.name', roleKey: 'about.team.m1.role' },
    { initials: 'SH', nameKey: 'about.team.m2.name', roleKey: 'about.team.m2.role' },
    { initials: 'MR', nameKey: 'about.team.m3.name', roleKey: 'about.team.m3.role' },
    { initials: 'LA', nameKey: 'about.team.m4.name', roleKey: 'about.team.m4.role' },
  ];

  ngOnInit(): void {
    const lang = this.route.snapshot.paramMap.get('lang') ?? 'en';
    this.currentLang.set(lang === 'ar' ? 'ar' : 'en');
  }
}
