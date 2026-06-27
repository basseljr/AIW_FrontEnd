import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { forkJoin, Observable, of, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

import { API_BASE_URL } from '@shared/api';
import {
  GeneralSettings,
  DeliverySettings,
  SeoSettings,
  SocialLinks,
  BrandingSettings,
  OrderSettings,
  NotificationSettings,
  TaxSettings,
  PaymentSettings,
  StaffAccessSettings,
  PaymentGatewayConfig,
  PaymentGatewayConfigInput,
  PaymentConfigTestResult,
  DangerZoneStatus,
  BankDetails,
  IntegrationSettings,
} from '../models/settings.model';

@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  getGeneral(): Observable<GeneralSettings> {
    return this.http.get<GeneralSettings>(
      `${this.baseUrl}/tenant-admin/settings/general`,
      { withCredentials: true },
    );
  }

  updateGeneral(body: GeneralSettings): Observable<GeneralSettings> {
    return this.http.put<GeneralSettings>(
      `${this.baseUrl}/tenant-admin/settings/general`,
      body,
      { withCredentials: true },
    );
  }

  getDelivery(): Observable<DeliverySettings> {
    return this.http.get<DeliverySettings>(
      `${this.baseUrl}/tenant-admin/settings/delivery`,
      { withCredentials: true },
    );
  }

  updateDelivery(body: DeliverySettings): Observable<DeliverySettings> {
    return this.http.put<DeliverySettings>(
      `${this.baseUrl}/tenant-admin/settings/delivery`,
      body,
      { withCredentials: true },
    );
  }

  getSeo(): Observable<SeoSettings> {
    return this.http.get<SeoSettings>(
      `${this.baseUrl}/tenant-admin/settings/seo`,
      { withCredentials: true },
    );
  }

  updateSeo(body: SeoSettings): Observable<SeoSettings> {
    return this.http.put<SeoSettings>(
      `${this.baseUrl}/tenant-admin/settings/seo`,
      body,
      { withCredentials: true },
    );
  }

  getSocialLinks(): Observable<SocialLinks> {
    return this.http.get<SocialLinks>(
      `${this.baseUrl}/tenant-admin/settings/social-links`,
      { withCredentials: true },
    );
  }

  updateSocialLinks(body: SocialLinks): Observable<SocialLinks> {
    return this.http.put<SocialLinks>(
      `${this.baseUrl}/tenant-admin/settings/social-links`,
      body,
      { withCredentials: true },
    );
  }

  getBranding(): Observable<BrandingSettings> {
    return this.http.get<BrandingSettings>(
      `${this.baseUrl}/tenant-admin/settings/branding`,
      { withCredentials: true },
    );
  }

  updateBranding(body: BrandingSettings): Observable<BrandingSettings> {
    return this.http.put<BrandingSettings>(
      `${this.baseUrl}/tenant-admin/settings/branding`,
      body,
      { withCredentials: true },
    );
  }

  getOrders(): Observable<OrderSettings> {
    return this.http.get<OrderSettings>(
      `${this.baseUrl}/tenant-admin/settings/orders`,
      { withCredentials: true },
    );
  }

  updateOrders(body: OrderSettings): Observable<OrderSettings> {
    return this.http.put<OrderSettings>(
      `${this.baseUrl}/tenant-admin/settings/orders`,
      body,
      { withCredentials: true },
    );
  }

  getNotifications(): Observable<NotificationSettings> {
    return this.http.get<NotificationSettings>(
      `${this.baseUrl}/tenant-admin/settings/notifications`,
      { withCredentials: true },
    );
  }

  updateNotifications(body: NotificationSettings): Observable<NotificationSettings> {
    return this.http.put<NotificationSettings>(
      `${this.baseUrl}/tenant-admin/settings/notifications`,
      body,
      { withCredentials: true },
    );
  }

  getTax(): Observable<TaxSettings> {
    return this.http.get<TaxSettings>(
      `${this.baseUrl}/tenant-admin/settings/tax`,
      { withCredentials: true },
    );
  }

  updateTax(body: TaxSettings): Observable<TaxSettings> {
    return this.http.put<TaxSettings>(
      `${this.baseUrl}/tenant-admin/settings/tax`,
      body,
      { withCredentials: true },
    );
  }

  getPaymentMethods(): Observable<PaymentSettings> {
    return this.http.get<PaymentSettings>(
      `${this.baseUrl}/tenant-admin/settings/payment-methods`,
      { withCredentials: true },
    );
  }

  updatePaymentMethods(body: PaymentSettings): Observable<PaymentSettings> {
    return this.http.put<PaymentSettings>(
      `${this.baseUrl}/tenant-admin/settings/payment-methods`,
      body,
      { withCredentials: true },
    );
  }

  getStaffAccess(): Observable<StaffAccessSettings> {
    return this.http.get<StaffAccessSettings>(
      `${this.baseUrl}/tenant-admin/settings/staff-access`,
      { withCredentials: true },
    );
  }

  updateStaffAccess(body: StaffAccessSettings): Observable<StaffAccessSettings> {
    return this.http.put<StaffAccessSettings>(
      `${this.baseUrl}/tenant-admin/settings/staff-access`,
      body,
      { withCredentials: true },
    );
  }

  getPaymentConfigs(): Observable<PaymentGatewayConfig[]> {
    return this.http.get<PaymentGatewayConfig[]>(
      `${this.baseUrl}/tenant-admin/settings/payment-configs`,
      { withCredentials: true },
    ).pipe(catchError(() => of([])));
  }

  updatePaymentConfig(input: PaymentGatewayConfigInput): Observable<PaymentGatewayConfig> {
    return this.http.put<PaymentGatewayConfig>(
      `${this.baseUrl}/tenant-admin/settings/payment-configs`,
      input,
      { withCredentials: true },
    );
  }

  testPaymentConfig(providerKey: string, apiKey: string): Observable<PaymentConfigTestResult> {
    return this.http.post<PaymentConfigTestResult>(
      `${this.baseUrl}/tenant-admin/settings/payment-configs/test`,
      { providerKey, apiKey },
      { withCredentials: true },
    );
  }

  deletePaymentConfig(id: string): Observable<void> {
    return this.http.delete<void>(
      `${this.baseUrl}/tenant-admin/settings/payment-configs/${id}`,
      { withCredentials: true },
    );
  }

  // ── Danger Zone (M44) ────────────────────────────────────────────────────────

  getDangerZoneStatus(): Observable<DangerZoneStatus> {
    return forkJoin({
      suspend: this.http.get<{ suspended: boolean }>(
        `${this.baseUrl}/tenant-admin/settings/suspend`,
        { withCredentials: true },
      ),
      deletion: this.http.get<{ requestedAt: string | null; scheduledAt: string | null }>(
        `${this.baseUrl}/tenant-admin/settings/deletion-status`,
        { withCredentials: true },
      ),
    }).pipe(
      map((res) => ({
        isStorefrontSuspended: res.suspend?.suspended ?? false,
        deletionRequestedAt: res.deletion?.requestedAt ?? null,
        deletionScheduledAt: res.deletion?.scheduledAt ?? null,
      })),
    );
  }

  exportData(): Observable<Blob> {
    return this.http.post(
      `${this.baseUrl}/tenant-admin/settings/export-data`,
      null,
      { withCredentials: true, responseType: 'blob' },
    );
  }

  setSuspended(suspended: boolean): Observable<{ suspended: boolean }> {
    return this.http.put<{ suspended: boolean }>(
      `${this.baseUrl}/tenant-admin/settings/suspend`,
      { suspended },
      { withCredentials: true },
    );
  }

  requestAccountDeletion(): Observable<DangerZoneStatus> {
    return this.http.post<{ requestedAt: string | null; scheduledAt: string | null }>(
      `${this.baseUrl}/tenant-admin/settings/delete-account`,
      null,
      { withCredentials: true },
    ).pipe(
      map((res) => ({
        isStorefrontSuspended: false,
        deletionRequestedAt: res?.requestedAt ?? null,
        deletionScheduledAt: res?.scheduledAt ?? null,
      })),
    );
  }

  // ── Bank Details ────────────────────────────────────────────────────────────

  getBankDetails(): Observable<BankDetails | null> {
    return this.http.get<BankDetails>(
      `${this.baseUrl}/tenant-admin/settings/bank-details`,
      { withCredentials: true },
    ).pipe(
      catchError((err: HttpErrorResponse) => {
        if (err?.status === 404) {
          return of(null);
        }
        return throwError(() => err);
      }),
    );
  }

  updateBankDetails(body: BankDetails): Observable<BankDetails> {
    return this.http.put<BankDetails>(
      `${this.baseUrl}/tenant-admin/settings/bank-details`,
      body,
      { withCredentials: true },
    );
  }

  // ── Integrations ────────────────────────────────────────────────────────────

  getIntegrations(): Observable<IntegrationSettings> {
    return this.http.get<IntegrationSettings>(
      `${this.baseUrl}/tenant-admin/settings/integrations`,
      { withCredentials: true },
    );
  }

  updateIntegrations(body: IntegrationSettings): Observable<IntegrationSettings> {
    return this.http.put<IntegrationSettings>(
      `${this.baseUrl}/tenant-admin/settings/integrations`,
      body,
      { withCredentials: true },
    );
  }
}
