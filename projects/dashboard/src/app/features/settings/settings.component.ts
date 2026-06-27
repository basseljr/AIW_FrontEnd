import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

import { SettingsService } from '../../core/services/settings.service';
import { DashboardAuthService } from '../../core/services/dashboard-auth.service';
import {
  GeneralSettings,
  BusinessHour,
  DeliverySettings,
  SocialLinks,
  BrandingSettings,
  OrderSettings,
  NotificationSettings,
  TaxSettings,
  PaymentSettings,
  PaymentMethod,
  StaffAccessSettings,
  PaymentGatewayConfig,
  PaymentGatewayConfigInput,
  PaymentConfigTestResult,
  DangerZoneStatus,
  IntegrationSettings,
} from '../../core/models/settings.model';

type SettingsTab = 'general' | 'branding' | 'delivery' | 'social' | 'seo' | 'integrations' | 'payments' | 'orders' | 'notifications' | 'tax' | 'staff-access' | 'danger-zone';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
function dayIndex(name: string): number {
  const idx = DAY_NAMES.findIndex((d) => d.toLowerCase() === name?.toLowerCase());
  return idx >= 0 ? idx : 0;
}

function defaultBusinessHours(): BusinessHour[] {
  return [0, 1, 2, 3, 4, 5, 6].map((day) => ({
    dayOfWeek: day,
    openTime: '09:00',
    closeTime: '22:00',
    isClosed: false,
  }));
}

@Component({
  selector: 'db-settings',
  standalone: true,
  imports: [FormsModule, TranslateModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="db-set">
      <header class="db-set__header">
        <h1 class="db-set__title">{{ 'settings_page.title' | translate }}</h1>
      </header>

      <!-- Tabs -->
      <div class="db-set__tabs" role="tablist">
        @for (tab of tabs; track tab.id) {
          <button
            class="db-set__tab"
            role="tab"
            [class.db-set__tab--active]="activeTab() === tab.id"
            (click)="switchTab(tab.id)"
          >{{ tab.labelKey | translate }}</button>
        }
      </div>

      <!-- Success banner -->
      @if (successMsg()) {
        <div class="db-set__success" role="status">
          {{ 'settings_page.save_success' | translate }}
        </div>
      }

      <!-- Error banner -->
      @if (saveError()) {
        <div class="db-set__error-banner" role="alert">
          {{ saveError() }}
        </div>
      }

      <!-- General tab -->
      @if (activeTab() === 'general') {
        <div class="db-set__panel">
          @if (generalLoading()) {
            <div class="db-set__loading-msg">{{ 'common.loading' | translate }}</div>
          } @else {
            <div class="db-set__field">
              <label class="db-set__label" for="prep-time">{{ 'settings_page.general_prep_time' | translate }}</label>
              <input
                id="prep-time"
                class="db-set__input db-set__input--narrow"
                type="number"
                min="0"
                [(ngModel)]="preparationTime"
              />
            </div>

            <div class="db-set__section-title">{{ 'settings_page.general_business_hours' | translate }}</div>
            <div class="db-set__hours-table">
              <div class="db-set__hours-header">
                <span>{{ 'settings_page.general_day' | translate }}</span>
                <span>{{ 'settings_page.general_open' | translate }}</span>
                <span>{{ 'settings_page.general_close' | translate }}</span>
                <span>{{ 'settings_page.general_closed' | translate }}</span>
              </div>
              @for (hour of businessHours; track hour.dayOfWeek) {
                <div class="db-set__hours-row">
                  <span class="db-set__day-name">{{ dayName(hour.dayOfWeek) }}</span>
                  <input
                    class="db-set__input db-set__input--time"
                    type="time"
                    [(ngModel)]="hour.openTime"
                    [disabled]="hour.isClosed"
                  />
                  <input
                    class="db-set__input db-set__input--time"
                    type="time"
                    [(ngModel)]="hour.closeTime"
                    [disabled]="hour.isClosed"
                  />
                  <input
                    class="db-set__checkbox"
                    type="checkbox"
                    [(ngModel)]="hour.isClosed"
                  />
                </div>
              }
            </div>

            <button
              class="db-set__save-btn"
              type="button"
              [disabled]="saving()"
              (click)="saveGeneral()"
            >
              @if (saving()) { <span class="db-set__spinner" aria-hidden="true"></span> }
              {{ 'settings_page.save_btn' | translate }}
            </button>
          }
        </div>
      }

      <!-- Branding tab -->
      @if (activeTab() === 'branding') {
        <div class="db-set__panel">
          @if (brandingLoading()) {
            <div class="db-set__loading-msg">{{ 'common.loading' | translate }}</div>
          } @else {
            <div class="db-set__field">
              <label class="db-set__label" for="primary-color">{{ 'settings_page.branding_primary_color' | translate }}</label>
              <input id="primary-color" class="db-set__input" type="text" [(ngModel)]="brandingPrimaryColor" placeholder="#F59E0B" />
            </div>
            <div class="db-set__field">
              <label class="db-set__label" for="header-color">{{ 'settings_page.branding_header_color' | translate }}</label>
              <input id="header-color" class="db-set__input" type="text" [(ngModel)]="brandingHeaderColor" placeholder="#1a0a00" />
            </div>
            <div class="db-set__field">
              <label class="db-set__label" for="logo-url">{{ 'settings_page.branding_logo_url' | translate }}</label>
              <input id="logo-url" class="db-set__input" type="url" [(ngModel)]="brandingLogoUrl" placeholder="https://..." />
            </div>
            <div class="db-set__field">
              <label class="db-set__label" for="cover-url">{{ 'settings_page.branding_cover_url' | translate }}</label>
              <input id="cover-url" class="db-set__input" type="url" [(ngModel)]="brandingCoverUrl" placeholder="https://..." />
            </div>
            <button
              class="db-set__save-btn"
              type="button"
              [disabled]="saving()"
              (click)="saveBranding()"
            >
              @if (saving()) { <span class="db-set__spinner" aria-hidden="true"></span> }
              {{ 'settings_page.save_btn' | translate }}
            </button>
          }
        </div>
      }

      <!-- Delivery tab -->
      @if (activeTab() === 'delivery') {
        <div class="db-set__panel">
          @if (deliveryLoading()) {
            <div class="db-set__loading-msg">{{ 'common.loading' | translate }}</div>
          } @else {
            <div class="db-set__field">
              <label class="db-set__label" for="min-order">{{ 'settings_page.delivery_min_order' | translate }}</label>
              <input
                id="min-order"
                class="db-set__input db-set__input--narrow"
                type="number"
                min="0"
                step="0.001"
                [(ngModel)]="deliveryMinOrder"
              />
            </div>
            <div class="db-set__field">
              <label class="db-set__label" for="free-threshold">{{ 'settings_page.delivery_free_threshold' | translate }}</label>
              <input
                id="free-threshold"
                class="db-set__input db-set__input--narrow"
                type="number"
                min="0"
                step="0.001"
                [ngModel]="deliveryFreeThreshold ?? ''"
                (ngModelChange)="deliveryFreeThreshold = $event === '' ? null : +$event"
              />
            </div>

            <div class="db-set__field">
              <label class="db-set__label" for="delivery-fee-type">{{ 'settings_page.delivery_fee_type' | translate }}</label>
              <select
                id="delivery-fee-type"
                class="db-set__input db-set__input--narrow"
                [(ngModel)]="deliveryFeeType"
              >
                <option value="flat">{{ 'settings_page.delivery_fee_type_flat' | translate }}</option>
                <option value="distance">{{ 'settings_page.delivery_fee_type_distance' | translate }}</option>
                <option value="free">{{ 'settings_page.delivery_fee_type_free' | translate }}</option>
              </select>
            </div>

            @if (deliveryFeeType === 'flat') {
              <div class="db-set__field">
                <label class="db-set__label" for="flat-fee">{{ 'settings_page.delivery_flat_fee' | translate }}</label>
                <input
                  id="flat-fee"
                  class="db-set__input db-set__input--narrow"
                  type="number"
                  min="0"
                  step="0.001"
                  [ngModel]="deliveryFlatFee ?? ''"
                  (ngModelChange)="deliveryFlatFee = $event === '' ? null : +$event"
                />
              </div>
            }

            <div class="db-set__field">
              <label class="db-set__label" for="max-distance">{{ 'settings_page.delivery_max_distance' | translate }}</label>
              <input
                id="max-distance"
                class="db-set__input db-set__input--narrow"
                type="number"
                min="0"
                step="0.1"
                [ngModel]="deliveryMaxDistance ?? ''"
                (ngModelChange)="deliveryMaxDistance = $event === '' ? null : +$event"
              />
            </div>

            <div class="db-set__field">
              <label class="db-set__label" for="est-minutes">{{ 'settings_page.delivery_estimated_minutes' | translate }}</label>
              <input
                id="est-minutes"
                class="db-set__input db-set__input--narrow"
                type="number"
                min="0"
                step="1"
                [ngModel]="deliveryEstimatedMinutes ?? ''"
                (ngModelChange)="deliveryEstimatedMinutes = $event === '' ? null : +$event"
              />
            </div>

            @if (deliveryFeeType === 'distance') {
              <div class="db-set__section-title">{{ 'settings_page.delivery_distance_tiers' | translate }}</div>
              <div class="db-set__tiers-table">
                <div class="db-set__tiers-header">
                  <span>{{ 'settings_page.delivery_up_to_km' | translate }}</span>
                  <span>{{ 'settings_page.delivery_tier_fee' | translate }}</span>
                  <span></span>
                </div>
                @for (tier of deliveryDistanceTiers; track $index) {
                  <div class="db-set__tiers-row">
                    <input
                      class="db-set__input"
                      type="number"
                      min="0"
                      step="0.1"
                      [(ngModel)]="tier.upToKm"
                    />
                    <input
                      class="db-set__input"
                      type="number"
                      min="0"
                      step="0.001"
                      [(ngModel)]="tier.fee"
                    />
                    <button
                      class="db-set__tier-remove-btn"
                      type="button"
                      (click)="removeDistanceTier($index)"
                      aria-label="Remove tier"
                    >✕</button>
                  </div>
                }
                <button
                  class="db-set__tier-add-btn"
                  type="button"
                  (click)="addDistanceTier()"
                >{{ 'settings_page.delivery_add_tier' | translate }}</button>
              </div>
            }

            <div class="db-set__field">
              <label class="db-set__label" for="delivery-notes">{{ 'settings_page.delivery_notes' | translate }}</label>
              <input
                id="delivery-notes"
                class="db-set__input"
                type="text"
                maxlength="500"
                [ngModel]="deliveryNotes ?? ''"
                (ngModelChange)="deliveryNotes = $event || null"
              />
            </div>

            <button
              class="db-set__save-btn"
              type="button"
              [disabled]="saving()"
              (click)="saveDelivery()"
            >
              @if (saving()) { <span class="db-set__spinner" aria-hidden="true"></span> }
              {{ 'settings_page.save_btn' | translate }}
            </button>
          }
        </div>
      }

      <!-- Social Links tab -->
      @if (activeTab() === 'social') {
        <div class="db-set__panel">
          @if (socialLoading()) {
            <div class="db-set__loading-msg">{{ 'common.loading' | translate }}</div>
          } @else {
            @for (link of socialFields; track link.key) {
              <div class="db-set__field">
                <label class="db-set__label" [for]="'social-' + link.key">
                  {{ link.labelKey | translate }}
                </label>
                <input
                  [id]="'social-' + link.key"
                  class="db-set__input"
                  type="text"
                  [ngModel]="getSocialValue(link.key)"
                  (ngModelChange)="setSocialValue(link.key, $event)"
                  placeholder="https://..."
                />
              </div>
            }
            <button
              class="db-set__save-btn"
              type="button"
              [disabled]="saving()"
              (click)="saveSocial()"
            >
              @if (saving()) { <span class="db-set__spinner" aria-hidden="true"></span> }
              {{ 'settings_page.save_btn' | translate }}
            </button>
          }
        </div>
      }

      <!-- SEO tab -->
      @if (activeTab() === 'seo') {
        <div class="db-set__panel">
          @if (seoLoading()) {
            <div class="db-set__loading-msg">{{ 'common.loading' | translate }}</div>
          } @else {
            <div class="db-set__section-title">{{ 'settings_page.seo_meta_section' | translate }}</div>
            <div class="db-set__field">
              <label class="db-set__label" for="seo-title-en">{{ 'settings_page.seo_meta_title_en' | translate }}</label>
              <input id="seo-title-en" class="db-set__input" type="text" maxlength="120"
                [ngModel]="seoMetaTitleEn ?? ''" (ngModelChange)="seoMetaTitleEn = $event || null" />
            </div>
            <div class="db-set__field">
              <label class="db-set__label" for="seo-title-ar">{{ 'settings_page.seo_meta_title_ar' | translate }}</label>
              <input id="seo-title-ar" class="db-set__input" type="text" dir="rtl" maxlength="120"
                [ngModel]="seoMetaTitleAr ?? ''" (ngModelChange)="seoMetaTitleAr = $event || null" />
            </div>
            <div class="db-set__field">
              <label class="db-set__label" for="seo-desc-en">{{ 'settings_page.seo_meta_description_en' | translate }}</label>
              <textarea id="seo-desc-en" class="db-set__input db-set__textarea" maxlength="320"
                [ngModel]="seoMetaDescriptionEn ?? ''" (ngModelChange)="seoMetaDescriptionEn = $event || null"></textarea>
            </div>
            <div class="db-set__field">
              <label class="db-set__label" for="seo-desc-ar">{{ 'settings_page.seo_meta_description_ar' | translate }}</label>
              <textarea id="seo-desc-ar" class="db-set__textarea db-set__input" dir="rtl" maxlength="320"
                [ngModel]="seoMetaDescriptionAr ?? ''" (ngModelChange)="seoMetaDescriptionAr = $event || null"></textarea>
            </div>
            <div class="db-set__field">
              <label class="db-set__label" for="seo-keywords">{{ 'settings_page.seo_keywords' | translate }}</label>
              <input id="seo-keywords" class="db-set__input" type="text" maxlength="500"
                [ngModel]="seoKeywords ?? ''" (ngModelChange)="seoKeywords = $event || null"
                placeholder="keyword1, keyword2, keyword3" />
            </div>
            <div class="db-set__field">
              <label class="db-set__label" for="seo-canonical">{{ 'settings_page.seo_canonical_url' | translate }}</label>
              <input id="seo-canonical" class="db-set__input" type="url" maxlength="2048"
                [ngModel]="seoCanonicalUrl ?? ''" (ngModelChange)="seoCanonicalUrl = $event || null"
                placeholder="https://example.com/page" />
            </div>

            <div class="db-set__section-title">{{ 'settings_page.seo_tracking_section' | translate }}</div>
            <div class="db-set__field">
              <label class="db-set__label" for="seo-ga">{{ 'settings_page.seo_google_analytics' | translate }}</label>
              <input id="seo-ga" class="db-set__input db-set__input--narrow" type="text" maxlength="64"
                [ngModel]="seoGoogleAnalyticsId ?? ''" (ngModelChange)="seoGoogleAnalyticsId = $event || null"
                placeholder="G-XXXXXXXXXX" />
            </div>
            <div class="db-set__field">
              <label class="db-set__label" for="seo-fb">{{ 'settings_page.seo_facebook_pixel' | translate }}</label>
              <input id="seo-fb" class="db-set__input db-set__input--narrow" type="text" maxlength="64"
                [ngModel]="seoFacebookPixelId ?? ''" (ngModelChange)="seoFacebookPixelId = $event || null"
                placeholder="XXXXXXXXXXXXXXXXXX" />
            </div>

            <button class="db-set__save-btn" type="button" [disabled]="saving()" (click)="saveSeo()">
              @if (saving()) { <span class="db-set__spinner" aria-hidden="true"></span> }
              {{ 'settings_page.save_btn' | translate }}
            </button>
          }
        </div>
      }

      <!-- Integrations tab -->
      @if (activeTab() === 'integrations') {
        <div class="db-set__panel">
          @if (integrationsLoading()) {
            <div class="db-set__loading-msg">{{ 'common.loading' | translate }}</div>
          } @else {
            <div class="db-set__section-title">{{ 'settings_page.integrations_section_title' | translate }}</div>

            <div class="db-set__field">
              <label class="db-set__label" for="int-ga">{{ 'settings_page.integrations_google_analytics' | translate }}</label>
              <input id="int-ga" class="db-set__input db-set__input--narrow" type="text" maxlength="64"
                [ngModel]="integrationsGoogleAnalytics ?? ''"
                (ngModelChange)="integrationsGoogleAnalytics = $event || null"
                placeholder="G-XXXXXXXXXX" />
              <span class="db-set__hint">{{ 'settings_page.integrations_google_analytics_hint' | translate }}</span>
            </div>

            <div class="db-set__field">
              <label class="db-set__label" for="int-fb">{{ 'settings_page.integrations_facebook_pixel' | translate }}</label>
              <input id="int-fb" class="db-set__input db-set__input--narrow" type="text" maxlength="64"
                [ngModel]="integrationsFacebookPixel ?? ''"
                (ngModelChange)="integrationsFacebookPixel = $event || null" />
            </div>

            <div class="db-set__field">
              <label class="db-set__label" for="int-wa">{{ 'settings_page.integrations_whatsapp' | translate }}</label>
              <input id="int-wa" class="db-set__input db-set__input--narrow" type="text" maxlength="32"
                [ngModel]="integrationsWhatsApp ?? ''"
                (ngModelChange)="integrationsWhatsApp = $event || null"
                placeholder="+96599887766" />
              <span class="db-set__hint">{{ 'settings_page.integrations_whatsapp_hint' | translate }}</span>
            </div>

            <div class="db-set__field">
              <label class="db-set__label" for="int-domain">{{ 'settings_page.integrations_custom_domain' | translate }}</label>
              <input id="int-domain" class="db-set__input" type="text" maxlength="253"
                [ngModel]="integrationsCustomDomain ?? ''"
                (ngModelChange)="integrationsCustomDomain = $event || null"
                placeholder="shop.example.com" />
              <div class="db-set__dns-card" role="note">
                <div class="db-set__dns-title">{{ 'settings_page.integrations_custom_domain_hint' | translate }}</div>
                <div class="db-set__dns-body">{{ 'settings_page.integrations_custom_domain_dns' | translate }}</div>
              </div>
            </div>

            <div class="db-set__field">
              <label class="db-set__label" for="int-webhook">
                {{ 'settings_page.integrations_webhook' | translate }}
                <span class="db-set__phase2-badge">{{ 'settings_page.integrations_webhook_phase2' | translate }}</span>
              </label>
              <input id="int-webhook" class="db-set__input" type="url" maxlength="2048"
                [ngModel]="integrationsWebhook ?? ''"
                (ngModelChange)="integrationsWebhook = $event || null"
                placeholder="https://example.com/webhook" />
              <span class="db-set__hint">{{ 'settings_page.integrations_webhook_hint' | translate }}</span>
            </div>

            <button class="db-set__save-btn" type="button" [disabled]="saving()" (click)="saveIntegrations()">
              @if (saving()) { <span class="db-set__spinner" aria-hidden="true"></span> }
              {{ 'settings_page.save_btn' | translate }}
            </button>
          }
        </div>
      }

      <!-- Payments tab -->
      @if (activeTab() === 'payments') {
        <div class="db-set__panel">
          @if (paymentsLoading()) {
            <div class="db-set__loading-msg">{{ 'common.loading' | translate }}</div>
          } @else {
            <div class="db-set__section-title">{{ 'settings_page.payments_methods_title' | translate }}</div>
            <div class="db-set__pay-list">
              @for (method of paymentMethods; track method.key) {
                <div class="db-set__pay-row">
                  <div class="db-set__pay-info">
                    <span class="db-set__pay-name">{{ ('settings_page.payment_method_' + method.key) | translate }}</span>
                    <span class="db-set__pay-key">{{ method.key }}</span>
                  </div>
                  <input class="db-set__checkbox" type="checkbox" [(ngModel)]="method.isEnabled" />
                </div>
              }
            </div>
            <button class="db-set__save-btn" type="button" [disabled]="saving()" (click)="savePayments()">
              @if (saving()) { <span class="db-set__spinner" aria-hidden="true"></span> }
              {{ 'settings_page.save_btn' | translate }}
            </button>

            <!-- Payment Gateway Configuration -->
            <div class="db-set__section">
              <div class="db-set__section-header">
                <h3 class="db-set__section-title">{{ 'settings_page.gateway_config_title' | translate }}</h3>
                <button class="db-set__btn-primary" type="button" (click)="openAddGateway()">
                  + {{ 'settings_page.add_gateway' | translate }}
                </button>
              </div>

              @if (paymentConfigs().length === 0) {
                <p class="db-set__empty-hint">{{ 'settings_page.no_gateways' | translate }}</p>
              } @else {
                <div class="db-set__gateway-list">
                  @for (config of paymentConfigs(); track config.id) {
                    <div class="db-set__gateway-card">
                      <div class="db-set__gateway-card-header">
                        <span class="db-set__gateway-name">{{ providerLabel(config.providerKey) }}</span>
                        <div class="db-set__gateway-badges">
                          @if (config.isActive) {
                            <span class="db-set__badge db-set__badge--green">{{ 'settings_page.gateway_active' | translate }}</span>
                          } @else {
                            <span class="db-set__badge db-set__badge--neutral">{{ 'settings_page.gateway_inactive' | translate }}</span>
                          }
                          @if (config.isLiveMode) {
                            <span class="db-set__badge db-set__badge--amber">{{ 'settings_page.gateway_live' | translate }}</span>
                          } @else {
                            <span class="db-set__badge db-set__badge--blue">{{ 'settings_page.gateway_sandbox' | translate }}</span>
                          }
                        </div>
                      </div>
                      <div class="db-set__gateway-methods">
                        @for (m of config.enabledMethods; track m) {
                          <span class="db-set__method-chip">{{ m }}</span>
                        }
                      </div>
                      <div class="db-set__gateway-actions">
                        <button class="db-set__btn-ghost" type="button" (click)="openEditGateway(config)">
                          {{ 'common.edit' | translate }}
                        </button>
                        <button class="db-set__btn-ghost db-set__btn-ghost--danger" type="button" (click)="deleteGateway(config.id)">
                          {{ 'common.delete' | translate }}
                        </button>
                      </div>
                    </div>
                  }
                </div>
              }
            </div>

            <!-- Gateway Dialog -->
            @if (showGatewayDialog()) {
              <div class="db-set__dialog-overlay" (click)="cancelGatewayDialog()">
                <div class="db-set__dialog" (click)="$event.stopPropagation()" role="dialog" [attr.aria-label]="'settings_page.gateway_dialog_title' | translate">
                  <div class="db-set__dialog-header">
                    <h3 class="db-set__dialog-title">
                      {{ editingGateway() ? ('settings_page.edit_gateway' | translate) : ('settings_page.add_gateway' | translate) }}
                    </h3>
                    <button class="db-set__dialog-close" type="button" (click)="cancelGatewayDialog()" aria-label="Close">&#x00D7;</button>
                  </div>

                  <div class="db-set__dialog-body">
                    <!-- Provider selector -->
                    <div class="db-set__field">
                      <label class="db-set__label">{{ 'settings_page.gateway_provider' | translate }}</label>
                      <div class="db-set__radio-group">
                        <label class="db-set__radio-card" [class.db-set__radio-card--active]="gatewayForm.providerKey === 'myfatoorah'">
                          <input type="radio" name="provider" value="myfatoorah" [(ngModel)]="gatewayForm.providerKey" />
                          <span>MyFatoorah</span>
                        </label>
                        <label class="db-set__radio-card" [class.db-set__radio-card--active]="gatewayForm.providerKey === 'tap'">
                          <input type="radio" name="provider" value="tap" [(ngModel)]="gatewayForm.providerKey" />
                          <span>Tap Payments</span>
                        </label>
                      </div>
                    </div>

                    <!-- Sandbox/Live toggle with warning -->
                    <div class="db-set__field">
                      <label class="db-set__label">{{ 'settings_page.gateway_mode' | translate }}</label>
                      <div class="db-set__mode-toggle-row">
                        <label class="db-set__toggle-option" [class.db-set__toggle-option--active]="!gatewayForm.isLiveMode">
                          <input type="radio" name="mode" [value]="false" [(ngModel)]="gatewayForm.isLiveMode" (ngModelChange)="onLiveModeChange($event)" />
                          {{ 'settings_page.gateway_sandbox' | translate }}
                        </label>
                        <label class="db-set__toggle-option" [class.db-set__toggle-option--active]="gatewayForm.isLiveMode">
                          <input type="radio" name="mode" [value]="true" [(ngModel)]="gatewayForm.isLiveMode" (ngModelChange)="onLiveModeChange($event)" />
                          {{ 'settings_page.gateway_live' | translate }}
                        </label>
                      </div>
                      @if (liveModeWarning()) {
                        <div class="db-set__live-warning">&#x26A0; {{ 'settings_page.gateway_live_warning' | translate }}</div>
                      }
                    </div>

                    <!-- API Key -->
                    <div class="db-set__field">
                      <label class="db-set__label" for="apiKey">
                        {{ 'settings_page.gateway_api_key' | translate }}
                        @if (editingGateway()?.apiKeyMasked) {
                          <span class="db-set__masked-hint">({{ editingGateway()!.apiKeyMasked }})</span>
                        }
                      </label>
                      <div class="db-set__masked-input-wrap">
                        <input
                          id="apiKey"
                          class="db-set__input"
                          [type]="gatewayForm.showApiKey ? 'text' : 'password'"
                          [(ngModel)]="gatewayForm.apiKey"
                          [placeholder]="editingGateway() ? ('settings_page.api_key_leave_blank' | translate) : ''"
                        />
                        <button class="db-set__reveal-btn" type="button" (click)="gatewayForm.showApiKey = !gatewayForm.showApiKey">
                          {{ gatewayForm.showApiKey ? '&#x1F648;' : '&#x1F441;' }}
                        </button>
                      </div>
                    </div>

                    <!-- Webhook Secret -->
                    <div class="db-set__field">
                      <label class="db-set__label" for="webhookSecret">
                        {{ 'settings_page.gateway_webhook_secret' | translate }}
                        @if (editingGateway()?.webhookSecretMasked) {
                          <span class="db-set__masked-hint">({{ editingGateway()!.webhookSecretMasked }})</span>
                        }
                      </label>
                      <div class="db-set__masked-input-wrap">
                        <input
                          id="webhookSecret"
                          class="db-set__input"
                          [type]="gatewayForm.showWebhookSecret ? 'text' : 'password'"
                          [(ngModel)]="gatewayForm.webhookSecret"
                          [placeholder]="editingGateway() ? ('settings_page.webhook_leave_blank' | translate) : ''"
                        />
                        <button class="db-set__reveal-btn" type="button" (click)="gatewayForm.showWebhookSecret = !gatewayForm.showWebhookSecret">
                          {{ gatewayForm.showWebhookSecret ? '&#x1F648;' : '&#x1F441;' }}
                        </button>
                      </div>
                    </div>

                    <!-- Merchant ID -->
                    <div class="db-set__field">
                      <label class="db-set__label" for="merchantId">{{ 'settings_page.gateway_merchant_id' | translate }} ({{ 'item_detail.optional' | translate }})</label>
                      <input id="merchantId" class="db-set__input" type="text" [(ngModel)]="gatewayForm.merchantId" />
                    </div>

                    <!-- Enabled methods checkboxes -->
                    <div class="db-set__field">
                      <label class="db-set__label">{{ 'settings_page.gateway_methods' | translate }}</label>
                      <div class="db-set__checkbox-group">
                        @for (method of availableMethodsForProvider(gatewayForm.providerKey); track method) {
                          <label class="db-set__checkbox-item">
                            <input
                              type="checkbox"
                              [checked]="gatewayForm.enabledMethods.includes(method)"
                              (change)="toggleMethod(method)"
                            />
                            {{ method }}
                          </label>
                        }
                      </div>
                    </div>

                    <!-- Test Connection -->
                    <div class="db-set__test-row">
                      <button
                        class="db-set__btn-ghost"
                        type="button"
                        [disabled]="!gatewayForm.apiKey.trim() || testingGateway()"
                        (click)="testGatewayConnection()"
                      >
                        @if (testingGateway()) {
                          {{ 'settings_page.testing_connection' | translate }}
                        } @else {
                          {{ 'settings_page.test_connection' | translate }}
                        }
                      </button>
                      @if (gatewayTestResult(); as result) {
                        <span [class]="result.success ? 'db-set__test-ok' : 'db-set__test-fail'">
                          {{ result.success ? '&#x2705;' : '&#x274C;' }} {{ result.message }}
                        </span>
                      }
                    </div>

                    @if (gatewayError()) {
                      <div class="db-set__error-banner">{{ gatewayError() }}</div>
                    }
                  </div>

                  <div class="db-set__dialog-footer">
                    <button class="db-set__btn-ghost" type="button" (click)="cancelGatewayDialog()">
                      {{ 'common.cancel' | translate }}
                    </button>
                    <button
                      class="db-set__btn-primary"
                      type="button"
                      [disabled]="savingGateway()"
                      (click)="saveGateway()"
                    >
                      @if (savingGateway()) {
                        {{ 'settings_page.saving' | translate }}
                      } @else {
                        {{ 'common.save' | translate }}
                      }
                    </button>
                  </div>
                </div>
              </div>
            }
          }
        </div>
      }

      <!-- Notifications tab -->
      @if (activeTab() === 'notifications') {
        <div class="db-set__panel">
          @if (notificationsLoading()) {
            <div class="db-set__loading-msg">{{ 'common.loading' | translate }}</div>
          } @else {
            <div class="db-set__notif-grid">
              <div class="db-set__notif-header">
                <span></span>
                <span class="db-set__notif-ch">{{ 'settings_page.notif_email' | translate }}</span>
                <span class="db-set__notif-ch">{{ 'settings_page.notif_sms' | translate }}</span>
                <span class="db-set__notif-ch">{{ 'settings_page.notif_push' | translate }}</span>
              </div>
              @for (event of notifEvents; track event.key) {
                <div class="db-set__notif-row">
                  <span class="db-set__notif-event">{{ event.labelKey | translate }}</span>
                  <input class="db-set__checkbox" type="checkbox" [(ngModel)]="notifications[event.key].email" />
                  <input class="db-set__checkbox" type="checkbox" [(ngModel)]="notifications[event.key].sms" />
                  <input class="db-set__checkbox" type="checkbox" [(ngModel)]="notifications[event.key].push" />
                </div>
              }
            </div>
            <button class="db-set__save-btn" type="button" [disabled]="saving()" (click)="saveNotifications()">
              @if (saving()) { <span class="db-set__spinner" aria-hidden="true"></span> }
              {{ 'settings_page.save_btn' | translate }}
            </button>
          }
        </div>
      }

      <!-- Orders tab -->
      @if (activeTab() === 'orders') {
        <div class="db-set__panel">
          @if (ordersLoading()) {
            <div class="db-set__loading-msg">{{ 'common.loading' | translate }}</div>
          } @else {
            <div class="db-set__section-title">{{ 'settings_page.orders_order_types' | translate }}</div>
            <div class="db-set__toggle-row">
              <label class="db-set__toggle-label">{{ 'settings_page.orders_delivery' | translate }}</label>
              <input class="db-set__checkbox" type="checkbox" [(ngModel)]="ordersAllowDelivery" />
            </div>
            <div class="db-set__toggle-row">
              <label class="db-set__toggle-label">{{ 'settings_page.orders_pickup' | translate }}</label>
              <input class="db-set__checkbox" type="checkbox" [(ngModel)]="ordersAllowPickup" />
            </div>
            <div class="db-set__toggle-row">
              <label class="db-set__toggle-label">{{ 'settings_page.orders_dine_in' | translate }}</label>
              <input class="db-set__checkbox" type="checkbox" [(ngModel)]="ordersAllowDineIn" />
            </div>

            <div class="db-set__section-title">{{ 'settings_page.orders_automation' | translate }}</div>
            <div class="db-set__toggle-row">
              <label class="db-set__toggle-label">{{ 'settings_page.orders_auto_confirm' | translate }}</label>
              <input class="db-set__checkbox" type="checkbox" [(ngModel)]="ordersAutoConfirm" />
            </div>
            <div class="db-set__toggle-row">
              <label class="db-set__toggle-label">{{ 'settings_page.orders_scheduling' | translate }}</label>
              <input class="db-set__checkbox" type="checkbox" [(ngModel)]="ordersScheduling" />
            </div>

            <div class="db-set__field">
              <label class="db-set__label" for="order-prefix">{{ 'settings_page.orders_prefix' | translate }}</label>
              <input
                id="order-prefix"
                class="db-set__input db-set__input--narrow"
                type="text"
                maxlength="10"
                [ngModel]="ordersPrefix ?? ''"
                (ngModelChange)="ordersPrefix = $event || null"
                placeholder="ORD"
              />
            </div>

            <button
              class="db-set__save-btn"
              type="button"
              [disabled]="saving()"
              (click)="saveOrders()"
            >
              @if (saving()) { <span class="db-set__spinner" aria-hidden="true"></span> }
              {{ 'settings_page.save_btn' | translate }}
            </button>
          }
        </div>
      }

      <!-- Tax tab -->
      @if (activeTab() === 'tax') {
        <div class="db-set__panel">
          @if (taxLoading()) {
            <div class="db-set__loading-msg">{{ 'common.loading' | translate }}</div>
          } @else {
            <div class="db-set__toggle-row">
              <label class="db-set__toggle-label" for="tax-enabled">{{ 'settings_page.tax_enabled' | translate }}</label>
              <input id="tax-enabled" class="db-set__checkbox" type="checkbox" [(ngModel)]="taxEnabled" />
            </div>

            <div class="db-set__field">
              <label class="db-set__label" for="tax-name-en">{{ 'settings_page.tax_name_en' | translate }}</label>
              <input id="tax-name-en" class="db-set__input" type="text"
                [ngModel]="taxNameEn ?? ''" (ngModelChange)="taxNameEn = $event || null"
                placeholder="VAT" maxlength="100" />
            </div>
            <div class="db-set__field">
              <label class="db-set__label" for="tax-name-ar">{{ 'settings_page.tax_name_ar' | translate }}</label>
              <input id="tax-name-ar" class="db-set__input" type="text" dir="rtl"
                [ngModel]="taxNameAr ?? ''" (ngModelChange)="taxNameAr = $event || null"
                placeholder="ضريبة القيمة المضافة" maxlength="100" />
            </div>
            <div class="db-set__field">
              <label class="db-set__label" for="tax-rate">{{ 'settings_page.tax_rate' | translate }}</label>
              <input id="tax-rate" class="db-set__input db-set__input--narrow" type="number"
                min="0" max="100" step="0.01" [(ngModel)]="taxRate" />
            </div>
            <div class="db-set__toggle-row">
              <label class="db-set__toggle-label" for="tax-inclusive">{{ 'settings_page.tax_inclusive' | translate }}</label>
              <input id="tax-inclusive" class="db-set__checkbox" type="checkbox" [(ngModel)]="taxInclusive" />
            </div>
            <div class="db-set__field">
              <label class="db-set__label" for="tax-reg">{{ 'settings_page.tax_registration' | translate }}</label>
              <input id="tax-reg" class="db-set__input" type="text"
                [ngModel]="taxRegNumber ?? ''" (ngModelChange)="taxRegNumber = $event || null"
                maxlength="50" />
            </div>

            <button class="db-set__save-btn" type="button" [disabled]="saving()" (click)="saveTax()">
              @if (saving()) { <span class="db-set__spinner" aria-hidden="true"></span> }
              {{ 'settings_page.save_btn' | translate }}
            </button>
          }
        </div>
      }

      <!-- Staff & Access tab -->
      @if (activeTab() === 'staff-access') {
        <div class="db-set__panel">
          @if (staffAccessLoading()) {
            <div class="db-set__loading-msg">{{ 'common.loading' | translate }}</div>
          } @else {
            <div class="db-set__field">
              <label class="db-set__label" for="staff-default-role">{{ 'settings_page.staff_default_role' | translate }}</label>
              <select
                id="staff-default-role"
                class="db-set__input db-set__input--narrow"
                [(ngModel)]="staffDefaultRole"
              >
                <option value="staff">staff</option>
                <option value="manager">manager</option>
                <option value="driver">driver</option>
                <option value="kitchen">kitchen</option>
                <option value="accountant">accountant</option>
              </select>
            </div>

            <div class="db-set__toggle-row">
              <label class="db-set__toggle-label" for="staff-require-email">{{ 'settings_page.staff_require_email_verification' | translate }}</label>
              <input id="staff-require-email" class="db-set__checkbox" type="checkbox" [(ngModel)]="staffRequireEmailVerification" />
            </div>

            <div class="db-set__toggle-row">
              <label class="db-set__toggle-label" for="staff-auto-approve">{{ 'settings_page.staff_auto_approve' | translate }}</label>
              <input id="staff-auto-approve" class="db-set__checkbox" type="checkbox" [(ngModel)]="staffAutoApprove" />
            </div>

            <div class="db-set__field">
              <label class="db-set__label" for="staff-session-timeout">{{ 'settings_page.staff_session_timeout' | translate }}</label>
              <input
                id="staff-session-timeout"
                class="db-set__input db-set__input--narrow"
                type="number"
                min="1"
                step="1"
                [(ngModel)]="staffSessionTimeoutMinutes"
              />
            </div>

            <div class="db-set__toggle-row">
              <label class="db-set__toggle-label" for="staff-restrict-ip">{{ 'settings_page.staff_restrict_by_ip' | translate }}</label>
              <input id="staff-restrict-ip" class="db-set__checkbox" type="checkbox" [(ngModel)]="staffRestrictByIp" />
            </div>

            <button class="db-set__save-btn" type="button" [disabled]="saving()" (click)="saveStaffAccess()">
              @if (saving()) { <span class="db-set__spinner" aria-hidden="true"></span> }
              {{ 'settings_page.save_btn' | translate }}
            </button>
          }
        </div>
      }

      <!-- Danger Zone tab -->
      @if (activeTab() === 'danger-zone') {
        <div class="db-set__panel db-set__panel--danger">
          @if (dangerLoading()) {
            <div class="db-set__loading-msg">{{ 'common.loading' | translate }}</div>
          } @else {
            <!-- Section 1: Export -->
            <section class="db-set__danger-section">
              <h3 class="db-set__danger-title">{{ 'settings_page.danger_section_export_title' | translate }}</h3>
              <p class="db-set__danger-desc">{{ 'settings_page.danger_section_export_desc' | translate }}</p>
              <button
                class="db-set__danger-export-btn"
                type="button"
                [disabled]="exportLoading()"
                (click)="exportData()"
              >
                @if (exportLoading()) {
                  <span class="db-set__spinner" aria-hidden="true"></span>
                  {{ 'settings_page.danger_export_in_progress' | translate }}
                } @else {
                  {{ 'settings_page.danger_export_btn' | translate }}
                }
              </button>
            </section>

            <!-- Section 2: Suspend -->
            <section class="db-set__danger-section">
              <h3 class="db-set__danger-title">{{ 'settings_page.danger_section_suspend_title' | translate }}</h3>
              <p class="db-set__danger-desc">{{ 'settings_page.danger_section_suspend_desc' | translate }}</p>
              <div class="db-set__toggle-row">
                <label class="db-set__toggle-label" for="danger-suspend">{{ 'settings_page.danger_suspend_toggle' | translate }}</label>
                <input
                  id="danger-suspend"
                  class="db-set__checkbox"
                  type="checkbox"
                  [disabled]="suspendSaving()"
                  [checked]="isStorefrontSuspended()"
                  (change)="toggleSuspend($any($event.target).checked)"
                />
              </div>
            </section>

            <!-- Section 3: Delete (owner only) -->
            @if (currentUserRole() === 'owner') {
              <section class="db-set__danger-section db-set__danger-section--critical">
                <div class="db-set__danger-title-row">
                  <h3 class="db-set__danger-title db-set__danger-title--critical">{{ 'settings_page.danger_section_delete_title' | translate }}</h3>
                  <span class="db-set__owner-only-tag">{{ 'settings_page.danger_owner_only_note' | translate }}</span>
                </div>
                <p class="db-set__danger-desc">{{ 'settings_page.danger_section_delete_desc' | translate }}</p>

                @if (deletionScheduledAt()) {
                  <p class="db-set__danger-already-requested">
                    {{ 'settings_page.danger_delete_already_requested' | translate: { date: deletionScheduledAt() } }}
                  </p>
                } @else if (!showDeleteConfirm()) {
                  <button
                    class="db-set__danger-delete-btn"
                    type="button"
                    (click)="openDeleteConfirm()"
                  >
                    {{ 'settings_page.danger_delete_btn' | translate }}
                  </button>
                } @else {
                  <div class="db-set__danger-confirm-panel" role="alertdialog">
                    <h4 class="db-set__danger-confirm-title">{{ 'settings_page.danger_delete_confirm_title' | translate }}</h4>
                    <p class="db-set__danger-confirm-hint">{{ 'settings_page.danger_delete_confirm_hint' | translate }}</p>
                    <input
                      class="db-set__input db-set__danger-confirm-input"
                      type="text"
                      [(ngModel)]="deleteConfirmText"
                      autocomplete="off"
                      spellcheck="false"
                    />
                    <div class="db-set__danger-confirm-actions">
                      <button
                        class="db-set__btn-ghost"
                        type="button"
                        (click)="cancelDeleteConfirm()"
                      >{{ 'common.cancel' | translate }}</button>
                      <button
                        class="db-set__danger-delete-btn"
                        type="button"
                        [disabled]="deleteConfirmText !== 'DELETE' || deleteSaving()"
                        (click)="confirmDelete()"
                      >
                        @if (deleteSaving()) { <span class="db-set__spinner" aria-hidden="true"></span> }
                        {{ 'settings_page.danger_delete_confirm_btn' | translate }}
                      </button>
                    </div>
                  </div>
                }
              </section>
            }
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .db-set {
      padding-block: var(--space-xl, 2rem);
      padding-inline: var(--space-xl, 2rem);
      max-inline-size: 800px;
    }

    .db-set__header { margin-block-end: 1.5rem; }

    .db-set__title {
      font-size: 1.375rem;
      font-weight: 700;
      color: var(--text);
      margin: 0;
    }

    .db-set__tabs {
      display: flex;
      gap: 0;
      border-block-end: 1px solid var(--border);
      margin-block-end: 1.5rem;
      overflow-x: auto;
    }

    .db-set__tab {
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

    .db-set__tab:hover { color: var(--text); }

    .db-set__tab--active {
      color: var(--accent);
      border-block-end-color: var(--accent);
      font-weight: 600;
    }

    .db-set__success {
      padding: 0.875rem 1rem;
      background: color-mix(in srgb, var(--success) 10%, transparent);
      border: 1px solid color-mix(in srgb, var(--success) 25%, transparent);
      border-radius: var(--radius-control);
      color: var(--success);
      font-size: 0.875rem;
      font-weight: 500;
      margin-block-end: 1rem;
    }

    .db-set__error-banner {
      padding: 0.875rem 1rem;
      background: color-mix(in srgb, var(--error) 8%, transparent);
      border: 1px solid color-mix(in srgb, var(--error) 20%, transparent);
      border-radius: var(--radius-control);
      color: var(--error);
      font-size: 0.875rem;
      margin-block-end: 1rem;
    }

    .db-set__panel {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-card);
      padding: 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 1.125rem;
    }

    .db-set__panel--stub {
      align-items: center;
      padding-block: 3rem;
    }

    .db-set__stub-text {
      color: var(--text-muted);
      font-size: 0.9375rem;
      margin: 0;
    }

    .db-set__loading-msg { color: var(--text-muted); font-size: 0.875rem; }

    .db-set__field { display: flex; flex-direction: column; gap: 0.375rem; }

    .db-set__label { font-size: 0.875rem; font-weight: 600; color: var(--text); }

    .db-set__input {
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
      box-sizing: border-box;
      transition: border-color var(--motion-base) ease;
    }

    .db-set__input:focus {
      border-color: var(--accent);
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 15%, transparent);
    }

    .db-set__input:disabled { opacity: 0.5; cursor: not-allowed; }

    .db-set__input--narrow { max-inline-size: 200px; }
    .db-set__input--time { max-inline-size: 140px; }

    .db-set__textarea {
      font-family: inherit;
      font-size: 0.875rem;
      color: var(--text);
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-control);
      padding-block: 0.5rem;
      padding-inline: 0.75rem;
      outline: none;
      block-size: auto;
      min-block-size: 80px;
      resize: vertical;
      box-sizing: border-box;
    }

    .db-set__textarea:focus {
      border-color: var(--accent);
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 15%, transparent);
    }

    .db-set__checkbox { inline-size: 18px; block-size: 18px; cursor: pointer; accent-color: var(--accent); }

    .db-set__section-title {
      font-size: 0.875rem;
      font-weight: 700;
      color: var(--text);
      padding-block-end: 0.25rem;
      border-block-end: 1px solid var(--border);
    }

    .db-set__hours-table { display: flex; flex-direction: column; gap: 0.5rem; }

    .db-set__hours-header {
      display: grid;
      grid-template-columns: 120px 1fr 1fr 60px;
      gap: 0.75rem;
      align-items: center;
      font-size: 0.75rem;
      font-weight: 700;
      color: var(--text-subtle);
      text-transform: uppercase;
      letter-spacing: 0.05em;
      padding-inline: 0.25rem;
    }

    .db-set__hours-row {
      display: grid;
      grid-template-columns: 120px 1fr 1fr 60px;
      gap: 0.75rem;
      align-items: center;
      padding: 0.5rem 0.25rem;
      border-radius: var(--radius-control);
      transition: background-color var(--motion-fast) ease;
    }

    .db-set__hours-row:hover { background: var(--surface-alt); }

    .db-set__day-name { font-size: 0.875rem; font-weight: 500; color: var(--text); }

    .db-set__save-btn {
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

    .db-set__save-btn:disabled { opacity: 0.6; cursor: not-allowed; }
    .db-set__save-btn:hover:not(:disabled) { background: var(--accent-hover); }

    .db-set__spinner {
      display: inline-block;
      inline-size: 14px;
      block-size: 14px;
      border: 2px solid rgba(255,255,255,0.3);
      border-block-start-color: var(--on-accent);
      border-radius: 50%;
      animation: db-set-spin 0.7s linear infinite;
    }

    @keyframes db-set-spin { to { transform: rotate(360deg); } }

    .db-set__toggle-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-block: 0.375rem;
    }
    .db-set__toggle-label { font-size: 0.875rem; color: var(--text); }

    .db-set__notif-grid { display: flex; flex-direction: column; gap: 0.25rem; }
    .db-set__notif-header, .db-set__notif-row {
      display: grid;
      grid-template-columns: 1fr 60px 60px 60px;
      gap: 0.5rem;
      align-items: center;
      padding-block: 0.375rem;
      padding-inline: 0.25rem;
    }
    .db-set__notif-header { font-size: 0.75rem; font-weight: 700; color: var(--text-subtle); text-transform: uppercase; letter-spacing: 0.05em; }
    .db-set__notif-row:hover { background: var(--surface-alt); border-radius: var(--radius-control); }
    .db-set__notif-ch { text-align: center; }
    .db-set__notif-event { font-size: 0.875rem; color: var(--text); }

    .db-set__pay-list { display: flex; flex-direction: column; gap: 0.5rem; }
    .db-set__pay-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0.75rem;
      border: 1px solid var(--border);
      border-radius: var(--radius-control);
      background: var(--surface-alt);
    }
    .db-set__pay-info { display: flex; flex-direction: column; gap: 0.125rem; }
    .db-set__pay-name { font-size: 0.875rem; font-weight: 600; color: var(--text); }
    .db-set__pay-key { font-size: 0.75rem; color: var(--text-muted); }

    .db-set__tiers-table { display: flex; flex-direction: column; gap: 0.375rem; }

    .db-set__tiers-header {
      display: grid;
      grid-template-columns: 1fr 1fr 40px;
      gap: 0.5rem;
      align-items: center;
      font-size: 0.75rem;
      font-weight: 700;
      color: var(--text-subtle);
      text-transform: uppercase;
      letter-spacing: 0.05em;
      padding-inline: 0.25rem;
    }

    .db-set__tiers-row {
      display: grid;
      grid-template-columns: 1fr 1fr 40px;
      gap: 0.5rem;
      align-items: center;
    }

    .db-set__tier-remove-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      inline-size: 30px;
      block-size: 30px;
      font-size: 0.75rem;
      font-family: inherit;
      background: transparent;
      color: var(--error);
      border: 1px solid color-mix(in srgb, var(--error) 30%, transparent);
      border-radius: var(--radius-control);
      cursor: pointer;
      transition: background-color var(--motion-fast) ease;
    }
    .db-set__tier-remove-btn:hover { background: color-mix(in srgb, var(--error) 8%, transparent); }

    .db-set__tier-add-btn {
      align-self: flex-start;
      display: inline-flex;
      align-items: center;
      gap: 0.375rem;
      padding-block: 0.375rem;
      padding-inline: 0.875rem;
      font-size: 0.8125rem;
      font-weight: 600;
      font-family: inherit;
      background: transparent;
      color: var(--accent);
      border: 1px solid var(--accent);
      border-radius: var(--radius-control);
      cursor: pointer;
      transition: background-color var(--motion-fast) ease;
      margin-block-start: 0.25rem;
    }
    .db-set__tier-add-btn:hover { background: color-mix(in srgb, var(--accent) 8%, transparent); }

    /* ── Gateway Section ─────────────────────────────────────────────── */

    .db-set__section {
      display: flex;
      flex-direction: column;
      gap: 0.875rem;
      padding-block-start: 1rem;
      border-block-start: 1px solid var(--border);
    }

    .db-set__section-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
    }

    .db-set__btn-primary {
      display: inline-flex;
      align-items: center;
      gap: 0.375rem;
      padding-block: 0.4375rem;
      padding-inline: 1rem;
      font-size: 0.8125rem;
      font-weight: 600;
      font-family: inherit;
      background: var(--accent);
      color: var(--on-accent);
      border: none;
      border-radius: var(--radius-control);
      cursor: pointer;
      transition: background-color var(--motion-base) ease;
    }
    .db-set__btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
    .db-set__btn-primary:hover:not(:disabled) { background: var(--accent-hover); }

    .db-set__btn-ghost {
      display: inline-flex;
      align-items: center;
      gap: 0.375rem;
      padding-block: 0.375rem;
      padding-inline: 0.875rem;
      font-size: 0.8125rem;
      font-weight: 500;
      font-family: inherit;
      background: transparent;
      color: var(--text-muted);
      border: 1px solid var(--border);
      border-radius: var(--radius-control);
      cursor: pointer;
      transition: background-color var(--motion-fast) ease, color var(--motion-fast) ease;
    }
    .db-set__btn-ghost:hover:not(:disabled) { background: var(--surface-alt); color: var(--text); }
    .db-set__btn-ghost:disabled { opacity: 0.5; cursor: not-allowed; }

    .db-set__btn-ghost--danger { color: var(--error); border-color: color-mix(in srgb, var(--error) 30%, transparent); }
    .db-set__btn-ghost--danger:hover:not(:disabled) { background: color-mix(in srgb, var(--error) 8%, transparent); color: var(--error); }

    .db-set__empty-hint {
      font-size: 0.875rem;
      color: var(--text-muted);
      margin: 0;
      padding-block: 0.5rem;
    }

    .db-set__gateway-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .db-set__gateway-card {
      display: flex;
      flex-direction: column;
      gap: 0.625rem;
      padding: 1rem;
      border: 1px solid var(--border);
      border-radius: var(--radius-card);
      background: var(--surface-alt);
    }

    .db-set__gateway-card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
    }

    .db-set__gateway-name {
      font-size: 0.9375rem;
      font-weight: 700;
      color: var(--text);
    }

    .db-set__gateway-badges {
      display: flex;
      flex-wrap: wrap;
      gap: 0.375rem;
    }

    .db-set__badge {
      display: inline-flex;
      align-items: center;
      padding-block: 0.1875rem;
      padding-inline: 0.5rem;
      font-size: 0.6875rem;
      font-weight: 600;
      border-radius: 100px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .db-set__badge--green {
      background: color-mix(in srgb, var(--success) 15%, transparent);
      color: var(--success);
    }
    .db-set__badge--amber {
      background: color-mix(in srgb, var(--warning, #F59E0B) 15%, transparent);
      color: var(--warning, #F59E0B);
    }
    .db-set__badge--blue {
      background: color-mix(in srgb, var(--info, #3B82F6) 15%, transparent);
      color: var(--info, #3B82F6);
    }
    .db-set__badge--neutral {
      background: color-mix(in srgb, var(--text-muted) 15%, transparent);
      color: var(--text-muted);
    }

    .db-set__gateway-methods {
      display: flex;
      flex-wrap: wrap;
      gap: 0.375rem;
    }

    .db-set__method-chip {
      display: inline-flex;
      align-items: center;
      padding-block: 0.1875rem;
      padding-inline: 0.5rem;
      font-size: 0.75rem;
      font-weight: 500;
      color: var(--text-muted);
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-control);
    }

    .db-set__gateway-actions {
      display: flex;
      gap: 0.5rem;
      padding-block-start: 0.25rem;
      border-block-start: 1px solid var(--border);
    }

    /* ── Dialog ──────────────────────────────────────────────────────── */

    .db-set__dialog-overlay {
      position: fixed;
      inset: 0;
      background: color-mix(in srgb, var(--bg, #000) 60%, transparent);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      padding: 1rem;
      overflow-y: auto;
    }

    .db-set__dialog {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-card);
      inline-size: 100%;
      max-inline-size: 520px;
      max-block-size: 90vh;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      box-shadow: 0 20px 40px color-mix(in srgb, var(--bg, #000) 40%, transparent);
    }

    .db-set__dialog-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      padding-block: 1rem;
      padding-inline: 1.25rem;
      border-block-end: 1px solid var(--border);
    }

    .db-set__dialog-title {
      font-size: 1rem;
      font-weight: 700;
      color: var(--text);
      margin: 0;
    }

    .db-set__dialog-close {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      inline-size: 28px;
      block-size: 28px;
      font-size: 1.125rem;
      line-height: 1;
      background: transparent;
      color: var(--text-muted);
      border: none;
      border-radius: var(--radius-control);
      cursor: pointer;
      transition: background-color var(--motion-fast) ease, color var(--motion-fast) ease;
    }
    .db-set__dialog-close:hover { background: var(--surface-alt); color: var(--text); }

    .db-set__dialog-body {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      padding: 1.25rem;
      flex: 1;
    }

    .db-set__dialog-footer {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 0.75rem;
      padding-block: 1rem;
      padding-inline: 1.25rem;
      border-block-start: 1px solid var(--border);
    }

    /* ── Gateway form fields ─────────────────────────────────────────── */

    .db-set__radio-group {
      display: flex;
      gap: 0.75rem;
    }

    .db-set__radio-card {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding-block: 0.5rem;
      padding-inline: 0.875rem;
      border: 1px solid var(--border);
      border-radius: var(--radius-control);
      cursor: pointer;
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--text-muted);
      background: var(--surface);
      transition: border-color var(--motion-fast) ease, color var(--motion-fast) ease, background-color var(--motion-fast) ease;
    }
    .db-set__radio-card--active {
      border-color: var(--accent);
      color: var(--accent);
      background: color-mix(in srgb, var(--accent) 8%, transparent);
    }
    .db-set__radio-card input[type="radio"] { accent-color: var(--accent); }

    .db-set__mode-toggle-row {
      display: flex;
      gap: 0.75rem;
    }

    .db-set__toggle-option {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding-block: 0.4375rem;
      padding-inline: 0.875rem;
      border: 1px solid var(--border);
      border-radius: var(--radius-control);
      cursor: pointer;
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--text-muted);
      background: var(--surface);
      transition: border-color var(--motion-fast) ease, color var(--motion-fast) ease, background-color var(--motion-fast) ease;
    }
    .db-set__toggle-option--active {
      border-color: var(--accent);
      color: var(--accent);
      background: color-mix(in srgb, var(--accent) 8%, transparent);
    }
    .db-set__toggle-option input[type="radio"] { accent-color: var(--accent); }

    .db-set__live-warning {
      margin-block-start: 0.5rem;
      padding: 0.625rem 0.875rem;
      background: color-mix(in srgb, var(--warning, #F59E0B) 12%, transparent);
      border: 1px solid color-mix(in srgb, var(--warning, #F59E0B) 30%, transparent);
      border-radius: var(--radius-control);
      font-size: 0.8125rem;
      font-weight: 500;
      color: var(--warning, #F59E0B);
    }

    .db-set__masked-input-wrap {
      display: flex;
      gap: 0;
    }
    .db-set__masked-input-wrap .db-set__input {
      flex: 1;
      border-start-end-radius: 0;
      border-end-end-radius: 0;
      border-inline-end: none;
    }

    .db-set__reveal-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding-block: 0;
      padding-inline: 0.625rem;
      block-size: 38px;
      background: var(--surface-alt);
      border: 1px solid var(--border);
      border-start-start-radius: 0;
      border-end-start-radius: 0;
      border-start-end-radius: var(--radius-control);
      border-end-end-radius: var(--radius-control);
      cursor: pointer;
      font-size: 1rem;
      transition: background-color var(--motion-fast) ease;
    }
    .db-set__reveal-btn:hover { background: var(--border); }

    .db-set__masked-hint {
      font-size: 0.75rem;
      font-weight: 400;
      color: var(--text-muted);
      margin-inline-start: 0.375rem;
    }

    .db-set__checkbox-group {
      display: flex;
      flex-wrap: wrap;
      gap: 0.625rem;
    }

    .db-set__checkbox-item {
      display: flex;
      align-items: center;
      gap: 0.375rem;
      font-size: 0.875rem;
      color: var(--text);
      cursor: pointer;
    }
    .db-set__checkbox-item input[type="checkbox"] { accent-color: var(--accent); inline-size: 16px; block-size: 16px; cursor: pointer; }

    .db-set__test-row {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.75rem;
      padding-block-start: 0.25rem;
    }

    .db-set__test-ok {
      font-size: 0.8125rem;
      font-weight: 500;
      color: var(--success);
    }

    .db-set__test-fail {
      font-size: 0.8125rem;
      font-weight: 500;
      color: var(--error);
    }

    /* ── Integrations tab ─────────────────────────────────────────────── */

    .db-set__hint {
      display: block;
      font-size: 0.75rem;
      color: var(--text-muted);
      margin-block-start: 0.375rem;
    }

    .db-set__dns-card {
      margin-block-start: 0.625rem;
      padding: 0.875rem 1rem;
      border: 1px solid var(--border);
      border-radius: var(--radius-control);
      background: var(--surface-alt);
    }
    .db-set__dns-title {
      font-size: 0.8125rem;
      font-weight: 600;
      color: var(--text);
      margin-block-end: 0.375rem;
    }
    .db-set__dns-body {
      font-size: 0.8125rem;
      color: var(--text-muted);
      line-height: 1.5;
    }

    .db-set__phase2-badge {
      display: inline-block;
      margin-inline-start: 0.5rem;
      padding: 0.125rem 0.5rem;
      font-size: 0.6875rem;
      font-weight: 600;
      letter-spacing: 0.02em;
      color: var(--accent);
      background: color-mix(in srgb, var(--accent) 12%, transparent);
      border: 1px solid color-mix(in srgb, var(--accent) 30%, transparent);
      border-radius: 999px;
      vertical-align: middle;
    }

    /* ── Danger Zone ─────────────────────────────────────────────────── */

    .db-set__panel--danger {
      border-color: color-mix(in srgb, var(--error) 25%, var(--border));
    }

    .db-set__danger-section {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      padding-block: 1rem;
      border-block-end: 1px solid var(--border);
    }
    .db-set__danger-section:last-child { border-block-end: none; padding-block-end: 0.25rem; }
    .db-set__danger-section:first-child { padding-block-start: 0.25rem; }

    .db-set__danger-section--critical {
      padding-block-start: 1.25rem;
      margin-block-start: 0.25rem;
      background: color-mix(in srgb, var(--error) 4%, transparent);
      border-radius: var(--radius-control);
      padding-inline: 1rem;
      border: 1px solid color-mix(in srgb, var(--error) 18%, transparent);
    }

    .db-set__danger-title {
      font-size: 0.9375rem;
      font-weight: 700;
      color: var(--text);
      margin: 0;
    }

    .db-set__danger-title--critical { color: var(--error); }

    .db-set__danger-title-row {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      flex-wrap: wrap;
    }

    .db-set__owner-only-tag {
      display: inline-flex;
      align-items: center;
      padding-block: 0.125rem;
      padding-inline: 0.5rem;
      font-size: 0.6875rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--text-muted);
      background: color-mix(in srgb, var(--text-muted) 12%, transparent);
      border-radius: 100px;
    }

    .db-set__danger-desc {
      font-size: 0.8125rem;
      color: var(--text-muted);
      margin: 0;
      line-height: 1.5;
    }

    .db-set__danger-export-btn {
      align-self: flex-start;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding-block: 0.5rem;
      padding-inline: 1rem;
      font-size: 0.8125rem;
      font-weight: 600;
      font-family: inherit;
      background: var(--surface-alt);
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: var(--radius-control);
      cursor: pointer;
      transition: background-color var(--motion-fast) ease, border-color var(--motion-fast) ease;
      margin-block-start: 0.25rem;
    }
    .db-set__danger-export-btn:disabled { opacity: 0.6; cursor: not-allowed; }
    .db-set__danger-export-btn:hover:not(:disabled) {
      background: var(--surface);
      border-color: var(--accent);
    }

    .db-set__danger-delete-btn {
      align-self: flex-start;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding-block: 0.5rem;
      padding-inline: 1rem;
      font-size: 0.8125rem;
      font-weight: 600;
      font-family: inherit;
      background: var(--error);
      color: var(--on-accent, #fff);
      border: 1px solid var(--error);
      border-radius: var(--radius-control);
      cursor: pointer;
      transition: opacity var(--motion-fast) ease;
      margin-block-start: 0.25rem;
    }
    .db-set__danger-delete-btn:disabled { opacity: 0.5; cursor: not-allowed; }
    .db-set__danger-delete-btn:hover:not(:disabled) { opacity: 0.9; }

    .db-set__danger-already-requested {
      font-size: 0.8125rem;
      color: var(--error);
      font-weight: 500;
      margin: 0;
      padding: 0.625rem 0.75rem;
      background: color-mix(in srgb, var(--error) 10%, transparent);
      border-radius: var(--radius-control);
      margin-block-start: 0.5rem;
    }

    .db-set__danger-confirm-panel {
      display: flex;
      flex-direction: column;
      gap: 0.625rem;
      padding: 1rem;
      background: var(--surface);
      border: 1px solid color-mix(in srgb, var(--error) 30%, transparent);
      border-radius: var(--radius-control);
      margin-block-start: 0.5rem;
    }

    .db-set__danger-confirm-title {
      font-size: 0.875rem;
      font-weight: 700;
      color: var(--error);
      margin: 0;
    }

    .db-set__danger-confirm-hint {
      font-size: 0.8125rem;
      color: var(--text-muted);
      margin: 0;
    }

    .db-set__danger-confirm-input {
      letter-spacing: 0.05em;
      font-weight: 600;
    }

    .db-set__danger-confirm-actions {
      display: flex;
      gap: 0.5rem;
      justify-content: flex-end;
      margin-block-start: 0.25rem;
    }
  `],
})
export class SettingsComponent implements OnInit {
  private readonly settingsService = inject(SettingsService);
  private readonly authService = inject(DashboardAuthService);

  readonly activeTab = signal<SettingsTab>('general');
  readonly saving = signal(false);
  readonly successMsg = signal(false);
  readonly saveError = signal<string | null>(null);
  readonly generalLoading = signal(false);
  readonly brandingLoading = signal(false);
  readonly deliveryLoading = signal(false);
  readonly socialLoading = signal(false);
  readonly seoLoading = signal(false);
  readonly ordersLoading = signal(false);
  readonly notificationsLoading = signal(false);
  readonly taxLoading = signal(false);
  readonly paymentsLoading = signal(false);
  readonly staffAccessLoading = signal(false);
  readonly integrationsLoading = signal(false);
  private integrationsLoaded = false;

  // Danger Zone signals
  readonly dangerLoading = signal(false);
  readonly exportLoading = signal(false);
  readonly suspendSaving = signal(false);
  readonly isStorefrontSuspended = signal(false);
  readonly deletionRequestedAt = signal<string | null>(null);
  readonly deletionScheduledAt = signal<string | null>(null);
  readonly showDeleteConfirm = signal(false);
  readonly deleteSaving = signal(false);
  readonly currentUserRole = signal<string | null>(null);
  deleteConfirmText = '';

  // Gateway config signals
  readonly paymentConfigs = signal<PaymentGatewayConfig[]>([]);
  readonly showGatewayDialog = signal(false);
  readonly editingGateway = signal<PaymentGatewayConfig | null>(null);
  readonly gatewayTestResult = signal<PaymentConfigTestResult | null>(null);
  readonly testingGateway = signal(false);
  readonly savingGateway = signal(false);
  readonly gatewayError = signal<string | null>(null);
  readonly liveModeWarning = signal(false);

  readonly gatewayForm = {
    providerKey: 'myfatoorah' as 'myfatoorah' | 'tap',
    isActive: true,
    isLiveMode: false,
    apiKey: '',
    webhookSecret: '',
    showApiKey: false,
    showWebhookSecret: false,
    merchantId: '',
    displayName: '',
    enabledMethods: [] as string[],
  };

  // General
  preparationTime = 30;
  businessHours: BusinessHour[] = defaultBusinessHours();

  // Branding
  brandingPrimaryColor = '';
  brandingHeaderColor = '';
  brandingLogoUrl = '';
  brandingCoverUrl = '';

  // Delivery
  deliveryMinOrder = 0;
  deliveryFreeThreshold: number | null = null;
  deliveryFeeType: 'flat' | 'distance' | 'free' = 'flat';
  deliveryFlatFee: number | null = null;
  deliveryMaxDistance: number | null = null;
  deliveryEstimatedMinutes: number | null = null;
  deliveryDistanceTiers: Array<{ upToKm: number; fee: number }> = [];
  deliveryNotes: string | null = null;

  // Staff & Access
  staffDefaultRole = 'staff';
  staffRequireEmailVerification = true;
  staffAutoApprove = false;
  staffSessionTimeoutMinutes = 1440;
  staffRestrictByIp = false;
  staffAllowedIpRanges: string[] = [];

  // Social
  socialLinks: SocialLinks = { instagram: null, twitter: null, facebook: null, whatsapp: null, tiktok: null };

  // SEO
  seoMetaTitleEn: string | null = null;
  seoMetaTitleAr: string | null = null;
  seoMetaDescriptionEn: string | null = null;
  seoMetaDescriptionAr: string | null = null;
  seoKeywords: string | null = null;
  seoGoogleAnalyticsId: string | null = null;
  seoFacebookPixelId: string | null = null;
  seoCanonicalUrl: string | null = null;

  // Integrations
  integrationsGoogleAnalytics: string | null = null;
  integrationsFacebookPixel: string | null = null;
  integrationsWhatsApp: string | null = null;
  integrationsCustomDomain: string | null = null;
  integrationsWebhook: string | null = null;

  // Orders
  ordersAutoConfirm = false;
  ordersAllowDelivery = true;
  ordersAllowPickup = true;
  ordersAllowDineIn = false;
  ordersPrefix: string | null = null;
  ordersScheduling = false;

  // Notifications
  notifications: NotificationSettings = {
    newOrder: { email: true, sms: false, push: true },
    orderStatusUpdate: { email: true, sms: false, push: true },
    newCustomer: { email: true, sms: false, push: false },
    lowStock: { email: true, sms: false, push: false },
    paymentReceived: { email: true, sms: false, push: false },
    orderCancelled: { email: true, sms: false, push: true },
  };

  // Tax
  taxEnabled = false;
  taxNameEn: string | null = null;
  taxNameAr: string | null = null;
  taxRate = 0;
  taxInclusive = false;
  taxRegNumber: string | null = null;

  // Payments
  paymentMethods: PaymentMethod[] = [
    { key: 'cash', isEnabled: true },
    { key: 'knet', isEnabled: false },
    { key: 'card', isEnabled: false },
  ];

  readonly notifEvents: Array<{ key: keyof NotificationSettings; labelKey: string }> = [
    { key: 'newOrder',          labelKey: 'settings_page.notif_event_new_order' },
    { key: 'orderStatusUpdate', labelKey: 'settings_page.notif_event_status_update' },
    { key: 'newCustomer',       labelKey: 'settings_page.notif_event_new_customer' },
    { key: 'lowStock',          labelKey: 'settings_page.notif_event_low_stock' },
    { key: 'paymentReceived',   labelKey: 'settings_page.notif_event_payment' },
    { key: 'orderCancelled',    labelKey: 'settings_page.notif_event_cancelled' },
  ];

  readonly socialFields: Array<{ key: keyof SocialLinks; labelKey: string }> = [
    { key: 'instagram', labelKey: 'settings_page.social_instagram' },
    { key: 'twitter', labelKey: 'settings_page.social_twitter' },
    { key: 'facebook', labelKey: 'settings_page.social_facebook' },
    { key: 'whatsapp', labelKey: 'settings_page.social_whatsapp' },
    { key: 'tiktok', labelKey: 'settings_page.social_tiktok' },
  ];

  readonly tabs: Array<{ id: SettingsTab; labelKey: string }> = [
    { id: 'general',      labelKey: 'settings_page.tab_general' },
    { id: 'branding',     labelKey: 'settings_page.tab_branding' },
    { id: 'delivery',     labelKey: 'settings_page.tab_delivery' },
    { id: 'social',       labelKey: 'settings_page.tab_social' },
    { id: 'seo',          labelKey: 'settings_page.tab_seo' },
    { id: 'integrations', labelKey: 'settings_page.tab_integrations' },
    { id: 'payments',     labelKey: 'settings_page.tab_payments' },
    { id: 'orders',       labelKey: 'settings_page.tab_orders' },
    { id: 'notifications', labelKey: 'settings_page.tab_notifications' },
    { id: 'tax',          labelKey: 'settings_page.tab_tax' },
    { id: 'staff-access', labelKey: 'settings_page.tab_staff_access' },
    { id: 'danger-zone',  labelKey: 'settings_page.tab_danger_zone' },
  ];

  ngOnInit(): void {
    this.currentUserRole.set(this.authService.currentUser()?.role ?? null);
    this.loadGeneral();
    this.loadBranding();
    this.loadDelivery();
    this.loadSocial();
    this.loadSeo();
    this.loadOrders();
    this.loadNotifications();
    this.loadTax();
    this.loadPayments();
    this.loadStaffAccess();
    this.loadPaymentConfigs();
    this.loadDangerZone();
  }

  switchTab(tab: SettingsTab): void {
    this.activeTab.set(tab);
    this.successMsg.set(false);
    this.saveError.set(null);
    if (tab === 'integrations' && !this.integrationsLoaded) {
      this.loadIntegrations();
    }
  }

  // ── Load methods ────────────────────────────────────────────────────────────

  loadGeneral(): void {
    this.generalLoading.set(true);
    this.settingsService.getGeneral().subscribe({
      next: (data: any) => {
        this.preparationTime = data.preparationTime ?? 30;
        const mapped: BusinessHour[] = (data.businessHours ?? []).map((h: any) => ({
          dayOfWeek: dayIndex(h.dayOfWeek),
          openTime: h.opensAt ?? '09:00',
          closeTime: h.closesAt ?? '22:00',
          isClosed: !h.isOpen,
        }));
        this.businessHours = mapped.length > 0 ? mapped : defaultBusinessHours();
        this.generalLoading.set(false);
      },
      error: () => this.generalLoading.set(false),
    });
  }

  loadBranding(): void {
    this.brandingLoading.set(true);
    this.settingsService.getBranding().subscribe({
      next: (data) => {
        this.brandingPrimaryColor = data.primaryColor ?? '';
        this.brandingHeaderColor = data.headerFooterColor ?? '';
        this.brandingLogoUrl = data.logoUrl ?? '';
        this.brandingCoverUrl = data.coverPhotoUrl ?? '';
        this.brandingLoading.set(false);
      },
      error: () => this.brandingLoading.set(false),
    });
  }

  loadDelivery(): void {
    this.deliveryLoading.set(true);
    this.settingsService.getDelivery().subscribe({
      next: (data) => {
        this.deliveryMinOrder = data.minOrderAmount;
        this.deliveryFreeThreshold = data.freeDeliveryThreshold;
        this.deliveryFeeType = data.deliveryFeeType ?? 'flat';
        this.deliveryFlatFee = data.flatDeliveryFee;
        this.deliveryMaxDistance = data.maxDeliveryDistanceKm;
        this.deliveryEstimatedMinutes = data.estimatedDeliveryMinutes;
        this.deliveryDistanceTiers = [...(data.distanceTiers ?? [])];
        this.deliveryNotes = data.deliveryNotes;
        this.deliveryLoading.set(false);
      },
      error: () => this.deliveryLoading.set(false),
    });
  }

  loadSocial(): void {
    this.socialLoading.set(true);
    this.settingsService.getSocialLinks().subscribe({
      next: (data) => {
        this.socialLinks = { ...data };
        this.socialLoading.set(false);
      },
      error: () => this.socialLoading.set(false),
    });
  }

  loadSeo(): void {
    this.seoLoading.set(true);
    this.settingsService.getSeo().subscribe({
      next: (data: any) => {
        this.seoMetaTitleEn = data.metaTitleEn ?? null;
        this.seoMetaTitleAr = data.metaTitleAr ?? null;
        this.seoMetaDescriptionEn = data.metaDescriptionEn ?? null;
        this.seoMetaDescriptionAr = data.metaDescriptionAr ?? null;
        this.seoKeywords = data.keywords ?? null;
        this.seoGoogleAnalyticsId = data.googleAnalyticsId ?? null;
        this.seoFacebookPixelId = data.facebookPixelId ?? null;
        this.seoCanonicalUrl = data.canonicalUrl ?? null;
        this.seoLoading.set(false);
      },
      error: () => this.seoLoading.set(false),
    });
  }

  loadOrders(): void {
    this.ordersLoading.set(true);
    this.settingsService.getOrders().subscribe({
      next: (data) => {
        this.ordersAutoConfirm = data.autoConfirmOrders ?? false;
        this.ordersAllowDelivery = data.allowDelivery ?? true;
        this.ordersAllowPickup = data.allowPickup ?? true;
        this.ordersAllowDineIn = data.allowDineIn ?? false;
        this.ordersPrefix = data.orderNumberPrefix ?? null;
        this.ordersScheduling = data.schedulingEnabled ?? false;
        this.ordersLoading.set(false);
      },
      error: () => this.ordersLoading.set(false),
    });
  }

  loadNotifications(): void {
    this.notificationsLoading.set(true);
    this.settingsService.getNotifications().subscribe({
      next: (data) => {
        this.notifications = {
          newOrder: data.newOrder ?? { email: true, sms: false, push: true },
          orderStatusUpdate: data.orderStatusUpdate ?? { email: true, sms: false, push: true },
          newCustomer: data.newCustomer ?? { email: true, sms: false, push: false },
          lowStock: data.lowStock ?? { email: true, sms: false, push: false },
          paymentReceived: data.paymentReceived ?? { email: true, sms: false, push: false },
          orderCancelled: data.orderCancelled ?? { email: true, sms: false, push: true },
        };
        this.notificationsLoading.set(false);
      },
      error: () => this.notificationsLoading.set(false),
    });
  }

  // ── Save methods ────────────────────────────────────────────────────────────

  private handleSave<T>(obs: import('rxjs').Observable<T>): void {
    this.saving.set(true);
    this.successMsg.set(false);
    this.saveError.set(null);

    obs.subscribe({
      next: () => {
        this.saving.set(false);
        this.successMsg.set(true);
        setTimeout(() => this.successMsg.set(false), 3000);
      },
      error: (err: any) => {
        const msg = err?.details?.length > 0
          ? err.details.map((d: any) => d.message).join(' ')
          : (err?.message || 'Failed to save settings.');
        this.saveError.set(msg);
        this.saving.set(false);
      },
    });
  }

  saveGeneral(): void {
    const body: any = {
      preparationTime: this.preparationTime,
      businessHours: this.businessHours.map((h) => ({
        dayOfWeek: DAY_NAMES[h.dayOfWeek],
        isOpen: !h.isClosed,
        opensAt: h.isClosed ? null : h.openTime,
        closesAt: h.isClosed ? null : h.closeTime,
      })),
    };
    this.handleSave(this.settingsService.updateGeneral(body));
  }

  saveBranding(): void {
    this.handleSave(this.settingsService.updateBranding({
      primaryColor: this.brandingPrimaryColor || null,
      headerFooterColor: this.brandingHeaderColor || null,
      logoUrl: this.brandingLogoUrl || null,
      faviconUrl: null,
      coverPhotoUrl: this.brandingCoverUrl || null,
    }));
  }

  saveDelivery(): void {
    this.handleSave(this.settingsService.updateDelivery({
      minOrderAmount: this.deliveryMinOrder,
      freeDeliveryThreshold: this.deliveryFreeThreshold,
      deliveryFeeType: this.deliveryFeeType,
      flatDeliveryFee: this.deliveryFlatFee,
      maxDeliveryDistanceKm: this.deliveryMaxDistance,
      estimatedDeliveryMinutes: this.deliveryEstimatedMinutes,
      distanceTiers: [...this.deliveryDistanceTiers],
      deliveryNotes: this.deliveryNotes,
    }));
  }

  saveSocial(): void {
    this.handleSave(this.settingsService.updateSocialLinks({ ...this.socialLinks }));
  }

  saveSeo(): void {
    this.handleSave(this.settingsService.updateSeo({
      metaTitleEn: this.seoMetaTitleEn || null,
      metaTitleAr: this.seoMetaTitleAr || null,
      metaDescriptionEn: this.seoMetaDescriptionEn || null,
      metaDescriptionAr: this.seoMetaDescriptionAr || null,
      keywords: this.seoKeywords || null,
      googleAnalyticsId: this.seoGoogleAnalyticsId || null,
      facebookPixelId: this.seoFacebookPixelId || null,
      canonicalUrl: this.seoCanonicalUrl || null,
    }));
  }

  saveOrders(): void {
    this.handleSave(this.settingsService.updateOrders({
      autoConfirmOrders: this.ordersAutoConfirm,
      allowDelivery: this.ordersAllowDelivery,
      allowPickup: this.ordersAllowPickup,
      allowDineIn: this.ordersAllowDineIn,
      orderNumberPrefix: this.ordersPrefix || null,
      schedulingEnabled: this.ordersScheduling,
    }));
  }

  saveNotifications(): void {
    this.handleSave(this.settingsService.updateNotifications({ ...this.notifications }));
  }

  loadTax(): void {
    this.taxLoading.set(true);
    this.settingsService.getTax().subscribe({
      next: (data) => {
        this.taxEnabled = data.isEnabled ?? false;
        this.taxNameEn = data.taxNameEn ?? null;
        this.taxNameAr = data.taxNameAr ?? null;
        this.taxRate = data.taxRate ?? 0;
        this.taxInclusive = data.taxInclusive ?? false;
        this.taxRegNumber = data.registrationNumber ?? null;
        this.taxLoading.set(false);
      },
      error: () => this.taxLoading.set(false),
    });
  }

  saveTax(): void {
    this.handleSave(this.settingsService.updateTax({
      isEnabled: this.taxEnabled,
      taxNameEn: this.taxNameEn || null,
      taxNameAr: this.taxNameAr || null,
      taxRate: this.taxRate,
      taxInclusive: this.taxInclusive,
      registrationNumber: this.taxRegNumber || null,
    }));
  }

  loadIntegrations(): void {
    this.integrationsLoading.set(true);
    this.settingsService.getIntegrations().subscribe({
      next: (data) => {
        this.integrationsGoogleAnalytics = data.googleAnalyticsId ?? null;
        this.integrationsFacebookPixel = data.facebookPixelId ?? null;
        this.integrationsWhatsApp = data.whatsappBusinessNumber ?? null;
        this.integrationsCustomDomain = data.customDomain ?? null;
        this.integrationsWebhook = data.webhookUrl ?? null;
        this.integrationsLoaded = true;
        this.integrationsLoading.set(false);
      },
      error: () => this.integrationsLoading.set(false),
    });
  }

  saveIntegrations(): void {
    this.handleSave(this.settingsService.updateIntegrations({
      googleAnalyticsId: this.integrationsGoogleAnalytics || null,
      facebookPixelId: this.integrationsFacebookPixel || null,
      whatsappBusinessNumber: this.integrationsWhatsApp || null,
      customDomain: this.integrationsCustomDomain || null,
      webhookUrl: this.integrationsWebhook || null,
    }));
  }

  loadPayments(): void {
    this.paymentsLoading.set(true);
    this.settingsService.getPaymentMethods().subscribe({
      next: (data) => {
        if (data.methods && data.methods.length > 0) {
          this.paymentMethods = [...data.methods];
        }
        this.paymentsLoading.set(false);
      },
      error: () => this.paymentsLoading.set(false),
    });
  }

  savePayments(): void {
    this.handleSave(this.settingsService.updatePaymentMethods({ methods: [...this.paymentMethods] }));
  }

  loadStaffAccess(): void {
    this.staffAccessLoading.set(true);
    this.settingsService.getStaffAccess().subscribe({
      next: (data) => {
        this.staffDefaultRole = data.defaultInviteRole ?? 'staff';
        this.staffRequireEmailVerification = data.requireEmailVerification ?? true;
        this.staffAutoApprove = data.autoApproveStaff ?? false;
        this.staffSessionTimeoutMinutes = data.sessionTimeoutMinutes ?? 1440;
        this.staffRestrictByIp = data.restrictByIp ?? false;
        this.staffAllowedIpRanges = [...(data.allowedIpRanges ?? [])];
        this.staffAccessLoading.set(false);
      },
      error: () => this.staffAccessLoading.set(false),
    });
  }

  saveStaffAccess(): void {
    this.handleSave(this.settingsService.updateStaffAccess({
      defaultInviteRole: this.staffDefaultRole,
      requireEmailVerification: this.staffRequireEmailVerification,
      autoApproveStaff: this.staffAutoApprove,
      sessionTimeoutMinutes: this.staffSessionTimeoutMinutes,
      restrictByIp: this.staffRestrictByIp,
      allowedIpRanges: [...this.staffAllowedIpRanges],
    }));
  }

  // ── Payment Gateway methods ──────────────────────────────────────────────────

  loadPaymentConfigs(): void {
    this.settingsService.getPaymentConfigs().subscribe(configs => this.paymentConfigs.set(configs));
  }

  openAddGateway(): void {
    this.editingGateway.set(null);
    this.gatewayForm.providerKey = 'myfatoorah';
    this.gatewayForm.isActive = true;
    this.gatewayForm.isLiveMode = false;
    this.gatewayForm.apiKey = '';
    this.gatewayForm.webhookSecret = '';
    this.gatewayForm.merchantId = '';
    this.gatewayForm.displayName = '';
    this.gatewayForm.enabledMethods = [];
    this.gatewayForm.showApiKey = false;
    this.gatewayForm.showWebhookSecret = false;
    this.gatewayTestResult.set(null);
    this.gatewayError.set(null);
    this.liveModeWarning.set(false);
    this.showGatewayDialog.set(true);
  }

  openEditGateway(config: PaymentGatewayConfig): void {
    this.editingGateway.set(config);
    this.gatewayForm.providerKey = config.providerKey;
    this.gatewayForm.isActive = config.isActive;
    this.gatewayForm.isLiveMode = config.isLiveMode;
    this.gatewayForm.apiKey = '';
    this.gatewayForm.webhookSecret = '';
    this.gatewayForm.merchantId = config.merchantId ?? '';
    this.gatewayForm.displayName = config.displayName ?? '';
    this.gatewayForm.enabledMethods = [...config.enabledMethods];
    this.gatewayForm.showApiKey = false;
    this.gatewayForm.showWebhookSecret = false;
    this.gatewayTestResult.set(null);
    this.gatewayError.set(null);
    this.liveModeWarning.set(false);
    this.showGatewayDialog.set(true);
  }

  cancelGatewayDialog(): void {
    this.showGatewayDialog.set(false);
    this.editingGateway.set(null);
  }

  onLiveModeChange(value: boolean): void {
    this.gatewayForm.isLiveMode = value;
    this.liveModeWarning.set(value);
  }

  toggleMethod(method: string): void {
    const methods = [...this.gatewayForm.enabledMethods];
    const idx = methods.indexOf(method);
    if (idx >= 0) { methods.splice(idx, 1); } else { methods.push(method); }
    this.gatewayForm.enabledMethods = methods;
  }

  testGatewayConnection(): void {
    if (!this.gatewayForm.apiKey.trim()) { return; }
    this.testingGateway.set(true);
    this.gatewayTestResult.set(null);
    this.settingsService.testPaymentConfig(this.gatewayForm.providerKey, this.gatewayForm.apiKey).subscribe({
      next: (result) => {
        this.gatewayTestResult.set(result);
        this.testingGateway.set(false);
      },
      error: () => {
        this.gatewayTestResult.set({ success: false, message: 'Connection test failed' });
        this.testingGateway.set(false);
      },
    });
  }

  saveGateway(): void {
    if (!this.gatewayForm.apiKey.trim() && !this.editingGateway()) { return; }
    this.savingGateway.set(true);
    this.gatewayError.set(null);
    const input: PaymentGatewayConfigInput = {
      providerKey: this.gatewayForm.providerKey,
      isActive: this.gatewayForm.isActive,
      isLiveMode: this.gatewayForm.isLiveMode,
      apiKey: this.gatewayForm.apiKey,
      webhookSecret: this.gatewayForm.webhookSecret,
      merchantId: this.gatewayForm.merchantId || null,
      enabledMethods: this.gatewayForm.enabledMethods,
      displayName: this.gatewayForm.displayName || null,
    };
    this.settingsService.updatePaymentConfig(input).subscribe({
      next: (saved) => {
        this.paymentConfigs.update(configs => {
          const idx = configs.findIndex(c => c.providerKey === saved.providerKey);
          if (idx >= 0) { const arr = [...configs]; arr[idx] = saved; return arr; }
          return [...configs, saved];
        });
        this.savingGateway.set(false);
        this.showGatewayDialog.set(false);
      },
      error: (err: any) => {
        this.gatewayError.set(err?.error?.message ?? 'settings_page.save_error');
        this.savingGateway.set(false);
      },
    });
  }

  deleteGateway(id: string): void {
    if (!window.confirm('Delete this gateway configuration?')) { return; }
    this.settingsService.deletePaymentConfig(id).subscribe({
      next: () => this.paymentConfigs.update(configs => configs.filter(c => c.id !== id)),
    });
  }

  providerLabel(key: string): string {
    return key === 'myfatoorah' ? 'MyFatoorah' : 'Tap Payments';
  }

  availableMethodsForProvider(key: string): string[] {
    if (key === 'myfatoorah') { return ['knet', 'card', 'apple_pay']; }
    if (key === 'tap') { return ['knet', 'card', 'apple_pay', 'mada']; }
    return [];
  }

  // ── Helpers ─────────────────────────────────────────────────────────────────

  dayName(dayOfWeek: number): string {
    return DAY_NAMES[dayOfWeek] ?? String(dayOfWeek);
  }

  getSocialValue(key: keyof SocialLinks): string {
    return this.socialLinks[key] ?? '';
  }

  setSocialValue(key: keyof SocialLinks, value: string): void {
    this.socialLinks = { ...this.socialLinks, [key]: value || null };
  }

  addDistanceTier(): void {
    this.deliveryDistanceTiers = [...this.deliveryDistanceTiers, { upToKm: 0, fee: 0 }];
  }

  removeDistanceTier(index: number): void {
    this.deliveryDistanceTiers = this.deliveryDistanceTiers.filter((_, i) => i !== index);
  }

  // ── Danger Zone methods ─────────────────────────────────────────────────────

  loadDangerZone(): void {
    this.dangerLoading.set(true);
    this.settingsService.getDangerZoneStatus().subscribe({
      next: (data) => {
        this.isStorefrontSuspended.set(!!data.isStorefrontSuspended);
        this.deletionRequestedAt.set(data.deletionRequestedAt);
        this.deletionScheduledAt.set(data.deletionScheduledAt);
        this.dangerLoading.set(false);
      },
      error: () => this.dangerLoading.set(false),
    });
  }

  exportData(): void {
    if (this.exportLoading()) { return; }
    this.exportLoading.set(true);
    this.saveError.set(null);
    this.settingsService.exportData().subscribe({
      next: (blob: Blob) => {
        const url = URL.createObjectURL(blob);
        const tenantId = this.authService.currentUser()?.tenantId ?? 'tenant';
        const ts = this.formatExportTimestamp(new Date());
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = `tenant-export-${tenantId}-${ts}.json`;
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        URL.revokeObjectURL(url);
        this.exportLoading.set(false);
      },
      error: () => {
        this.saveError.set('settings_page.save_error');
        this.exportLoading.set(false);
      },
    });
  }

  toggleSuspend(nextValue: boolean): void {
    this.suspendSaving.set(true);
    this.saveError.set(null);
    this.settingsService.setSuspended(nextValue).subscribe({
      next: (res) => {
        this.isStorefrontSuspended.set(!!res?.suspended);
        this.suspendSaving.set(false);
        this.successMsg.set(true);
        setTimeout(() => this.successMsg.set(false), 3000);
      },
      error: (err: any) => {
        const msg = err?.message || 'Failed to save settings.';
        this.saveError.set(msg);
        this.suspendSaving.set(false);
      },
    });
  }

  openDeleteConfirm(): void {
    this.deleteConfirmText = '';
    this.showDeleteConfirm.set(true);
    this.saveError.set(null);
  }

  cancelDeleteConfirm(): void {
    this.deleteConfirmText = '';
    this.showDeleteConfirm.set(false);
  }

  confirmDelete(): void {
    if (this.deleteConfirmText !== 'DELETE') { return; }
    this.deleteSaving.set(true);
    this.saveError.set(null);
    this.settingsService.requestAccountDeletion().subscribe({
      next: (status) => {
        this.deletionRequestedAt.set(status.deletionRequestedAt);
        this.deletionScheduledAt.set(status.deletionScheduledAt);
        this.deleteSaving.set(false);
        this.showDeleteConfirm.set(false);
        this.successMsg.set(true);
        setTimeout(() => this.successMsg.set(false), 3000);
      },
      error: (err: any) => {
        const msg = err?.error?.message || err?.message || 'Failed to request deletion.';
        this.saveError.set(msg);
        this.deleteSaving.set(false);
      },
    });
  }

  private formatExportTimestamp(date: Date): string {
    const pad = (n: number) => n < 10 ? `0${n}` : String(n);
    return [
      date.getUTCFullYear(),
      pad(date.getUTCMonth() + 1),
      pad(date.getUTCDate()),
      pad(date.getUTCHours()),
      pad(date.getUTCMinutes()),
      pad(date.getUTCSeconds()),
    ].join('');
  }
}
