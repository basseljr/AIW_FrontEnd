import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { of } from 'rxjs';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';

import { SettingsService } from '../../core/services/settings.service';
import { DashboardAuthService } from '../../core/services/dashboard-auth.service';
import { SettingsComponent } from './settings.component';

class MockLoader implements TranslateLoader {
  getTranslation() { return of({}); }
}

function buildFixture(options?: { role?: 'owner' | 'manager' | 'staff' }) {
  const role = options?.role ?? 'owner';
  const mockSettings = {
    getGeneral: jasmine.createSpy('getGeneral').and.returnValue(of({ preparationTime: 30, businessHours: [] })),
    updateGeneral: jasmine.createSpy('updateGeneral').and.returnValue(of({ preparationTime: 30, businessHours: [] })),
    getBranding: jasmine.createSpy('getBranding').and.returnValue(of({ logoUrl: null, faviconUrl: null, coverPhotoUrl: null, primaryColor: null, headerFooterColor: null })),
    updateBranding: jasmine.createSpy('updateBranding').and.returnValue(of({})),
    getDelivery: jasmine.createSpy('getDelivery').and.returnValue(of({ minOrderAmount: 1, freeDeliveryThreshold: null })),
    updateDelivery: jasmine.createSpy('updateDelivery').and.returnValue(of({})),
    getSocialLinks: jasmine.createSpy('getSocialLinks').and.returnValue(of({ instagram: null, twitter: null, facebook: null, whatsapp: null, tiktok: null })),
    updateSocialLinks: jasmine.createSpy('updateSocialLinks').and.returnValue(of({})),
    getSeo: jasmine.createSpy('getSeo').and.returnValue(of({ metaTitleEn: null, metaTitleAr: null, metaDescriptionEn: null, metaDescriptionAr: null, keywords: null, googleAnalyticsId: null, facebookPixelId: null, canonicalUrl: null })),
    updateSeo: jasmine.createSpy('updateSeo').and.returnValue(of({})),
    getOrders: jasmine.createSpy('getOrders').and.returnValue(of({ autoConfirmOrders: false, allowDelivery: true, allowPickup: true, allowDineIn: false, orderNumberPrefix: null, schedulingEnabled: false })),
    updateOrders: jasmine.createSpy('updateOrders').and.returnValue(of({})),
    getNotifications: jasmine.createSpy('getNotifications').and.returnValue(of({ newOrder: { email: true, sms: false, push: true }, orderStatusUpdate: { email: true, sms: false, push: true }, newCustomer: { email: true, sms: false, push: false }, lowStock: { email: true, sms: false, push: false }, paymentReceived: { email: true, sms: false, push: false }, orderCancelled: { email: true, sms: false, push: true } })),
    updateNotifications: jasmine.createSpy('updateNotifications').and.returnValue(of({})),
    getTax: jasmine.createSpy('getTax').and.returnValue(of({ isEnabled: false, taxNameEn: null, taxNameAr: null, taxRate: 0, taxInclusive: false, registrationNumber: null })),
    updateTax: jasmine.createSpy('updateTax').and.returnValue(of({})),
    getPaymentMethods: jasmine.createSpy('getPaymentMethods').and.returnValue(of({ methods: [{ key: 'cash', isEnabled: true }, { key: 'knet', isEnabled: false }] })),
    updatePaymentMethods: jasmine.createSpy('updatePaymentMethods').and.returnValue(of({})),
    getStaffAccess: jasmine.createSpy('getStaffAccess').and.returnValue(of({ defaultInviteRole: 'staff', requireEmailVerification: true, autoApproveStaff: false, sessionTimeoutMinutes: 1440, restrictByIp: false, allowedIpRanges: [] })),
    updateStaffAccess: jasmine.createSpy('updateStaffAccess').and.returnValue(of({})),
    getPaymentConfigs: jasmine.createSpy('getPaymentConfigs').and.returnValue(of([])),
    updatePaymentConfig: jasmine.createSpy('updatePaymentConfig').and.returnValue(of({
      id: 'cfg-1', providerKey: 'myfatoorah', isActive: true, isLiveMode: false,
      apiKeyMasked: '••••3f9a', webhookSecretMasked: '••••ab12', merchantId: null,
      enabledMethods: ['knet'], displayName: null, sortOrder: 0,
    })),
    testPaymentConfig: jasmine.createSpy('testPaymentConfig').and.returnValue(of({ success: true, message: 'Connected' })),
    deletePaymentConfig: jasmine.createSpy('deletePaymentConfig').and.returnValue(of(undefined)),
    getDangerZoneStatus: jasmine.createSpy('getDangerZoneStatus').and.returnValue(of({
      isStorefrontSuspended: false,
      deletionRequestedAt: null,
      deletionScheduledAt: null,
    })),
    exportData: jasmine.createSpy('exportData').and.returnValue(of(new Blob(['{}'], { type: 'application/json' }))),
    setSuspended: jasmine.createSpy('setSuspended').and.callFake((suspended: boolean) => of({ suspended })),
    requestAccountDeletion: jasmine.createSpy('requestAccountDeletion').and.returnValue(of({
      isStorefrontSuspended: false,
      deletionRequestedAt: '2026-06-20T00:00:00Z',
      deletionScheduledAt: '2026-07-04T00:00:00Z',
    })),
    getIntegrations: jasmine.createSpy('getIntegrations').and.returnValue(of({
      googleAnalyticsId: null,
      facebookPixelId: null,
      whatsappBusinessNumber: null,
      customDomain: null,
      webhookUrl: null,
    })),
    updateIntegrations: jasmine.createSpy('updateIntegrations').and.returnValue(of({
      googleAnalyticsId: null,
      facebookPixelId: null,
      whatsappBusinessNumber: null,
      customDomain: null,
      webhookUrl: null,
    })),
  };

  const mockAuth = {
    currentUser: () => ({ userId: 'u-1', tenantId: 't-1', role, email: 'owner@example.com' }),
  };

  TestBed.configureTestingModule({
    imports: [
      SettingsComponent,
      TranslateModule.forRoot({ loader: { provide: TranslateLoader, useClass: MockLoader } }),
    ],
    providers: [
      { provide: SettingsService, useValue: mockSettings },
      { provide: DashboardAuthService, useValue: mockAuth },
    ],
  });

  return { fixture: TestBed.createComponent(SettingsComponent), mockSettings, mockAuth };
}

describe('SettingsComponent', () => {
  it('renders without error', fakeAsync(() => {
    const { fixture } = buildFixture();
    fixture.detectChanges();
    tick();
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  }));

  it('loads general settings on init', fakeAsync(() => {
    const { fixture, mockSettings } = buildFixture();
    fixture.detectChanges();
    tick();
    expect(mockSettings.getGeneral).toHaveBeenCalled();
    expect(fixture.componentInstance.preparationTime).toBe(30);
  }));

  it('activeTab defaults to general', () => {
    const { fixture } = buildFixture();
    fixture.detectChanges();
    expect(fixture.componentInstance.activeTab()).toBe('general');
  });

  it('switchTab() changes activeTab', () => {
    const { fixture } = buildFixture();
    fixture.detectChanges();
    fixture.componentInstance.switchTab('branding');
    expect(fixture.componentInstance.activeTab()).toBe('branding');
  });

  it('dayName() returns correct day string', () => {
    const { fixture } = buildFixture();
    fixture.detectChanges();
    expect(fixture.componentInstance.dayName(1)).toBe('Monday');
  });

  it('loadOrders() populates order settings from service', fakeAsync(() => {
    const { fixture } = buildFixture();
    fixture.detectChanges();
    tick();
    expect(fixture.componentInstance.ordersAllowDelivery).toBeTrue();
    expect(fixture.componentInstance.ordersAllowPickup).toBeTrue();
  }));

  it('saveOrders() calls updateOrders on service', fakeAsync(() => {
    const { fixture, mockSettings } = buildFixture();
    fixture.detectChanges();
    tick();
    fixture.componentInstance.saveOrders();
    expect(mockSettings.updateOrders).toHaveBeenCalled();
    tick(3001);
  }));

  it('loadNotifications() populates notifications from service', fakeAsync(() => {
    const { fixture } = buildFixture();
    fixture.detectChanges();
    tick();
    expect(fixture.componentInstance.notifications.newOrder.email).toBeTrue();
  }));

  it('saveNotifications() calls updateNotifications on service', fakeAsync(() => {
    const { fixture, mockSettings } = buildFixture();
    fixture.detectChanges();
    tick();
    fixture.componentInstance.saveNotifications();
    expect(mockSettings.updateNotifications).toHaveBeenCalled();
    tick(3001);
  }));

  it('loadTax() populates tax settings from service', fakeAsync(() => {
    const { fixture } = buildFixture();
    fixture.detectChanges();
    tick();
    expect(fixture.componentInstance.taxEnabled).toBeFalse();
    expect(fixture.componentInstance.taxRate).toBe(0);
  }));

  it('saveTax() calls updateTax on service', fakeAsync(() => {
    const { fixture, mockSettings } = buildFixture();
    fixture.detectChanges();
    tick();
    fixture.componentInstance.saveTax();
    expect(mockSettings.updateTax).toHaveBeenCalled();
    tick(3001);
  }));

  it('loadSeo() populates seo fields from service', fakeAsync(() => {
    const { fixture, mockSettings } = buildFixture();
    mockSettings.getSeo.and.returnValue(of({ metaTitleEn: 'My Store', metaTitleAr: null, metaDescriptionEn: null, metaDescriptionAr: null, keywords: 'food, order', googleAnalyticsId: null, facebookPixelId: null, canonicalUrl: null }));
    fixture.detectChanges();
    tick();
    expect(fixture.componentInstance.seoMetaTitleEn).toBe('My Store');
    expect(fixture.componentInstance.seoKeywords).toBe('food, order');
  }));

  it('saveSeo() calls updateSeo on service', fakeAsync(() => {
    const { fixture, mockSettings } = buildFixture();
    fixture.detectChanges();
    tick();
    fixture.componentInstance.saveSeo();
    expect(mockSettings.updateSeo).toHaveBeenCalled();
    tick(3001);
  }));

  it('loadPayments() populates payment methods from service', fakeAsync(() => {
    const { fixture } = buildFixture();
    fixture.detectChanges();
    tick();
    expect(fixture.componentInstance.paymentMethods.length).toBe(2);
    expect(fixture.componentInstance.paymentMethods[0].key).toBe('cash');
  }));

  it('savePayments() calls updatePaymentMethods on service', fakeAsync(() => {
    const { fixture, mockSettings } = buildFixture();
    fixture.detectChanges();
    tick();
    fixture.componentInstance.savePayments();
    expect(mockSettings.updatePaymentMethods).toHaveBeenCalled();
    tick(3001);
  }));

  it('should call getPaymentConfigs on init', fakeAsync(() => {
    const { fixture, mockSettings } = buildFixture();
    fixture.detectChanges();
    tick();
    expect(mockSettings.getPaymentConfigs).toHaveBeenCalled();
  }));

  it('should open gateway dialog when openAddGateway() is called', fakeAsync(() => {
    const { fixture } = buildFixture();
    fixture.detectChanges();
    tick();
    fixture.componentInstance.openAddGateway();
    expect(fixture.componentInstance.showGatewayDialog()).toBeTrue();
    expect(fixture.componentInstance.editingGateway()).toBeNull();
  }));

  it('should close dialog when cancelGatewayDialog() is called', fakeAsync(() => {
    const { fixture } = buildFixture();
    fixture.detectChanges();
    tick();
    fixture.componentInstance.openAddGateway();
    fixture.componentInstance.cancelGatewayDialog();
    expect(fixture.componentInstance.showGatewayDialog()).toBeFalse();
    expect(fixture.componentInstance.editingGateway()).toBeNull();
  }));

  it('should set liveModeWarning when live mode is toggled on', fakeAsync(() => {
    const { fixture } = buildFixture();
    fixture.detectChanges();
    tick();
    expect(fixture.componentInstance.liveModeWarning()).toBeFalse();
    fixture.componentInstance.onLiveModeChange(true);
    expect(fixture.componentInstance.liveModeWarning()).toBeTrue();
    fixture.componentInstance.onLiveModeChange(false);
    expect(fixture.componentInstance.liveModeWarning()).toBeFalse();
  }));

  it('should toggle method in enabledMethods array', fakeAsync(() => {
    const { fixture } = buildFixture();
    fixture.detectChanges();
    tick();
    fixture.componentInstance.gatewayForm.enabledMethods = [];
    fixture.componentInstance.toggleMethod('knet');
    expect(fixture.componentInstance.gatewayForm.enabledMethods).toContain('knet');
    fixture.componentInstance.toggleMethod('knet');
    expect(fixture.componentInstance.gatewayForm.enabledMethods).not.toContain('knet');
  }));

  it('should call testPaymentConfig when testGatewayConnection() is called', fakeAsync(() => {
    const { fixture, mockSettings } = buildFixture();
    fixture.detectChanges();
    tick();
    fixture.componentInstance.gatewayForm.apiKey = 'test-api-key';
    fixture.componentInstance.gatewayForm.providerKey = 'myfatoorah';
    fixture.componentInstance.testGatewayConnection();
    tick();
    expect(mockSettings.testPaymentConfig).toHaveBeenCalledWith('myfatoorah', 'test-api-key');
    expect(fixture.componentInstance.gatewayTestResult()?.success).toBeTrue();
    expect(fixture.componentInstance.testingGateway()).toBeFalse();
  }));

  it('should call updatePaymentConfig and close dialog on saveGateway()', fakeAsync(() => {
    const { fixture, mockSettings } = buildFixture();
    fixture.detectChanges();
    tick();
    fixture.componentInstance.openAddGateway();
    fixture.componentInstance.gatewayForm.apiKey = 'live-api-key';
    fixture.componentInstance.gatewayForm.webhookSecret = 'secret';
    fixture.componentInstance.saveGateway();
    tick();
    expect(mockSettings.updatePaymentConfig).toHaveBeenCalled();
    expect(fixture.componentInstance.showGatewayDialog()).toBeFalse();
    expect(fixture.componentInstance.savingGateway()).toBeFalse();
    expect(fixture.componentInstance.paymentConfigs().length).toBe(1);
    expect(fixture.componentInstance.paymentConfigs()[0].id).toBe('cfg-1');
  }));

  it('should call deletePaymentConfig after confirm (window.confirm spy returns true)', fakeAsync(() => {
    const { fixture, mockSettings } = buildFixture();
    fixture.detectChanges();
    tick();
    // Pre-load a config so the filter has something to remove
    fixture.componentInstance.paymentConfigs.set([{
      id: 'cfg-1', providerKey: 'myfatoorah', isActive: true, isLiveMode: false,
      apiKeyMasked: '••••3f9a', webhookSecretMasked: null, merchantId: null,
      enabledMethods: [], displayName: null, sortOrder: 0,
    }]);
    spyOn(window, 'confirm').and.returnValue(true);
    fixture.componentInstance.deleteGateway('cfg-1');
    tick();
    expect(mockSettings.deletePaymentConfig).toHaveBeenCalledWith('cfg-1');
    expect(fixture.componentInstance.paymentConfigs().length).toBe(0);
  }));

  // ── Danger Zone tests ──────────────────────────────────────────────────────

  it('includes danger-zone tab at the end of tabs', () => {
    const { fixture } = buildFixture();
    fixture.detectChanges();
    const tabs = fixture.componentInstance.tabs;
    expect(tabs[tabs.length - 1].id).toBe('danger-zone');
  });

  it('renders the danger zone panel when active', fakeAsync(() => {
    const { fixture } = buildFixture();
    fixture.detectChanges();
    tick();
    fixture.componentInstance.switchTab('danger-zone');
    fixture.detectChanges();
    const panel = fixture.nativeElement.querySelector('.db-set__panel--danger');
    expect(panel).toBeTruthy();
  }));

  it('loads danger zone status on init', fakeAsync(() => {
    const { fixture, mockSettings } = buildFixture();
    fixture.detectChanges();
    tick();
    expect(mockSettings.getDangerZoneStatus).toHaveBeenCalled();
    expect(fixture.componentInstance.isStorefrontSuspended()).toBeFalse();
  }));

  it('toggleSuspend() calls setSuspended on service', fakeAsync(() => {
    const { fixture, mockSettings } = buildFixture();
    fixture.detectChanges();
    tick();
    fixture.componentInstance.toggleSuspend(true);
    tick();
    expect(mockSettings.setSuspended).toHaveBeenCalledWith(true);
    expect(fixture.componentInstance.isStorefrontSuspended()).toBeTrue();
    tick(3001);
  }));

  it('confirmDelete() is gated by DELETE text and calls requestAccountDeletion when matched', fakeAsync(() => {
    const { fixture, mockSettings } = buildFixture();
    fixture.detectChanges();
    tick();
    fixture.componentInstance.openDeleteConfirm();
    // Wrong text — should not call
    fixture.componentInstance.deleteConfirmText = 'delete';
    fixture.componentInstance.confirmDelete();
    tick();
    expect(mockSettings.requestAccountDeletion).not.toHaveBeenCalled();

    // Correct text — should call
    fixture.componentInstance.deleteConfirmText = 'DELETE';
    fixture.componentInstance.confirmDelete();
    tick();
    expect(mockSettings.requestAccountDeletion).toHaveBeenCalled();
    expect(fixture.componentInstance.deletionScheduledAt()).toBe('2026-07-04T00:00:00Z');
    expect(fixture.componentInstance.showDeleteConfirm()).toBeFalse();
    tick(3001);
  }));

  it('hides the delete-account section for non-owner roles', fakeAsync(() => {
    const { fixture } = buildFixture({ role: 'manager' });
    fixture.detectChanges();
    tick();
    expect(fixture.componentInstance.currentUserRole()).toBe('manager');
    fixture.componentInstance.switchTab('danger-zone');
    fixture.detectChanges();
    const deleteBtn = fixture.nativeElement.querySelector('.db-set__danger-delete-btn');
    expect(deleteBtn).toBeFalsy();
  }));

  it('exportData() triggers blob download and clears loading state', fakeAsync(() => {
    const { fixture, mockSettings } = buildFixture();
    fixture.detectChanges();
    tick();
    const createSpy = spyOn(URL, 'createObjectURL').and.returnValue('blob:fake');
    const revokeSpy = spyOn(URL, 'revokeObjectURL');
    fixture.componentInstance.exportData();
    tick();
    expect(mockSettings.exportData).toHaveBeenCalled();
    expect(createSpy).toHaveBeenCalled();
    expect(revokeSpy).toHaveBeenCalled();
    expect(fixture.componentInstance.exportLoading()).toBeFalse();
  }));

  describe('Integrations tab', () => {
    it('does not call getIntegrations on init (lazy-load)', fakeAsync(() => {
      const { fixture, mockSettings } = buildFixture();
      fixture.detectChanges();
      tick();
      expect(mockSettings.getIntegrations).not.toHaveBeenCalled();
    }));

    it('switching to integrations tab fires GET request and renders panel', fakeAsync(() => {
      const { fixture, mockSettings } = buildFixture();
      mockSettings.getIntegrations.and.returnValue(of({
        googleAnalyticsId: 'G-TEST',
        facebookPixelId: 'fb-pixel',
        whatsappBusinessNumber: '+96599887766',
        customDomain: 'shop.example.com',
        webhookUrl: 'https://hooks.example.com/post',
      }));
      fixture.detectChanges();
      tick();
      fixture.componentInstance.switchTab('integrations');
      tick();
      fixture.detectChanges();
      expect(mockSettings.getIntegrations).toHaveBeenCalled();
      expect(fixture.componentInstance.activeTab()).toBe('integrations');
      expect(fixture.componentInstance.integrationsGoogleAnalytics).toBe('G-TEST');
      expect(fixture.componentInstance.integrationsCustomDomain).toBe('shop.example.com');
    }));

    it('switching to integrations tab twice only calls GET once', fakeAsync(() => {
      const { fixture, mockSettings } = buildFixture();
      fixture.detectChanges();
      tick();
      fixture.componentInstance.switchTab('integrations');
      tick();
      fixture.componentInstance.switchTab('general');
      fixture.componentInstance.switchTab('integrations');
      tick();
      expect(mockSettings.getIntegrations).toHaveBeenCalledTimes(1);
    }));

    it('saveIntegrations() calls updateIntegrations on service', fakeAsync(() => {
      const { fixture, mockSettings } = buildFixture();
      fixture.detectChanges();
      tick();
      fixture.componentInstance.switchTab('integrations');
      tick();
      fixture.componentInstance.integrationsGoogleAnalytics = 'G-XYZ';
      fixture.componentInstance.integrationsWhatsApp = '+96599887766';
      fixture.componentInstance.saveIntegrations();
      tick();
      expect(mockSettings.updateIntegrations).toHaveBeenCalledWith(jasmine.objectContaining({
        googleAnalyticsId: 'G-XYZ',
        whatsappBusinessNumber: '+96599887766',
      }));
      tick(3001);
    }));
  });
});
