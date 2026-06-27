import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { PLATFORM_ID, signal } from '@angular/core';
import { TranslateModule, TranslateLoader } from '@ngx-translate/core';
import { ActivatedRoute } from '@angular/router';
import { of, throwError } from 'rxjs';

import { OrderConfirmationComponent } from './order-confirmation.component';
import { CheckoutService } from '../../../core/services/checkout.service';
import { LanguageToggleService } from '@shared/i18n';
import { API_BASE_URL } from '@shared/api';

class FakeTranslateLoader {
  getTranslation() { return of({}); }
}

const mockLangToggle = {
  current: signal<'en' | 'ar'>('en'),
  isRtl: signal(false),
  toggle: () => {},
};

const mockOrder = {
  orderId: 'order-1',
  orderNumber: '#001',
  status: 'new',
  estimatedMinutes: 30,
  items: [],
  subtotal: 10,
  deliveryFee: 1.5,
  discount: 0,
  total: 11.5,
  orderType: 'delivery',
  paymentMethod: 'cash',
  createdAt: '2026-01-01T00:00:00Z',
};

function createRoute(orderId = 'order-1', queryParams: Record<string, string> = {}): Partial<ActivatedRoute> {
  return {
    snapshot: {
      paramMap: { get: (k: string) => k === 'orderId' ? orderId : null } as unknown as any,
      queryParamMap: { get: (k: string) => queryParams[k] ?? null } as unknown as any,
    } as any,
  };
}

describe('OrderConfirmationComponent', () => {
  let component: OrderConfirmationComponent;
  let fixture: ComponentFixture<OrderConfirmationComponent>;

  async function setup(
    overrideService: Partial<{ getConfirmation: () => any; verifyPayment: () => any }> = {},
    queryParams: Record<string, string> = {},
  ): Promise<void> {
    const svc = {
      getConfirmation: () => of(mockOrder),
      verifyPayment: () => of({ success: true, status: 'Paid', transactionId: 'tx-1', amountPaid: 11.5, failureReason: null }),
      ...overrideService,
    };

    await TestBed.configureTestingModule({
      imports: [
        OrderConfirmationComponent,
        RouterTestingModule,
        HttpClientTestingModule,
        TranslateModule.forRoot({ loader: { provide: TranslateLoader, useClass: FakeTranslateLoader } }),
      ],
      providers: [
        { provide: PLATFORM_ID, useValue: 'server' },
        { provide: API_BASE_URL, useValue: 'http://localhost' },
        { provide: LanguageToggleService, useValue: mockLangToggle },
        { provide: CheckoutService, useValue: svc },
        { provide: ActivatedRoute, useValue: createRoute('order-1', queryParams) },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(OrderConfirmationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.resetTestingModule();
    await setup();
  });

  it('renders without error', () => {
    expect(component).toBeTruthy();
  });

  it('loads order data from service', () => {
    expect(component.order()?.orderId).toBe('order-1');
    expect(component.loading()).toBeFalse();
  });

  it('shows empty state when order is null', async () => {
    await TestBed.resetTestingModule();
    await setup({ getConfirmation: () => of(null) });
    expect(component.order()).toBeNull();
    expect(fixture.nativeElement.querySelector('ui-empty-state')).toBeTruthy();
  });

  it('shows verifying state when URL has ?ref= query param', async () => {
    await TestBed.resetTestingModule();
    await setup(
      {
        verifyPayment: () => of({ success: true, status: 'Paid', transactionId: 'tx-1', amountPaid: 11.5, failureReason: null }),
      },
      { ref: 'gw-payment-ref-123' },
    );
    // verifying should be false now (sync observable completed), paymentStatus verified
    expect(component.verifying()).toBeFalse();
    expect(component.paymentStatus()).toBe('verified');
  });

  it('calls verifyPayment with the ref value', async () => {
    await TestBed.resetTestingModule();
    const verifySpy = jasmine.createSpy('verifyPayment').and.returnValue(
      of({ success: true, status: 'Paid', transactionId: 'tx-1', amountPaid: 11.5, failureReason: null }),
    );
    await setup({ verifyPayment: verifySpy }, { ref: 'gw-abc-ref' });
    expect(verifySpy).toHaveBeenCalledWith('order-1', 'gw-abc-ref');
  });

  it('shows payment confirmed badge when verifyPayment succeeds', async () => {
    await TestBed.resetTestingModule();
    await setup(
      {
        verifyPayment: () => of({ success: true, status: 'Paid', transactionId: 'tx-1', amountPaid: 11.5, failureReason: null }),
        getConfirmation: () => of(mockOrder),
      },
      { ref: 'gw-ref' },
    );
    fixture.detectChanges();
    expect(component.paymentStatus()).toBe('verified');
    expect(component.order()?.orderId).toBe('order-1');
    const badge = fixture.nativeElement.querySelector('.sf-confirm__payment-verified-badge');
    expect(badge).toBeTruthy();
  });

  it('shows payment failed state when verifyPayment returns success=false', async () => {
    await TestBed.resetTestingModule();
    await setup(
      {
        verifyPayment: () => of({ success: false, status: 'Failed', transactionId: null, amountPaid: null, failureReason: 'Card declined' }),
      },
      { ref: 'gw-failed-ref' },
    );
    fixture.detectChanges();
    expect(component.paymentStatus()).toBe('failed');
    expect(component.paymentFailureReason()).toBe('Card declined');
    const failedCard = fixture.nativeElement.querySelector('.sf-confirm__failed-card');
    expect(failedCard).toBeTruthy();
  });

  it('shows payment failed state when verifyPayment throws error', async () => {
    await TestBed.resetTestingModule();
    await setup(
      {
        verifyPayment: () => throwError(() => new Error('Network error')),
      },
      { ref: 'gw-error-ref' },
    );
    fixture.detectChanges();
    expect(component.paymentStatus()).toBe('failed');
    expect(component.verifying()).toBeFalse();
  });

  it('loads confirmation after successful payment verification', async () => {
    await TestBed.resetTestingModule();
    const confirmSpy = jasmine.createSpy('getConfirmation').and.returnValue(of(mockOrder));
    await setup(
      {
        verifyPayment: () => of({ success: true, status: 'Paid', transactionId: 'tx-1', amountPaid: 11.5, failureReason: null }),
        getConfirmation: confirmSpy,
      },
      { ref: 'gw-ok-ref' },
    );
    expect(confirmSpy).toHaveBeenCalledWith('order-1');
    expect(component.order()?.orderId).toBe('order-1');
    expect(component.loading()).toBeFalse();
  });

  it('verifies payment when URL has ?paymentId= (MyFatoorah redirect param)', async () => {
    await TestBed.resetTestingModule();
    const verifySpy = jasmine.createSpy('verifyPayment').and.returnValue(
      of({ success: true, status: 'Paid', transactionId: 'tx-1', amountPaid: 11.5, failureReason: null }),
    );
    await setup({ verifyPayment: verifySpy }, { paymentId: 'mf-payment-123' });
    expect(verifySpy).toHaveBeenCalledWith('order-1', 'mf-payment-123');
    expect(component.paymentStatus()).toBe('verified');
  });
});
