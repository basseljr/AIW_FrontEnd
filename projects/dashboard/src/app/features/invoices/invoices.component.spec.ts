import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { TranslateLoader, TranslateModule, TranslateService } from '@ngx-translate/core';

import { BillingService } from '../../core/services/billing.service';
import { BillingInvoice } from '../../core/models/billing.model';
import { InvoicesComponent } from './invoices.component';

class MockLoader implements TranslateLoader {
  getTranslation() {
    return of({
      invoices_page: {
        title: 'Invoices',
        summary_total_paid: 'Total Paid',
        summary_outstanding: 'Outstanding',
        summary_next_due: 'Next Due Date',
        currency: 'KWD',
        table_heading: 'Invoice History',
        filter_label: 'Filter by status',
        filter_all: 'All',
        filter_paid: 'Paid',
        filter_pending: 'Pending',
        filter_overdue: 'Overdue',
        col_invoice: 'Invoice #',
        col_period: 'Period',
        col_amount: 'Amount',
        col_status: 'Status',
        col_due_date: 'Due Date',
        col_download: 'Download',
        load_error: 'Failed to load invoices.',
        empty_all: 'No invoices yet.',
        empty_filtered: 'No invoices match the selected filter.',
        download_pdf: 'PDF',
        inv_status_paid: 'Paid',
        inv_status_pending: 'Pending',
        inv_status_overdue: 'Overdue',
        inv_status_void: 'Void',
        inv_status_written_off: 'Written Off',
      },
      common: {
        retry: 'Retry',
      },
    });
  }
}

const mockInvoices: BillingInvoice[] = [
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
  {
    id: 'inv-2',
    invoiceNumber: 'INV-2026-00002',
    periodStart: '2026-06-01T00:00:00Z',
    periodEnd: '2026-06-30T23:59:59Z',
    total: 49.000,
    currency: 'KWD',
    status: 'pending',
    paidAt: null,
    dueDate: '2026-06-15T00:00:00Z',
    pdfUrl: null,
  },
  {
    id: 'inv-3',
    invoiceNumber: 'INV-2026-00000',
    periodStart: '2026-04-01T00:00:00Z',
    periodEnd: '2026-04-30T23:59:59Z',
    total: 49.000,
    currency: 'KWD',
    status: 'overdue',
    paidAt: null,
    dueDate: '2026-04-15T00:00:00Z',
    pdfUrl: null,
  },
];

function buildFixture(invoicesData: BillingInvoice[] = mockInvoices) {
  const mockService = jasmine.createSpyObj<BillingService>('BillingService', ['getInvoices']);
  mockService.getInvoices.and.returnValue(of(invoicesData));

  TestBed.configureTestingModule({
    imports: [
      InvoicesComponent,
      TranslateModule.forRoot({ loader: { provide: TranslateLoader, useClass: MockLoader } }),
    ],
    providers: [{ provide: BillingService, useValue: mockService }],
  });

  const fixture = TestBed.createComponent(InvoicesComponent);
  return { fixture, mockService };
}

describe('InvoicesComponent', () => {
  it('renders without error', fakeAsync(() => {
    const { fixture } = buildFixture();
    fixture.detectChanges();
    tick();
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  }));

  it('shows loading skeletons on init (before detectChanges resolves)', () => {
    const { fixture } = buildFixture();
    // Before detectChanges fires the ngOnInit subscription, loading should be true
    expect(fixture.componentInstance.loading()).toBeTrue();
  });

  it('loading starts true and becomes false after data loads', fakeAsync(() => {
    const { fixture } = buildFixture();
    expect(fixture.componentInstance.loading()).toBeTrue();
    fixture.detectChanges();
    tick();
    expect(fixture.componentInstance.loading()).toBeFalse();
  }));

  it('displays summary cards after data loads', fakeAsync(() => {
    const { fixture, mockService } = buildFixture();
    fixture.detectChanges();
    tick();
    fixture.detectChanges();

    expect(mockService.getInvoices).toHaveBeenCalled();
    expect(fixture.componentInstance.allInvoices().length).toBe(3);
    // totalPaid: only inv-1 is paid → 49.000
    expect(fixture.componentInstance.totalPaid()).toBeCloseTo(49.000, 3);
    // outstanding: inv-2 (pending 49) + inv-3 (overdue 49) = 98.000
    expect(fixture.componentInstance.outstanding()).toBeCloseTo(98.000, 3);
  }));

  it('nextDueDate returns earliest pending invoice due date', fakeAsync(() => {
    const { fixture } = buildFixture();
    fixture.detectChanges();
    tick();
    const nextDue = fixture.componentInstance.nextDueDate();
    expect(nextDue).not.toBe('—');
    // inv-2 is the only pending invoice, its dueDate is 2026-06-15
    const expected = new Date('2026-06-15T00:00:00Z').toLocaleDateString();
    expect(nextDue).toBe(expected);
  }));

  it('nextDueDate returns — when no pending invoices exist', fakeAsync(() => {
    const noPendingInvoices: BillingInvoice[] = [
      { ...mockInvoices[0] }, // paid only
    ];
    const { fixture } = buildFixture(noPendingInvoices);
    fixture.detectChanges();
    tick();
    expect(fixture.componentInstance.nextDueDate()).toBe('—');
  }));

  it('filters by status — paid', fakeAsync(() => {
    const { fixture } = buildFixture();
    fixture.detectChanges();
    tick();

    fixture.componentInstance.setFilter('paid');
    const result = fixture.componentInstance.filteredInvoices();
    expect(result.length).toBe(1);
    expect(result[0].status).toBe('paid');
  }));

  it('filters by status — pending', fakeAsync(() => {
    const { fixture } = buildFixture();
    fixture.detectChanges();
    tick();

    fixture.componentInstance.setFilter('pending');
    const result = fixture.componentInstance.filteredInvoices();
    expect(result.length).toBe(1);
    expect(result[0].status).toBe('pending');
  }));

  it('filters by status — overdue', fakeAsync(() => {
    const { fixture } = buildFixture();
    fixture.detectChanges();
    tick();

    fixture.componentInstance.setFilter('overdue');
    const result = fixture.componentInstance.filteredInvoices();
    expect(result.length).toBe(1);
    expect(result[0].status).toBe('overdue');
  }));

  it('filter all returns all invoices', fakeAsync(() => {
    const { fixture } = buildFixture();
    fixture.detectChanges();
    tick();

    fixture.componentInstance.setFilter('paid');
    fixture.componentInstance.setFilter('all');
    expect(fixture.componentInstance.filteredInvoices().length).toBe(3);
  }));

  it('shows empty state when no invoices exist', fakeAsync(() => {
    const { fixture } = buildFixture([]);
    fixture.detectChanges();
    tick();
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    const empty = el.querySelector('.db-inv__empty');
    expect(empty).toBeTruthy();
  }));

  it('shows empty state when filter yields no results', fakeAsync(() => {
    // only paid invoices — filtering overdue yields empty
    const paidOnly: BillingInvoice[] = [{ ...mockInvoices[0] }];
    const { fixture } = buildFixture(paidOnly);
    fixture.detectChanges();
    tick();

    fixture.componentInstance.setFilter('overdue');
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    const empty = el.querySelector('.db-inv__empty');
    expect(empty).toBeTruthy();
  }));

  it('sets error signal when getInvoices fails', fakeAsync(() => {
    const mockService = jasmine.createSpyObj<BillingService>('BillingService', ['getInvoices']);
    mockService.getInvoices.and.returnValue(throwError(() => ({ status: 500 })));

    TestBed.configureTestingModule({
      imports: [
        InvoicesComponent,
        TranslateModule.forRoot({ loader: { provide: TranslateLoader, useClass: MockLoader } }),
      ],
      providers: [{ provide: BillingService, useValue: mockService }],
    });

    const fixture = TestBed.createComponent(InvoicesComponent);
    fixture.detectChanges();
    tick();
    expect(fixture.componentInstance.error()).toBeTrue();
    expect(fixture.componentInstance.loading()).toBeFalse();
  }));

  it('loadInvoices() retries on call', fakeAsync(() => {
    const { fixture, mockService } = buildFixture();
    fixture.detectChanges();
    tick();
    const firstCallCount = mockService.getInvoices.calls.count();

    fixture.componentInstance.loadInvoices();
    tick();
    expect(mockService.getInvoices.calls.count()).toBeGreaterThan(firstCallCount);
  }));

  it('translateInvoiceStatus maps known statuses', fakeAsync(() => {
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

  it('formatDate returns readable date string', () => {
    const { fixture } = buildFixture();
    const result = fixture.componentInstance.formatDate('2026-05-15T00:00:00Z');
    expect(result).not.toBe('—');
    expect(result.length).toBeGreaterThan(0);
  });

  it('formatDate returns — for null', () => {
    const { fixture } = buildFixture();
    expect(fixture.componentInstance.formatDate(null)).toBe('—');
  });

  it('formatPeriod returns — when start is null', () => {
    const { fixture } = buildFixture();
    expect(fixture.componentInstance.formatPeriod(null, null)).toBe('—');
  });

  it('formatPeriod returns a readable label when start is provided', () => {
    const { fixture } = buildFixture();
    const result = fixture.componentInstance.formatPeriod('2026-05-01T00:00:00Z', '2026-05-31T23:59:59Z');
    expect(result).not.toBe('—');
  });
});
