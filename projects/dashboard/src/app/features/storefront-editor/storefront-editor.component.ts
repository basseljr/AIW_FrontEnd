import {
  ChangeDetectionStrategy,
  Component,
  Injectable,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

import { API_BASE_URL } from '@shared/api';

// ── Model ────────────────────────────────────────────────────────────────────

interface StorefrontSettings {
  // Header & Navigation
  logoUrl: string | null;
  announcementBarEnabled: boolean;
  announcementBarTextEn: string | null;
  announcementBarTextAr: string | null;
  announcementBarBgColor: string | null;
  // Homepage
  heroEnabled: boolean;
  heroTitleEn: string | null;
  heroTitleAr: string | null;
  heroSubtitleEn: string | null;
  heroSubtitleAr: string | null;
  heroImageUrl: string | null;
  featuredCategoriesEnabled: boolean;
  // Colors & Style
  buttonStyle: 'rounded' | 'square' | 'pill';
  // Footer
  footerShowAddress: boolean;
  footerShowPhone: boolean;
  footerShowSocialLinks: boolean;
  footerCopyrightTextEn: string | null;
  footerCopyrightTextAr: string | null;
}

type EditorTab = 'header' | 'homepage' | 'style' | 'footer';

// ── Service ──────────────────────────────────────────────────────────────────

@Injectable({ providedIn: 'root' })
export class StorefrontEditorService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  getSettings() {
    return this.http.get<StorefrontSettings>(
      `${this.baseUrl}/tenant-admin/storefront-settings`,
      { withCredentials: true }
    );
  }

  updateSettings(body: StorefrontSettings) {
    return this.http.put<StorefrontSettings>(
      `${this.baseUrl}/tenant-admin/storefront-settings`,
      body,
      { withCredentials: true }
    );
  }
}

// ── Component ─────────────────────────────────────────────────────────────────

@Component({
  selector: 'db-sfe',
  standalone: true,
  imports: [FormsModule, TranslateModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="db-sfe">
      <header class="db-sfe__header">
        <h1 class="db-sfe__title">{{ 'sfe.title' | translate }}</h1>
      </header>

      <!-- Tabs -->
      <div class="db-sfe__tabs" role="tablist">
        @for (tab of tabs; track tab.id) {
          <button
            class="db-sfe__tab"
            role="tab"
            [class.db-sfe__tab--active]="activeTab() === tab.id"
            (click)="switchTab(tab.id)"
          >{{ tab.labelKey | translate }}</button>
        }
      </div>

      <!-- Success banner -->
      @if (successMsg()) {
        <div class="db-sfe__success" role="status">
          {{ 'settings_page.save_success' | translate }}
        </div>
      }

      <!-- Error banner -->
      @if (saveError()) {
        <div class="db-sfe__error-banner" role="alert">
          {{ saveError() }}
        </div>
      }

      <!-- ── Header & Navigation tab ────────────────────────────────────── -->
      @if (activeTab() === 'header') {
        <div class="db-sfe__panel">
          @if (loading()) {
            <div class="db-sfe__shimmer-block db-sfe__shimmer-block--field"></div>
            <div class="db-sfe__shimmer-block db-sfe__shimmer-block--toggle"></div>
            <div class="db-sfe__shimmer-block db-sfe__shimmer-block--field"></div>
            <div class="db-sfe__shimmer-block db-sfe__shimmer-block--field"></div>
          } @else {
            <div class="db-sfe__field">
              <label class="db-sfe__label" for="sfe-logo-url">
                {{ 'sfe.header_logo_url' | translate }}
              </label>
              <input
                id="sfe-logo-url"
                class="db-sfe__input"
                type="url"
                [ngModel]="logoUrl ?? ''"
                (ngModelChange)="logoUrl = $event || null"
                placeholder="https://..."
              />
            </div>

            <div class="db-sfe__toggle-row">
              <label class="db-sfe__toggle-label" for="sfe-ann-enabled">
                {{ 'sfe.announcement_enabled' | translate }}
              </label>
              <input
                id="sfe-ann-enabled"
                class="db-sfe__checkbox"
                type="checkbox"
                [(ngModel)]="announcementBarEnabled"
              />
            </div>

            @if (announcementBarEnabled) {
              <div class="db-sfe__field">
                <label class="db-sfe__label" for="sfe-ann-text-en">
                  {{ 'sfe.announcement_text_en' | translate }}
                </label>
                <input
                  id="sfe-ann-text-en"
                  class="db-sfe__input"
                  type="text"
                  [ngModel]="announcementBarTextEn ?? ''"
                  (ngModelChange)="announcementBarTextEn = $event || null"
                />
              </div>

              <div class="db-sfe__field">
                <label class="db-sfe__label" for="sfe-ann-text-ar">
                  {{ 'sfe.announcement_text_ar' | translate }}
                </label>
                <input
                  id="sfe-ann-text-ar"
                  class="db-sfe__input"
                  type="text"
                  dir="rtl"
                  [ngModel]="announcementBarTextAr ?? ''"
                  (ngModelChange)="announcementBarTextAr = $event || null"
                />
              </div>

              <div class="db-sfe__field">
                <label class="db-sfe__label" for="sfe-ann-bg">
                  {{ 'sfe.announcement_bg_color' | translate }}
                </label>
                <input
                  id="sfe-ann-bg"
                  class="db-sfe__input db-sfe__input--narrow"
                  type="text"
                  [ngModel]="announcementBarBgColor ?? ''"
                  (ngModelChange)="announcementBarBgColor = $event || null"
                  placeholder="e.g. #F59E0B"
                />
              </div>
            }

            <button
              class="db-sfe__save-btn"
              type="button"
              [disabled]="saving()"
              (click)="handleSave()"
            >
              @if (saving()) { <span class="db-sfe__spinner" aria-hidden="true"></span> }
              {{ 'common.save' | translate }}
            </button>
          }
        </div>
      }

      <!-- ── Homepage tab ───────────────────────────────────────────────── -->
      @if (activeTab() === 'homepage') {
        <div class="db-sfe__panel">
          @if (loading()) {
            <div class="db-sfe__shimmer-block db-sfe__shimmer-block--toggle"></div>
            <div class="db-sfe__shimmer-block db-sfe__shimmer-block--field"></div>
            <div class="db-sfe__shimmer-block db-sfe__shimmer-block--field"></div>
            <div class="db-sfe__shimmer-block db-sfe__shimmer-block--field"></div>
            <div class="db-sfe__shimmer-block db-sfe__shimmer-block--toggle"></div>
          } @else {
            <div class="db-sfe__toggle-row">
              <label class="db-sfe__toggle-label" for="sfe-hero-enabled">
                {{ 'sfe.hero_enabled' | translate }}
              </label>
              <input
                id="sfe-hero-enabled"
                class="db-sfe__checkbox"
                type="checkbox"
                [(ngModel)]="heroEnabled"
              />
            </div>

            <div class="db-sfe__field">
              <label class="db-sfe__label" for="sfe-hero-title-en">
                {{ 'sfe.hero_title_en' | translate }}
              </label>
              <input
                id="sfe-hero-title-en"
                class="db-sfe__input"
                type="text"
                [ngModel]="heroTitleEn ?? ''"
                (ngModelChange)="heroTitleEn = $event || null"
              />
            </div>

            <div class="db-sfe__field">
              <label class="db-sfe__label" for="sfe-hero-title-ar">
                {{ 'sfe.hero_title_ar' | translate }}
              </label>
              <input
                id="sfe-hero-title-ar"
                class="db-sfe__input"
                type="text"
                dir="rtl"
                [ngModel]="heroTitleAr ?? ''"
                (ngModelChange)="heroTitleAr = $event || null"
              />
            </div>

            <div class="db-sfe__field">
              <label class="db-sfe__label" for="sfe-hero-sub-en">
                {{ 'sfe.hero_subtitle_en' | translate }}
              </label>
              <input
                id="sfe-hero-sub-en"
                class="db-sfe__input"
                type="text"
                [ngModel]="heroSubtitleEn ?? ''"
                (ngModelChange)="heroSubtitleEn = $event || null"
              />
            </div>

            <div class="db-sfe__field">
              <label class="db-sfe__label" for="sfe-hero-sub-ar">
                {{ 'sfe.hero_subtitle_ar' | translate }}
              </label>
              <input
                id="sfe-hero-sub-ar"
                class="db-sfe__input"
                type="text"
                dir="rtl"
                [ngModel]="heroSubtitleAr ?? ''"
                (ngModelChange)="heroSubtitleAr = $event || null"
              />
            </div>

            <div class="db-sfe__field">
              <label class="db-sfe__label" for="sfe-hero-image">
                {{ 'sfe.hero_image_url' | translate }}
              </label>
              <input
                id="sfe-hero-image"
                class="db-sfe__input"
                type="url"
                [ngModel]="heroImageUrl ?? ''"
                (ngModelChange)="heroImageUrl = $event || null"
                placeholder="https://..."
              />
            </div>

            <div class="db-sfe__toggle-row">
              <label class="db-sfe__toggle-label" for="sfe-feat-cats">
                {{ 'sfe.featured_categories_enabled' | translate }}
              </label>
              <input
                id="sfe-feat-cats"
                class="db-sfe__checkbox"
                type="checkbox"
                [(ngModel)]="featuredCategoriesEnabled"
              />
            </div>

            <button
              class="db-sfe__save-btn"
              type="button"
              [disabled]="saving()"
              (click)="handleSave()"
            >
              @if (saving()) { <span class="db-sfe__spinner" aria-hidden="true"></span> }
              {{ 'common.save' | translate }}
            </button>
          }
        </div>
      }

      <!-- ── Colors & Style tab ─────────────────────────────────────────── -->
      @if (activeTab() === 'style') {
        <div class="db-sfe__panel">
          @if (loading()) {
            <div class="db-sfe__shimmer-block db-sfe__shimmer-block--field"></div>
          } @else {
            <div class="db-sfe__field">
              <label class="db-sfe__label" for="sfe-btn-style">
                {{ 'sfe.style_button_style' | translate }}
              </label>
              <select
                id="sfe-btn-style"
                class="db-sfe__input db-sfe__input--narrow"
                [(ngModel)]="buttonStyle"
              >
                <option value="rounded">{{ 'sfe.style_btn_rounded' | translate }}</option>
                <option value="square">{{ 'sfe.style_btn_square' | translate }}</option>
                <option value="pill">{{ 'sfe.style_btn_pill' | translate }}</option>
              </select>
            </div>

            <button
              class="db-sfe__save-btn"
              type="button"
              [disabled]="saving()"
              (click)="handleSave()"
            >
              @if (saving()) { <span class="db-sfe__spinner" aria-hidden="true"></span> }
              {{ 'common.save' | translate }}
            </button>
          }
        </div>
      }

      <!-- ── Footer tab ─────────────────────────────────────────────────── -->
      @if (activeTab() === 'footer') {
        <div class="db-sfe__panel">
          @if (loading()) {
            <div class="db-sfe__shimmer-block db-sfe__shimmer-block--toggle"></div>
            <div class="db-sfe__shimmer-block db-sfe__shimmer-block--toggle"></div>
            <div class="db-sfe__shimmer-block db-sfe__shimmer-block--toggle"></div>
            <div class="db-sfe__shimmer-block db-sfe__shimmer-block--field"></div>
            <div class="db-sfe__shimmer-block db-sfe__shimmer-block--field"></div>
          } @else {
            <div class="db-sfe__toggle-row">
              <label class="db-sfe__toggle-label" for="sfe-footer-addr">
                {{ 'sfe.footer_show_address' | translate }}
              </label>
              <input
                id="sfe-footer-addr"
                class="db-sfe__checkbox"
                type="checkbox"
                [(ngModel)]="footerShowAddress"
              />
            </div>

            <div class="db-sfe__toggle-row">
              <label class="db-sfe__toggle-label" for="sfe-footer-phone">
                {{ 'sfe.footer_show_phone' | translate }}
              </label>
              <input
                id="sfe-footer-phone"
                class="db-sfe__checkbox"
                type="checkbox"
                [(ngModel)]="footerShowPhone"
              />
            </div>

            <div class="db-sfe__toggle-row">
              <label class="db-sfe__toggle-label" for="sfe-footer-social">
                {{ 'sfe.footer_show_social' | translate }}
              </label>
              <input
                id="sfe-footer-social"
                class="db-sfe__checkbox"
                type="checkbox"
                [(ngModel)]="footerShowSocialLinks"
              />
            </div>

            <div class="db-sfe__field">
              <label class="db-sfe__label" for="sfe-footer-copy-en">
                {{ 'sfe.footer_copyright_en' | translate }}
              </label>
              <input
                id="sfe-footer-copy-en"
                class="db-sfe__input"
                type="text"
                [ngModel]="footerCopyrightTextEn ?? ''"
                (ngModelChange)="footerCopyrightTextEn = $event || null"
              />
            </div>

            <div class="db-sfe__field">
              <label class="db-sfe__label" for="sfe-footer-copy-ar">
                {{ 'sfe.footer_copyright_ar' | translate }}
              </label>
              <input
                id="sfe-footer-copy-ar"
                class="db-sfe__input"
                type="text"
                dir="rtl"
                [ngModel]="footerCopyrightTextAr ?? ''"
                (ngModelChange)="footerCopyrightTextAr = $event || null"
              />
            </div>

            <button
              class="db-sfe__save-btn"
              type="button"
              [disabled]="saving()"
              (click)="handleSave()"
            >
              @if (saving()) { <span class="db-sfe__spinner" aria-hidden="true"></span> }
              {{ 'common.save' | translate }}
            </button>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .db-sfe {
      padding-block: var(--space-xl, 2rem);
      padding-inline: var(--space-xl, 2rem);
      max-inline-size: 800px;
    }

    .db-sfe__header { margin-block-end: 1.5rem; }

    .db-sfe__title {
      font-size: 1.375rem;
      font-weight: 700;
      color: var(--text);
      margin: 0;
    }

    /* ── Tab bar ── */
    .db-sfe__tabs {
      display: flex;
      gap: 0;
      border-block-end: 1px solid var(--border);
      margin-block-end: 1.5rem;
      overflow-x: auto;
    }

    .db-sfe__tab {
      padding-block: 0.75rem;
      padding-inline: 1rem;
      font-size: 0.875rem;
      font-weight: 500;
      font-family: inherit;
      color: var(--text-muted);
      background: transparent;
      border: none;
      border-block-end: 2px solid transparent;
      cursor: pointer;
      white-space: nowrap;
      transition: color var(--motion-fast), border-color var(--motion-fast);
    }

    .db-sfe__tab:hover { color: var(--text); }

    .db-sfe__tab--active {
      color: var(--accent);
      border-block-end-color: var(--accent);
      font-weight: 600;
    }

    /* ── Banners ── */
    .db-sfe__success {
      padding: 0.875rem 1rem;
      background: color-mix(in srgb, var(--success) 10%, transparent);
      border: 1px solid color-mix(in srgb, var(--success) 25%, transparent);
      border-radius: var(--radius-control);
      color: var(--success);
      font-size: 0.875rem;
      font-weight: 500;
      margin-block-end: 1rem;
    }

    .db-sfe__error-banner {
      padding: 0.875rem 1rem;
      background: color-mix(in srgb, var(--error) 8%, transparent);
      border: 1px solid color-mix(in srgb, var(--error) 20%, transparent);
      border-radius: var(--radius-control);
      color: var(--error);
      font-size: 0.875rem;
      margin-block-end: 1rem;
    }

    /* ── Panel ── */
    .db-sfe__panel {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-card);
      padding: 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 1.125rem;
    }

    /* ── Shimmer skeletons ── */
    .db-sfe__shimmer-block {
      border-radius: var(--radius-control);
      background: linear-gradient(
        90deg,
        var(--border) 25%,
        var(--surface-alt) 50%,
        var(--border) 75%
      );
      background-size: 200% 100%;
      animation: db-sfe-shimmer 1.4s infinite;
    }

    .db-sfe__shimmer-block--field {
      block-size: 56px;
      inline-size: 100%;
    }

    .db-sfe__shimmer-block--toggle {
      block-size: 32px;
      inline-size: 60%;
    }

    @keyframes db-sfe-shimmer {
      0%   { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }

    /* ── Fields ── */
    .db-sfe__field { display: flex; flex-direction: column; gap: 0.375rem; }

    .db-sfe__label { font-size: 0.875rem; font-weight: 600; color: var(--text); }

    .db-sfe__input {
      font-family: inherit;
      font-size: 0.875rem;
      color: var(--text);
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-control);
      padding-block: 0.5rem;
      padding-inline: 0.75rem;
      outline: none;
      block-size: 38px;
      inline-size: 100%;
      box-sizing: border-box;
      transition: border-color var(--motion-base) ease;
    }

    .db-sfe__input:focus {
      border-color: var(--accent);
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 15%, transparent);
    }

    .db-sfe__input--narrow { max-inline-size: 220px; }

    /* ── Toggle row ── */
    .db-sfe__toggle-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-block: 0.375rem;
    }

    .db-sfe__toggle-label { font-size: 0.875rem; color: var(--text); }

    .db-sfe__checkbox {
      inline-size: 18px;
      block-size: 18px;
      cursor: pointer;
      accent-color: var(--accent);
    }

    /* ── Save button ── */
    .db-sfe__save-btn {
      align-self: flex-start;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding-block: 0.5rem;
      padding-inline: 1.25rem;
      font-size: 0.875rem;
      font-weight: 600;
      font-family: inherit;
      background: var(--accent);
      color: var(--on-accent);
      border: none;
      border-radius: var(--radius-control);
      cursor: pointer;
      transition: background-color var(--motion-base) ease;
    }

    .db-sfe__save-btn:disabled { opacity: 0.6; cursor: not-allowed; }
    .db-sfe__save-btn:hover:not(:disabled) { background: var(--accent-hover); }

    .db-sfe__spinner {
      display: inline-block;
      inline-size: 14px;
      block-size: 14px;
      border: 2px solid rgba(255, 255, 255, 0.3);
      border-block-start-color: var(--on-accent);
      border-radius: 50%;
      animation: db-sfe-spin 0.7s linear infinite;
    }

    @keyframes db-sfe-spin { to { transform: rotate(360deg); } }
  `],
})
export class StorefrontEditorComponent implements OnInit {
  private readonly svc = inject(StorefrontEditorService);

  // ── UI state ────────────────────────────────────────────────────────────────
  readonly activeTab = signal<EditorTab>('header');
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly successMsg = signal(false);
  readonly saveError = signal<string | null>(null);

  // ── Tab definitions ─────────────────────────────────────────────────────────
  readonly tabs: Array<{ id: EditorTab; labelKey: string }> = [
    { id: 'header',   labelKey: 'sfe.tab_header' },
    { id: 'homepage', labelKey: 'sfe.tab_homepage' },
    { id: 'style',    labelKey: 'sfe.tab_style' },
    { id: 'footer',   labelKey: 'sfe.tab_footer' },
  ];

  // ── Form fields ─────────────────────────────────────────────────────────────
  // Header
  logoUrl: string | null = null;
  announcementBarEnabled = false;
  announcementBarTextEn: string | null = null;
  announcementBarTextAr: string | null = null;
  announcementBarBgColor: string | null = null;
  // Homepage
  heroEnabled = true;
  heroTitleEn: string | null = null;
  heroTitleAr: string | null = null;
  heroSubtitleEn: string | null = null;
  heroSubtitleAr: string | null = null;
  heroImageUrl: string | null = null;
  featuredCategoriesEnabled = true;
  // Style
  buttonStyle: 'rounded' | 'square' | 'pill' = 'rounded';
  // Footer
  footerShowAddress = true;
  footerShowPhone = true;
  footerShowSocialLinks = true;
  footerCopyrightTextEn: string | null = null;
  footerCopyrightTextAr: string | null = null;

  // ── Lifecycle ────────────────────────────────────────────────────────────────
  ngOnInit(): void {
    this.loadSettings();
  }

  switchTab(tab: EditorTab): void {
    this.activeTab.set(tab);
    this.successMsg.set(false);
    this.saveError.set(null);
  }

  // ── Load ────────────────────────────────────────────────────────────────────
  loadSettings(): void {
    this.loading.set(true);
    this.svc.getSettings().subscribe({
      next: (data) => {
        this.logoUrl = data.logoUrl ?? null;
        this.announcementBarEnabled = data.announcementBarEnabled ?? false;
        this.announcementBarTextEn = data.announcementBarTextEn ?? null;
        this.announcementBarTextAr = data.announcementBarTextAr ?? null;
        this.announcementBarBgColor = data.announcementBarBgColor ?? null;
        this.heroEnabled = data.heroEnabled ?? true;
        this.heroTitleEn = data.heroTitleEn ?? null;
        this.heroTitleAr = data.heroTitleAr ?? null;
        this.heroSubtitleEn = data.heroSubtitleEn ?? null;
        this.heroSubtitleAr = data.heroSubtitleAr ?? null;
        this.heroImageUrl = data.heroImageUrl ?? null;
        this.featuredCategoriesEnabled = data.featuredCategoriesEnabled ?? true;
        this.buttonStyle = data.buttonStyle ?? 'rounded';
        this.footerShowAddress = data.footerShowAddress ?? true;
        this.footerShowPhone = data.footerShowPhone ?? true;
        this.footerShowSocialLinks = data.footerShowSocialLinks ?? true;
        this.footerCopyrightTextEn = data.footerCopyrightTextEn ?? null;
        this.footerCopyrightTextAr = data.footerCopyrightTextAr ?? null;
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      },
    });
  }

  // ── Save ────────────────────────────────────────────────────────────────────
  handleSave(): void {
    this.saving.set(true);
    this.successMsg.set(false);
    this.saveError.set(null);

    const body: StorefrontSettings = {
      logoUrl: this.logoUrl,
      announcementBarEnabled: this.announcementBarEnabled,
      announcementBarTextEn: this.announcementBarTextEn,
      announcementBarTextAr: this.announcementBarTextAr,
      announcementBarBgColor: this.announcementBarBgColor,
      heroEnabled: this.heroEnabled,
      heroTitleEn: this.heroTitleEn,
      heroTitleAr: this.heroTitleAr,
      heroSubtitleEn: this.heroSubtitleEn,
      heroSubtitleAr: this.heroSubtitleAr,
      heroImageUrl: this.heroImageUrl,
      featuredCategoriesEnabled: this.featuredCategoriesEnabled,
      buttonStyle: this.buttonStyle,
      footerShowAddress: this.footerShowAddress,
      footerShowPhone: this.footerShowPhone,
      footerShowSocialLinks: this.footerShowSocialLinks,
      footerCopyrightTextEn: this.footerCopyrightTextEn,
      footerCopyrightTextAr: this.footerCopyrightTextAr,
    };

    this.svc.updateSettings(body).subscribe({
      next: () => {
        this.saving.set(false);
        this.successMsg.set(true);
        setTimeout(() => this.successMsg.set(false), 3000);
      },
      error: (err: any) => {
        const msg =
          err?.details?.length > 0
            ? err.details.map((d: any) => d.message).join(' ')
            : err?.message || 'Failed to save storefront settings.';
        this.saveError.set(msg);
        this.saving.set(false);
      },
    });
  }
}
