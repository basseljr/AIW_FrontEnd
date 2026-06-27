import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';

import { API_BASE_URL } from '@shared/api';
import { BillingComponent } from './billing.component';
import { PaymentHealthSummary } from '../../core/models/super-admin-api.models';
import { TestTranslateLoader } from '../../testing/test-translate-loader';

const makePaymentHealth = (o: Partial<PaymentHealthSummary> = {}): PaymentHealthSummary => ({
  subscriptionRevenue: 1200,
  commissionRevenue: 300,
  totalRevenue: 1500,
  collected: 1100,
  outstanding: 350,
  overdue: 50,
  ...o,
});

describe('BillingComponent', () => {
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        BillingComponent,
        HttpClientTestingModule,
        TranslateModule.forRoot({ loader: { provide: TranslateLoader, useClass: TestTranslateLoader } }),
      ],
      providers: [
        provideRouter([]),
        { provide: API_BASE_URL, useValue: '/api/v1' },
      ],
    });
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  function flushInitialRequests(paymentHealth: PaymentHealthSummary | null = null): void {
    httpMock.expectOne('/api/v1/admin/billing/revenue-summary').flush({
      subscriptionRevenue: 0,
      commissionRevenue: 0,
      totalRevenue: 0,
      collectedRevenue: 0,
      outstandingRevenue: 0,
      overdueRevenue: 0,
    });
    httpMock.expectOne('/api/v1/admin/billing/past-due-tenants').flush([]);
    const healthReq = httpMock.expectOne('/api/v1/admin/billing/payment-health');
    if (paymentHealth !== null) {
      healthReq.flush(paymentHealth);
    } else {
      healthReq.error(new ProgressEvent('error'));
    }
    httpMock.expectOne('/api/v1/admin/tenants').flush([]);
    httpMock.expectOne('/api/v1/admin/invoices').flush([]);
  }

  it('creates the component', () => {
    const fixture = TestBed.createComponent(BillingComponent);
    fixture.detectChanges();
    flushInitialRequests(makePaymentHealth());
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should call getPaymentHealth on load', () => {
    const fixture = TestBed.createComponent(BillingComponent);
    fixture.detectChanges();
    // Verify the payment health request is made
    httpMock.expectOne('/api/v1/admin/billing/revenue-summary').flush({
      subscriptionRevenue: 0, commissionRevenue: 0, totalRevenue: 0,
      collectedRevenue: 0, outstandingRevenue: 0, overdueRevenue: 0,
    });
    httpMock.expectOne('/api/v1/admin/billing/past-due-tenants').flush([]);
    const healthReq = httpMock.expectOne('/api/v1/admin/billing/payment-health');
    expect(healthReq.request.method).toBe('GET');
    expect(healthReq.request.withCredentials).toBeTrue();
    healthReq.flush(makePaymentHealth());
    httpMock.expectOne('/api/v1/admin/tenants').flush([]);
    httpMock.expectOne('/api/v1/admin/invoices').flush([]);
  });

  it('should show payment health cards when data is loaded', () => {
    const fixture = TestBed.createComponent(BillingComponent);
    fixture.detectChanges();
    flushInitialRequests(makePaymentHealth({ subscriptionRevenue: 9000, collected: 4200 }));
    fixture.detectChanges();

    expect(fixture.componentInstance.paymentHealth()).toBeTruthy();
    expect(fixture.componentInstance.paymentHealth()?.subscriptionRevenue).toBe(9000);
    expect(fixture.componentInstance.paymentHealth()?.collected).toBe(4200);

    const el: HTMLElement = fixture.nativeElement;
    const statCards = el.querySelectorAll('.sa-stat-card:not(.sa-stat-card--skeleton)');
    expect(statCards.length).toBe(6);
  });

  it('should show skeleton cards when paymentHealth is null', () => {
    const fixture = TestBed.createComponent(BillingComponent);
    fixture.detectChanges();
    // Before flushing payment health, it stays null
    httpMock.expectOne('/api/v1/admin/billing/revenue-summary').flush({
      subscriptionRevenue: 0, commissionRevenue: 0, totalRevenue: 0,
      collectedRevenue: 0, outstandingRevenue: 0, overdueRevenue: 0,
    });
    httpMock.expectOne('/api/v1/admin/billing/past-due-tenants').flush([]);
    // Do not flush payment health yet — stays null
    fixture.detectChanges();

    expect(fixture.componentInstance.paymentHealth()).toBeNull();
    const el: HTMLElement = fixture.nativeElement;
    const skeletonCards = el.querySelectorAll('.sa-stat-card--skeleton');
    expect(skeletonCards.length).toBe(6);

    // Clean up remaining requests
    httpMock.expectOne('/api/v1/admin/billing/payment-health').flush(makePaymentHealth());
    httpMock.expectOne('/api/v1/admin/tenants').flush([]);
    httpMock.expectOne('/api/v1/admin/invoices').flush([]);
  });
});
