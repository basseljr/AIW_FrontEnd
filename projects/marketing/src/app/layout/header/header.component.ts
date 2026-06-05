import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  OnInit,
  PLATFORM_ID,
  inject,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink, RouterLinkActive, ActivatedRoute, Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'mk-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, TranslateModule],
  template: `
    <header class="mk-header" [class.scrolled]="scrolled()">
      <div class="mk-header__inner">
        <!-- Logo -->
        <a class="mk-header__logo" [routerLink]="['/', currentLang(), '']">
          <span class="mk-header__logo-mark">
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
              <rect width="28" height="28" rx="8" fill="var(--clr-accent)" />
              <path d="M7 20V8l4.5 8L16 8l4.5 12" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
            </svg>
          </span>
          <span class="mk-header__logo-text">Numu</span>
        </a>

        <!-- Desktop nav -->
        <nav class="mk-header__nav" aria-label="Main navigation">
          <a class="mk-header__nav-link"
             [routerLink]="['/', currentLang(), 'features']"
             routerLinkActive="active">
            {{ 'nav.features' | translate }}
          </a>
          <a class="mk-header__nav-link"
             [routerLink]="['/', currentLang(), 'pricing']"
             routerLinkActive="active">
            {{ 'nav.pricing' | translate }}
          </a>
          <a class="mk-header__nav-link"
             [routerLink]="['/', currentLang(), 'templates']"
             routerLinkActive="active">
            {{ 'nav.templates' | translate }}
          </a>
          <a class="mk-header__nav-link"
             [routerLink]="['/', currentLang(), 'about']"
             routerLinkActive="active">
            {{ 'nav.about' | translate }}
          </a>
          <a class="mk-header__nav-link"
             [routerLink]="['/', currentLang(), 'contact']"
             routerLinkActive="active">
            {{ 'nav.contact' | translate }}
          </a>
        </nav>

        <!-- Desktop actions -->
        <div class="mk-header__actions">
          <button class="mk-header__lang-btn" (click)="toggleLang()" type="button">
            {{ 'nav.lang_toggle' | translate }}
          </button>
          <a class="mk-header__cta"
             [routerLink]="['/', currentLang(), 'get-started']">
            {{ 'nav.get_started' | translate }}
          </a>
        </div>

        <!-- Hamburger -->
        <button
          class="mk-header__hamburger"
          [class.open]="mobileOpen()"
          (click)="toggleMobile()"
          type="button"
          [attr.aria-expanded]="mobileOpen()"
          [attr.aria-label]="'nav.menu_toggle' | translate">
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>

      <!-- Mobile overlay -->
      @if (mobileOpen()) {
        <div class="mk-header__mobile-overlay" (click)="closeMobile()">
          <nav class="mk-header__mobile-nav" (click)="$event.stopPropagation()">
            <a class="mk-header__mobile-link"
               [routerLink]="['/', currentLang(), 'features']"
               routerLinkActive="active"
               (click)="closeMobile()">
              {{ 'nav.features' | translate }}
            </a>
            <a class="mk-header__mobile-link"
               [routerLink]="['/', currentLang(), 'pricing']"
               routerLinkActive="active"
               (click)="closeMobile()">
              {{ 'nav.pricing' | translate }}
            </a>
            <a class="mk-header__mobile-link"
               [routerLink]="['/', currentLang(), 'templates']"
               routerLinkActive="active"
               (click)="closeMobile()">
              {{ 'nav.templates' | translate }}
            </a>
            <a class="mk-header__mobile-link"
               [routerLink]="['/', currentLang(), 'about']"
               routerLinkActive="active"
               (click)="closeMobile()">
              {{ 'nav.about' | translate }}
            </a>
            <a class="mk-header__mobile-link"
               [routerLink]="['/', currentLang(), 'contact']"
               routerLinkActive="active"
               (click)="closeMobile()">
              {{ 'nav.contact' | translate }}
            </a>
            <div class="mk-header__mobile-actions">
              <button class="mk-header__lang-btn" (click)="toggleLang(); closeMobile()" type="button">
                {{ 'nav.lang_toggle' | translate }}
              </button>
              <a class="mk-header__cta"
                 [routerLink]="['/', currentLang(), 'get-started']"
                 (click)="closeMobile()">
                {{ 'nav.get_started' | translate }}
              </a>
            </div>
          </nav>
        </div>
      }
    </header>
  `,
  styles: [`
    .mk-header {
      position: fixed;
      inset-block-start: 0;
      inset-inline: 0;
      z-index: 100;
      transition: background var(--transition), border-color var(--transition);
      border-block-end: 1px solid transparent;
    }

    .mk-header.scrolled {
      background: rgba(0, 0, 0, 0.88);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border-block-end-color: var(--clr-border);
    }

    .mk-header__inner {
      max-inline-size: 1280px;
      margin-inline: auto;
      padding-inline: 1.5rem;
      padding-block: 1rem;
      display: flex;
      align-items: center;
      gap: 2rem;
    }

    .mk-header__logo {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      text-decoration: none;
      flex-shrink: 0;
    }

    .mk-header__logo-mark {
      display: flex;
      align-items: center;
    }

    .mk-header__logo-text {
      font-size: 1.25rem;
      font-weight: 700;
      color: var(--clr-text);
      letter-spacing: -0.02em;
    }

    .mk-header__nav {
      display: none;
      align-items: center;
      gap: 0.25rem;
      flex: 1;
    }

    @media (min-width: 64rem) {
      .mk-header__nav {
        display: flex;
      }
    }

    .mk-header__nav-link {
      padding: 0.5rem 0.875rem;
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--clr-muted);
      text-decoration: none;
      border-radius: var(--radius-sm);
      transition: color var(--transition), background var(--transition);
    }

    .mk-header__nav-link:hover,
    .mk-header__nav-link.active {
      color: var(--clr-text);
      background: var(--clr-surface-2);
    }

    .mk-header__actions {
      display: none;
      align-items: center;
      gap: 0.75rem;
      margin-inline-start: auto;
    }

    @media (min-width: 64rem) {
      .mk-header__actions {
        display: flex;
      }
    }

    .mk-header__lang-btn {
      background: none;
      border: 1px solid var(--clr-border-2);
      color: var(--clr-muted);
      padding: 0.375rem 0.75rem;
      border-radius: var(--radius-sm);
      font-size: 0.8125rem;
      font-weight: 500;
      cursor: pointer;
      transition: color var(--transition), border-color var(--transition);
    }

    .mk-header__lang-btn:hover {
      color: var(--clr-text);
      border-color: var(--clr-border);
    }

    .mk-header__cta {
      padding: 0.5rem 1.125rem;
      background: var(--clr-accent);
      color: var(--clr-white);
      text-decoration: none;
      border-radius: var(--radius-sm);
      font-size: 0.875rem;
      font-weight: 600;
      transition: background var(--transition), transform var(--transition);
    }

    .mk-header__cta:hover {
      background: var(--clr-accent-dark);
      transform: translateY(-1px);
    }

    .mk-header__hamburger {
      display: flex;
      flex-direction: column;
      gap: 5px;
      background: none;
      border: none;
      cursor: pointer;
      padding: 0.5rem;
      margin-inline-start: auto;
    }

    @media (min-width: 64rem) {
      .mk-header__hamburger {
        display: none;
      }
    }

    .mk-header__hamburger span {
      display: block;
      inline-size: 22px;
      block-size: 2px;
      background: var(--clr-text);
      border-radius: 2px;
      transition: transform 0.25s ease, opacity 0.25s ease;
      transform-origin: center;
    }

    .mk-header__hamburger.open span:nth-child(1) {
      transform: translateY(7px) rotate(45deg);
    }
    .mk-header__hamburger.open span:nth-child(2) {
      opacity: 0;
      transform: scaleX(0);
    }
    .mk-header__hamburger.open span:nth-child(3) {
      transform: translateY(-7px) rotate(-45deg);
    }

    .mk-header__mobile-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.7);
      backdrop-filter: blur(4px);
      z-index: 99;
      display: flex;
      flex-direction: column;
    }

    .mk-header__mobile-nav {
      background: var(--clr-surface);
      border-block-end: 1px solid var(--clr-border);
      padding: 5rem 1.5rem 2rem;
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .mk-header__mobile-link {
      display: block;
      padding: 0.875rem 1rem;
      font-size: 1.0625rem;
      font-weight: 500;
      color: var(--clr-text-2);
      text-decoration: none;
      border-radius: var(--radius-md);
      transition: background var(--transition), color var(--transition);
    }

    .mk-header__mobile-link:hover,
    .mk-header__mobile-link.active {
      background: var(--clr-surface-2);
      color: var(--clr-text);
    }

    .mk-header__mobile-actions {
      display: flex;
      gap: 0.75rem;
      margin-block-start: 1rem;
      padding-block-start: 1rem;
      border-block-start: 1px solid var(--clr-border);
    }

    .mk-header__mobile-actions .mk-header__cta {
      flex: 1;
      text-align: center;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeaderComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly mobileOpen = signal(false);
  readonly scrolled = signal(false);
  readonly currentLang = signal<string>('en');

  ngOnInit(): void {
    const lang = this.route.snapshot.paramMap.get('lang') ?? 'en';
    this.currentLang.set(lang === 'ar' ? 'ar' : 'en');
  }

  @HostListener('window:scroll')
  onScroll(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.scrolled.set(window.scrollY > 20);
    }
  }

  toggleMobile(): void {
    this.mobileOpen.update(v => !v);
  }

  closeMobile(): void {
    this.mobileOpen.set(false);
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
