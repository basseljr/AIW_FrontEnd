import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  PLATFORM_ID,
  inject,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'mk-footer',
  standalone: true,
  imports: [RouterLink, TranslateModule],
  template: `
    <footer class="mk-footer">
      <div class="mk-footer__inner">
        <!-- Brand column -->
        <div class="mk-footer__brand">
          <a class="mk-footer__logo" [routerLink]="['/', currentLang(), '']">
            <svg width="24" height="24" viewBox="0 0 28 28" fill="none" aria-hidden="true">
              <rect width="28" height="28" rx="8" fill="var(--clr-accent)" />
              <path d="M7 20V8l4.5 8L16 8l4.5 12" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
            </svg>
            <span>Numu</span>
          </a>
          <p class="mk-footer__tagline">{{ 'footer.tagline' | translate }}</p>
          <div class="mk-footer__social">
            <span class="mk-footer__social-label">{{ 'footer.social' | translate }}</span>
            <div class="mk-footer__social-icons">
              <a href="#" class="mk-footer__social-link" aria-label="Instagram">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
                  <circle cx="12" cy="12" r="5"/>
                  <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor"/>
                </svg>
              </a>
              <a href="#" class="mk-footer__social-link" aria-label="X (Twitter)">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
              </a>
              <a href="#" class="mk-footer__social-link" aria-label="LinkedIn">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/>
                  <rect x="2" y="9" width="4" height="12"/>
                  <circle cx="4" cy="4" r="2"/>
                </svg>
              </a>
            </div>
          </div>
        </div>

        <!-- Quick links -->
        <div class="mk-footer__col">
          <h3 class="mk-footer__col-title">{{ 'footer.quick_links' | translate }}</h3>
          <ul class="mk-footer__links">
            <li><a [routerLink]="['/', currentLang(), 'features']">{{ 'nav.features' | translate }}</a></li>
            <li><a [routerLink]="['/', currentLang(), 'pricing']">{{ 'nav.pricing' | translate }}</a></li>
            <li><a [routerLink]="['/', currentLang(), 'templates']">{{ 'nav.templates' | translate }}</a></li>
            <li><a [routerLink]="['/', currentLang(), 'about']">{{ 'nav.about' | translate }}</a></li>
            <li><a [routerLink]="['/', currentLang(), 'contact']">{{ 'nav.contact' | translate }}</a></li>
          </ul>
        </div>

        <!-- Legal -->
        <div class="mk-footer__col">
          <h3 class="mk-footer__col-title">{{ 'footer.legal' | translate }}</h3>
          <ul class="mk-footer__links">
            <li><a href="#">{{ 'footer.terms' | translate }}</a></li>
            <li><a href="#">{{ 'footer.privacy' | translate }}</a></li>
          </ul>
          <div class="mk-footer__lang-toggle">
            <button class="mk-footer__lang-btn" (click)="toggleLang()" type="button">
              {{ 'nav.lang_toggle' | translate }}
            </button>
          </div>
        </div>
      </div>

      <!-- Bottom bar -->
      <div class="mk-footer__bottom">
        <div class="mk-footer__bottom-inner">
          <p class="mk-footer__copy">
            {{ 'footer.copyright' | translate: { year: currentYear } }}
          </p>
        </div>
      </div>
    </footer>
  `,
  styles: [`
    .mk-footer {
      border-block-start: 1px solid var(--clr-border);
      background: var(--clr-surface);
      margin-block-start: 6rem;
    }

    .mk-footer__inner {
      max-inline-size: 1280px;
      margin-inline: auto;
      padding-inline: 1.5rem;
      padding-block: 4rem;
      display: grid;
      grid-template-columns: 1fr;
      gap: 3rem;
    }

    @media (min-width: 48rem) {
      .mk-footer__inner {
        grid-template-columns: 2fr 1fr 1fr;
      }
    }

    .mk-footer__logo {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      text-decoration: none;
      color: var(--clr-text);
      font-size: 1.125rem;
      font-weight: 700;
      letter-spacing: -0.02em;
      margin-block-end: 0.875rem;
    }

    .mk-footer__tagline {
      font-size: 0.9375rem;
      color: var(--clr-muted);
      line-height: 1.6;
      max-inline-size: 28ch;
      margin-block-end: 1.5rem;
    }

    .mk-footer__social {
      display: flex;
      flex-direction: column;
      gap: 0.625rem;
    }

    .mk-footer__social-label {
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: var(--clr-muted-2);
    }

    .mk-footer__social-icons {
      display: flex;
      gap: 0.75rem;
    }

    .mk-footer__social-link {
      display: flex;
      align-items: center;
      justify-content: center;
      inline-size: 36px;
      block-size: 36px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--clr-border-2);
      color: var(--clr-muted);
      text-decoration: none;
      transition: color var(--transition), border-color var(--transition), background var(--transition);
    }

    .mk-footer__social-link:hover {
      color: var(--clr-text);
      border-color: var(--clr-accent);
      background: rgba(37, 99, 235, 0.08);
    }

    .mk-footer__col-title {
      font-size: 0.75rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: var(--clr-muted-2);
      margin-block-end: 1.25rem;
    }

    .mk-footer__links {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 0.625rem;
    }

    .mk-footer__links a {
      font-size: 0.9375rem;
      color: var(--clr-muted);
      text-decoration: none;
      transition: color var(--transition);
    }

    .mk-footer__links a:hover {
      color: var(--clr-text);
    }

    .mk-footer__lang-toggle {
      margin-block-start: 1.5rem;
    }

    .mk-footer__lang-btn {
      background: none;
      border: 1px solid var(--clr-border-2);
      color: var(--clr-muted);
      padding: 0.375rem 0.875rem;
      border-radius: var(--radius-sm);
      font-size: 0.8125rem;
      font-weight: 500;
      cursor: pointer;
      transition: color var(--transition), border-color var(--transition);
    }

    .mk-footer__lang-btn:hover {
      color: var(--clr-text);
      border-color: var(--clr-border);
    }

    .mk-footer__bottom {
      border-block-start: 1px solid var(--clr-border);
    }

    .mk-footer__bottom-inner {
      max-inline-size: 1280px;
      margin-inline: auto;
      padding-inline: 1.5rem;
      padding-block: 1.25rem;
    }

    .mk-footer__copy {
      font-size: 0.8125rem;
      color: var(--clr-muted-2);
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FooterComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly currentLang = signal<string>('en');
  readonly currentYear = new Date().getFullYear();

  ngOnInit(): void {
    const lang = this.route.snapshot.paramMap.get('lang') ?? 'en';
    this.currentLang.set(lang === 'ar' ? 'ar' : 'en');
  }

  toggleLang(): void {
    const next = this.currentLang() === 'en' ? 'ar' : 'en';
    this.currentLang.set(next);
    this.translate.use(next);
    if (isPlatformBrowser(this.platformId)) {
      document.documentElement.lang = next;
      document.documentElement.dir = next === 'ar' ? 'rtl' : 'ltr';
    }
    const segments = this.router.url.split('/').filter(Boolean);
    if (segments.length > 0) {
      segments[0] = next;
    }
    void this.router.navigate(['/', ...segments]);
  }
}
