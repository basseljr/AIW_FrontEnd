import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { TranslateLoader, TranslateModule, TranslateService } from '@ngx-translate/core';

import { BillingService } from '../../core/services/billing.service';
import { SettingsService } from '../../core/services/settings.service';
import { DashboardAuthService } from '../../core/services/dashboard-auth.service';
import { BillingComponent } from './billing.component';

class MockLoader implements TranslateLoader {
  getTranslation() {
    return of({
      billing: {
        status_active: 'Active',
        status_trialing: 'Trial',
        status_past_due: 'Past Due',
        status_cancelled: 'Cancelled',
        status_suspended: 'Suspended',
        status_paused: 'Paused',
        inv_status_paid: 'Paid',
        inv_status_pending: 'Pending',
        inv_status_overdue: 'Overdue',
        inv_status_void: 'Void',
        inv_status_written_off: 'Written Off',
      },
      billing_page: {
        bank_details_title: 'Bank details',
        bank_details_desc: 'Provide bank details for invoice payouts.',
        bank_account_holder: 'Account holder name',
        bank_name: 'Bank name',
        bank_iban: 'IBAN',
        bank_account_number: 'Account number',
        bank_swift: 'SWIFT / BIC code (optional)',
        bank_email: 'Bank email (optional)',
        bank_email_hint: 'We will send invoices to this address.',
        bank_save_btn: 'Save bank details',
        bank_save_success: 'Bank details saved',
        bank_iban_invalid: 'IBAN must be 15-34 alphanumeric characters',
      },
    });
  }
}

const mockPlan = {
  planName: 'Growth',
  billingCycle: 'monthly',
  status: 'active',
  monthlyPrice: 49.000,
  currentPeriodEnd: '2026-06-15T00:00:00Z',
  trialEndsAt: null,
};

const mockInvoices = [
  {
    id: 'inv-1',
    invoiceNumber: 'INV-2026-00001',
    periodStart: '2026-05-01T00:00:00Z',
    periodEnd: '2026-05-31T23:59:59Z',
    total: 49.000,
    currency: 'KWD',
    status: 'paid',
    paidAt: '2026-05-05T10:00:00Z',
    dueDate: '2026-05-15T00:00:00Z',
    pdfUrl: 'https://example.com/invoices/inv-1.pdf',
  },
];

function buildFixture(options?: { role?: 'owner' | 'manager' | null; bankDetails?: any }) {
  const mockService = {
    getCurrentPlan: jasmine.createSpy('getCurrentPlan').and.returnValue(of(mockPlan)),
    getInvoices: jasmine.createSpy('getInvoices').and.returnValue(of(mockInvoices)),
  };

  const mockSettingsService = {
    getBankDetails: jasmine.createSpy('getBankDetails').and.returnValue(of(options?.bankDetails ?? null)),
    updateBankDetails: jasmine.createSpy('updateBankDetails').and.callFake((body: any) => of(body)),
  };

  const role = options?.role === undefined ? 'owner' : options.role;
  const mockAuth = {
    currentUser: jasmine.createSpy('currentUser').and.returnValue(role ? { role } : null),
  };

  TestBed.configureTestingModule({
    imports: [
      BillingComponent,
      TranslateModule.forRoot({ loader: { provide: TranslateLoader, useClass: MockLoader } }),
    ],
    providers: [
      { provide: BillingService, useValue: mockService },
      { provide: SettingsService, useValue: mockSettingsService },
      { provide: DashboardAuthService, useValue: mockAuth },
    ],
  });

  return { fixture: TestBed.createComponent(BillingComponent), mockService, mockSettingsService, mockAuth };
}

describe('BillingComponent', () => {
  it('renders without error', fakeAsync(() => {
    const { fixture } = buildFixture();
    fixture.detectChanges();
    tick();
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  }));

  it('loads plan and invoices on init', fakeAsync(() => {
    const { fixture, mockService } = buildFixture();
    fixture.detectChanges();
    tick();
    expect(mockService.getCurrentPlan).toHaveBeenCalled();
    expect(mockService.getInvoices).toHaveBeenCalled();
  }));

  it('sets plan signal after load', fakeAsync(() => {
    const { fixture } = buildFixture();
    fixture.detectChanges();
    tick();
    const p = fixture.componentInstance.plan();
    expect(p?.planName).toBe('Growth');
    expect(p?.status).toBe('active');
    expect(p?.monthlyPrice).toBe(49.000);
  }));

  it('sets invoices signal after load', fakeAsync(() => {
    const { fixture } = buildFixture();
    fixture.detectChanges();
    tick();
    expect(fixture.componentInstance.invoices().length).toBe(1);
    expect(fixture.componentInstance.invoices()[0].invoiceNumber).toBe('INV-2026-00001');
  }));

  it('planLoading starts true and becomes false', fakeAsync(() => {
    const { fixture } = buildFixture();
    expect(fixture.componentInstance.planLoading()).toBeTrue();
    fixture.detectChanges();
    tick();
    expect(fixture.componentInstance.planLoading()).toBeFalse();
  }));

  it('invoicesLoading starts true and becomes false', fakeAsync(() => {
    const { fixture } = buildFixture();
    expect(fixture.componentInstance.invoicesLoading()).toBeTrue();
    fixture.detectChanges();
    tick();
    expect(fixture.componentInstance.invoicesLoading()).toBeFalse();
  }));

  it('planError set true when getCurrentPlan fails', fakeAsync(() => {
    const { fixture, mockService } = buildFixture();
    mockService.getCurrentPlan.and.returnValue(throwError(() => ({ status: 500 })));
    fixture.detectChanges();
    tick();
    expect(fixture.componentInstance.planError()).toBeTrue();
  }));

  it('invoicesError set true when getInvoices fails', fakeAsync(() => {
    const { fixture, mockService } = buildFixture();
    mockService.getInvoices.and.returnValue(throwError(() => ({ status: 500 })));
    fixture.detectChanges();
    tick();
    expect(fixture.componentInstance.invoicesError()).toBeTrue();
  }));

  it('translateStatus maps known statuses via translate.instant', fakeAsync(() => {
    const { fixture } = buildFixture();
    const translate = TestBed.inject(TranslateService);
    translate.use('en');
    tick();
    fixture.detectChanges();
    tick();
    expect(fixture.componentInstance.translateStatus('active')).toBe('Active');
    expect(fixture.componentInstance.translateStatus('trialing')).toBe('Trial');
    expect(fixture.componentInstance.translateStatus('past_due')).toBe('Past Due');
  }));

  it('translateInvoiceStatus maps known statuses via translate.instant', fakeAsync(() => {
    const { fixture } = buildFixture();
    const translate = TestBed.inject(TranslateService);
    translate.use('en');
    tick();
    fixture.detectChanges();
    tick();
    expect(fixture.componentInstance.translateInvoiceStatus('paid')).toBe('Paid');
    expect(fixture.componentInstance.translateInvoiceStatus('pending')).toBe('Pending');
    expect(fixture.componentInstance.translateInvoiceStatus('overdue')).toBe('Overdue');
  }));

  it('formatDate returns readable date', () => {
    const { fixture } = buildFixture();
    const result = fixture.componentInstance.formatDate('2026-05-05T10:00:00Z');
    expect(result).not.toBe('—');
    expect(result.length).toBeGreaterThan(0);
  });

  it('formatDate returns — for null', () => {
    const { fixture } = buildFixture();
    expect(fixture.componentInstance.formatDate(null)).toBe('—');
  });

  it('loadPlan() retries the plan call', fakeAsync(() => {
    const { fixture, mockService } = buildFixture();
    fixture.detectChanges();
    tick();
    const calls = mockService.getCurrentPlan.calls.count();
    fixture.componentInstance.loadPlan();
    tick();
    expect(mockService.getCurrentPlan.calls.count()).toBeGreaterThan(calls);
  }));

  // ── Bank Details Section ────────────────────────────────────────────────────

  it('renders bank details section for owner role', fakeAsync(() => {
    const { fixture } = buildFixture({ role: 'owner' });
    const translate = TestBed.inject(TranslateService);
    translate.use('en');
    fixture.detectChanges();
    tick();
    fixture.detectChanges();
    expect(fixture.componentInstance.isOwner()).toBeTrue();
    const html = (fixture.nativeElement as HTMLElement).innerHTML;
    expect(html).toContain('Bank details');
  }));

  it('does not render bank details section for non-owner', fakeAsync(() => {
    const { fixture } = buildFixture({ role: 'manager' });
    fixture.detectChanges();
    tick();
    fixture.detectChanges();
    expect(fixture.componentInstance.isOwner()).toBeFalse();
    const html = (fixture.nativeElement as HTMLElement).innerHTML;
    expect(html).not.toContain('db-bill__bank-card');
  }));

  it('GET bank-details fires for owner on init', fakeAsync(() => {
    const { fixture, mockSettingsService } = buildFixture({ role: 'owner' });
    fixture.detectChanges();
    tick();
    expect(mockSettingsService.getBankDetails).toHaveBeenCalled();
  }));

  it('GET bank-details does NOT fire for non-owner', fakeAsync(() => {
    const { fixture, mockSettingsService } = buildFixture({ role: 'staff' as any });
    fixture.detectChanges();
    tick();
    expect(mockSettingsService.getBankDetails).not.toHaveBeenCalled();
  }));

  it('prefills bank fields when GET returns data', fakeAsync(() => {
    const bank = {
      accountHolderName: 'Acme Trading WLL',
      bankName: 'NBK',
      iban: 'KW81CBKU0000000000000123456',
      accountNumber: '1234567890',
      swiftBic: 'NBOKKWKW',
      bankEmail: 'finance@acme.example',
    };
    const { fixture } = buildFixture({ role: 'owner', bankDetails: bank });
    fixture.detectChanges();
    tick();
    expect(fixture.componentInstance.bankAccountHolderName).toBe('Acme Trading WLL');
    expect(fixture.componentInstance.bankName).toBe('NBK');
    expect(fixture.componentInstance.bankIban()).toBe('KW81CBKU0000000000000123456');
    expect(fixture.componentInstance.bankAccountNumber).toBe('1234567890');
    expect(fixture.componentInstance.bankSwiftBic).toBe('NBOKKWKW');
    expect(fixture.componentInstance.bankEmail).toBe('finance@acme.example');
  }));

  it('saveBankDetails calls PUT with normalized payload', fakeAsync(() => {
    const { fixture, mockSettingsService } = buildFixture({ role: 'owner' });
    fixture.detectChanges();
    tick();
    fixture.componentInstance.bankAccountHolderName = 'Holder';
    fixture.componentInstance.bankName = 'Bank';
    fixture.componentInstance.bankIban.set('  kw81 cbku 0000 0000 0000 0123 456  ');
    fixture.componentInstance.bankAccountNumber = '99999';
    fixture.componentInstance.bankSwiftBic = '  nbokkwkw ';
    fixture.componentInstance.bankEmail = '  test@example.com ';

    fixture.componentInstance.saveBankDetails();
    tick();
    expect(mockSettingsService.updateBankDetails).toHaveBeenCalled();
    const payload = mockSettingsService.updateBankDetails.calls.mostRecent().args[0];
    expect(payload.iban).toBe('KW81CBKU0000000000000123456');
    expect(payload.swiftBic).toBe('nbokkwkw');
    expect(payload.bankEmail).toBe('test@example.com');
    expect(payload.accountHolderName).toBe('Holder');
    tick(3001);
  }));

  it('shows server error message on 400', fakeAsync(() => {
    const { fixture, mockSettingsService } = buildFixture({ role: 'owner' });
    mockSettingsService.updateBankDetails.and.returnValue(
      throwError(() => ({ status: 400, error: { message: 'Iban must be 15-34 alphanumeric characters.' } })),
    );
    fixture.detectChanges();
    tick();
    fixture.componentInstance.bankAccountHolderName = 'Holder';
    fixture.componentInstance.bankName = 'Bank';
    fixture.componentInstance.bankIban.set('SHORT');
    fixture.componentInstance.bankAccountNumber = '1';
    fixture.componentInstance.saveBankDetails();
    tick();
    expect(fixture.componentInstance.bankError()).toBe('Iban must be 15-34 alphanumeric characters.');
    expect(fixture.componentInstance.bankSaving()).toBeFalse();
  }));

  it('sets bankSuccess true after successful save', fakeAsync(() => {
    const { fixture } = buildFixture({ role: 'owner' });
    fixture.detectChanges();
    tick();
    fixture.componentInstance.bankAccountHolderName = 'Holder';
    fixture.componentInstance.bankName = 'Bank';
    fixture.componentInstance.bankIban.set('KW81CBKU0000000000000123456');
    fixture.componentInstance.bankAccountNumber = '9999';
    fixture.componentInstance.saveBankDetails();
    tick();
    expect(fixture.componentInstance.bankSuccess()).toBeTrue();
    tick(3001);
    expect(fixture.componentInstance.bankSuccess()).toBeFalse();
  }));

  it('normalizeIban strips spaces and uppercases', () => {
    const { fixture } = buildFixture({ role: 'owner' });
    fixture.componentInstance.bankIban.set('  kw81 cbku 1234  ');
    fixture.componentInstance.normalizeIban();
    expect(fixture.componentInstance.bankIban()).toBe('KW81CBKU1234');
  });
});
