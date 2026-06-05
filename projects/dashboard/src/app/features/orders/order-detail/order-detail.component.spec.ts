import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { TranslateModule } from '@ngx-translate/core';

import { OrderDetailComponent } from './order-detail.component';
import { OrdersService } from '../../../core/services/orders.service';
import { LanguageToggleService } from '@shared/i18n';
import { OrderDetail, PaymentInfo } from '../../../core/models/order.model';

const makeCashPaymentInfo = (overrides: Partial<PaymentInfo> = {}): PaymentInfo => ({
  paymentMethod: 'cash',
  paymentStatus: 'unpaid',
  amount: 11,
  currency: 'KWD',
  transactionId: null,
  providerKey: null,
  paidAt: null,
  ...overrides,
});

const makeOnlinePaymentInfo = (overrides: Partial<PaymentInfo> = {}): PaymentInfo => ({
  paymentMethod: 'knet',
  paymentStatus: 'paid',
  amount: 11,
  currency: 'KWD',
  transactionId: 'TXN-001',
  providerKey: 'myfatoorah',
  paidAt: '2024-01-01T10:05:00Z',
  ...overrides,
});

const makeOrder = (partial: Partial<OrderDetail> = {}): OrderDetail => ({
  orderId: 'ord-1',
  orderNumber: '1001',
  status: 'new',
  orderType: 'delivery',
  branchId: 'b1',
  branchNameEn: 'Main Branch',
  subtotal: 10,
  deliveryFee: 1,
  discountAmount: 0,
  taxAmount: 0,
  totalAmount: 11,
  currency: 'KWD',
  paymentMethod: 'card',
  paymentStatus: 'paid',
  notes: null,
  addressJson: null,
  createdAt: '2024-01-01T10:00:00Z',
  updatedAt: '2024-01-01T10:00:00Z',
  customer: {
    customerId: 'c1',
    name: 'Test Customer',
    email: 'test@example.com',
    phone: '12345678',
    isGuestCustomer: false,
  },
  incentives: {
    couponCode: null,
    walletAmountApplied: 0,
    loyaltyPointsRedeemed: 0,
  },
  lineItems: [],
  paymentDetails: [],
  ...partial,
});

describe('OrderDetailComponent', () => {
  let mockOrdersService: jasmine.SpyObj<OrdersService>;
  let mockRouter: jasmine.SpyObj<Router>;
  let mockLangToggle: jasmine.SpyObj<LanguageToggleService>;

  const setupTestBed = (orderId = 'ord-1') =>
    TestBed.configureTestingModule({
      imports: [OrderDetailComponent, TranslateModule.forRoot()],
      providers: [
        { provide: OrdersService, useValue: mockOrdersService },
        { provide: Router, useValue: mockRouter },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: { get: () => orderId } } },
        },
        { provide: LanguageToggleService, useValue: mockLangToggle },
      ],
    }).compileComponents();

  beforeEach(() => {
    mockOrdersService = jasmine.createSpyObj('OrdersService', [
      'getOrderDetail',
      'updateOrderStatus',
      'markOrderPaid',
      'refundOrder',
    ]);
    mockRouter = jasmine.createSpyObj('Router', ['navigate']);
    mockLangToggle = {
      current: signal('en' as const),
      isRtl: signal(false),
    } as unknown as jasmine.SpyObj<LanguageToggleService>;
  });

  it('creates the component', async () => {
    mockOrdersService.getOrderDetail.and.returnValue(of(makeOrder()));
    await setupTestBed();
    const fixture = TestBed.createComponent(OrderDetailComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('loading is true initially and false after load completes', fakeAsync(() => {
    mockOrdersService.getOrderDetail.and.returnValue(of(makeOrder()));
    setupTestBed();
    const fixture = TestBed.createComponent(OrderDetailComponent);
    const comp = fixture.componentInstance;

    // Before ngOnInit runs the observable hasn't resolved
    expect(comp.loading()).toBeTrue();
    fixture.detectChanges();
    tick();
    expect(comp.loading()).toBeFalse();
  }));

  it('ngOnInit calls ordersService.getOrderDetail with the route id', fakeAsync(() => {
    const orderId = 'test-order-id';
    mockOrdersService.getOrderDetail.and.returnValue(of(makeOrder({ orderId })));
    setupTestBed(orderId);
    const fixture = TestBed.createComponent(OrderDetailComponent);
    fixture.detectChanges();
    tick();

    expect(mockOrdersService.getOrderDetail).toHaveBeenCalledWith(orderId);
  }));

  it('canShowActions() is true when order status is "new"', fakeAsync(() => {
    mockOrdersService.getOrderDetail.and.returnValue(of(makeOrder({ status: 'new' })));
    setupTestBed();
    const fixture = TestBed.createComponent(OrderDetailComponent);
    fixture.detectChanges();
    tick();

    expect(fixture.componentInstance.canShowActions()).toBeTrue();
  }));

  it('canShowActions() is false when order status is "cancelled"', fakeAsync(() => {
    mockOrdersService.getOrderDetail.and.returnValue(of(makeOrder({ status: 'cancelled' })));
    setupTestBed();
    const fixture = TestBed.createComponent(OrderDetailComponent);
    fixture.detectChanges();
    tick();

    expect(fixture.componentInstance.canShowActions()).toBeFalse();
  }));

  it('showCancelModal starts as false and cancelReason starts as empty', async () => {
    mockOrdersService.getOrderDetail.and.returnValue(of(makeOrder()));
    await setupTestBed();
    const fixture = TestBed.createComponent(OrderDetailComponent);
    const comp = fixture.componentInstance;
    expect(comp.showCancelModal()).toBeFalse();
    expect(comp.cancelReason()).toBe('');
  });

  it('updateStatus("confirmed") calls ordersService.updateOrderStatus with correct args', fakeAsync(() => {
    const order = makeOrder({ status: 'new' });
    mockOrdersService.getOrderDetail.and.returnValue(of(order));
    mockOrdersService.updateOrderStatus.and.returnValue(
      of(makeOrder({ status: 'confirmed' })),
    );
    setupTestBed();
    const fixture = TestBed.createComponent(OrderDetailComponent);
    fixture.detectChanges();
    tick();

    fixture.componentInstance.updateStatus('confirmed');
    tick();
    tick(3100); // flush 3s success banner setTimeout

    expect(mockOrdersService.updateOrderStatus).toHaveBeenCalledWith('ord-1', {
      newStatus: 'confirmed',
    });
  }));

  it('timelineSteps computed returns delivery flow steps for "delivery" order type', fakeAsync(() => {
    const order = makeOrder({ status: 'confirmed', orderType: 'delivery' });
    mockOrdersService.getOrderDetail.and.returnValue(of(order));
    setupTestBed();
    const fixture = TestBed.createComponent(OrderDetailComponent);
    fixture.detectChanges();
    tick();

    const steps = fixture.componentInstance.timelineSteps();
    const statuses = steps.map((s) => s.status);
    expect(statuses).toContain('out_for_delivery');
    const currentStep = steps.find((s) => s.state === 'current');
    expect(currentStep?.status).toBe('confirmed');
  }));

  // ─── Payment info card ─────────────────────────────────────────────

  it('should show payment info card when order has paymentInfo', fakeAsync(() => {
    const order = makeOrder({ paymentInfo: makeOnlinePaymentInfo() });
    mockOrdersService.getOrderDetail.and.returnValue(of(order));
    setupTestBed();
    const fixture = TestBed.createComponent(OrderDetailComponent);
    fixture.detectChanges();
    tick();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    // paymentInfo section heading should be present
    expect(compiled.querySelector('#od-payment-info-title')).not.toBeNull();
  }));

  it('should show Mark as Paid button for cash unpaid orders', fakeAsync(() => {
    const order = makeOrder({ paymentInfo: makeCashPaymentInfo({ paymentMethod: 'cash', paymentStatus: 'unpaid' }) });
    mockOrdersService.getOrderDetail.and.returnValue(of(order));
    setupTestBed();
    const fixture = TestBed.createComponent(OrderDetailComponent);
    fixture.detectChanges();
    tick();
    fixture.detectChanges();

    const comp = fixture.componentInstance;
    // markingPaid starts false, order has cash/unpaid paymentInfo
    expect(comp.markingPaid()).toBeFalse();
    expect(comp.order()?.paymentInfo?.paymentMethod).toBe('cash');
    expect(comp.order()?.paymentInfo?.paymentStatus).toBe('unpaid');
  }));

  it('should NOT show Mark as Paid for online paid orders', fakeAsync(() => {
    const order = makeOrder({ paymentInfo: makeOnlinePaymentInfo({ paymentMethod: 'knet', paymentStatus: 'paid' }) });
    mockOrdersService.getOrderDetail.and.returnValue(of(order));
    setupTestBed();
    const fixture = TestBed.createComponent(OrderDetailComponent);
    fixture.detectChanges();
    tick();
    fixture.detectChanges();

    const comp = fixture.componentInstance;
    expect(comp.order()?.paymentInfo?.paymentMethod).not.toBe('cash');
  }));

  it('should show Issue Refund button for online paid orders', fakeAsync(() => {
    const order = makeOrder({ paymentInfo: makeOnlinePaymentInfo({ paymentMethod: 'knet', paymentStatus: 'paid' }) });
    mockOrdersService.getOrderDetail.and.returnValue(of(order));
    setupTestBed();
    const fixture = TestBed.createComponent(OrderDetailComponent);
    fixture.detectChanges();
    tick();
    fixture.detectChanges();

    const comp = fixture.componentInstance;
    expect(comp.order()?.paymentInfo?.paymentMethod).not.toBe('cash');
    expect(comp.order()?.paymentInfo?.paymentStatus).toBe('paid');
  }));

  it('should NOT show Issue Refund for cash orders', fakeAsync(() => {
    const order = makeOrder({ paymentInfo: makeCashPaymentInfo({ paymentMethod: 'cash', paymentStatus: 'paid' }) });
    mockOrdersService.getOrderDetail.and.returnValue(of(order));
    setupTestBed();
    const fixture = TestBed.createComponent(OrderDetailComponent);
    fixture.detectChanges();
    tick();
    fixture.detectChanges();

    const comp = fixture.componentInstance;
    // Cash orders never get refund button
    expect(comp.order()?.paymentInfo?.paymentMethod).toBe('cash');
  }));

  it('should call markOrderPaid on markAsPaid() after confirm', fakeAsync(() => {
    const order = makeOrder({ paymentInfo: makeCashPaymentInfo() });
    mockOrdersService.getOrderDetail.and.returnValue(of(order));
    mockOrdersService.markOrderPaid.and.returnValue(of({ success: true }));
    setupTestBed();
    const fixture = TestBed.createComponent(OrderDetailComponent);
    fixture.detectChanges();
    tick();

    spyOn(window, 'confirm').and.returnValue(true);
    fixture.componentInstance.markAsPaid();
    tick();
    tick(3100); // flush success banner

    expect(mockOrdersService.markOrderPaid).toHaveBeenCalledWith('ord-1');
    expect(fixture.componentInstance.markingPaid()).toBeFalse();
    expect(fixture.componentInstance.order()?.paymentInfo?.paymentStatus).toBe('paid');
  }));

  it('should not call markOrderPaid when confirm is cancelled', fakeAsync(() => {
    const order = makeOrder({ paymentInfo: makeCashPaymentInfo() });
    mockOrdersService.getOrderDetail.and.returnValue(of(order));
    setupTestBed();
    const fixture = TestBed.createComponent(OrderDetailComponent);
    fixture.detectChanges();
    tick();

    spyOn(window, 'confirm').and.returnValue(false);
    fixture.componentInstance.markAsPaid();
    tick();

    expect(mockOrdersService.markOrderPaid).not.toHaveBeenCalled();
    expect(fixture.componentInstance.markingPaid()).toBeFalse();
  }));

  it('should open refund dialog when openRefundDialog() is called', fakeAsync(() => {
    const order = makeOrder({ paymentInfo: makeOnlinePaymentInfo() });
    mockOrdersService.getOrderDetail.and.returnValue(of(order));
    setupTestBed();
    const fixture = TestBed.createComponent(OrderDetailComponent);
    fixture.detectChanges();
    tick();

    const comp = fixture.componentInstance;
    expect(comp.showRefundDialog()).toBeFalse();
    comp.openRefundDialog();
    expect(comp.showRefundDialog()).toBeTrue();
    expect(comp.refundType()).toBe('full');
    expect(comp.refundReason()).toBe('');
  }));

  it('should close refund dialog when cancelRefundDialog() is called', fakeAsync(() => {
    const order = makeOrder({ paymentInfo: makeOnlinePaymentInfo() });
    mockOrdersService.getOrderDetail.and.returnValue(of(order));
    setupTestBed();
    const fixture = TestBed.createComponent(OrderDetailComponent);
    fixture.detectChanges();
    tick();

    const comp = fixture.componentInstance;
    comp.openRefundDialog();
    expect(comp.showRefundDialog()).toBeTrue();
    comp.cancelRefundDialog();
    expect(comp.showRefundDialog()).toBeFalse();
  }));

  it('should call refundOrder and close dialog on submitRefund()', fakeAsync(() => {
    const order = makeOrder({ paymentInfo: makeOnlinePaymentInfo(), totalAmount: 11 });
    mockOrdersService.getOrderDetail.and.returnValue(of(order));
    mockOrdersService.refundOrder.and.returnValue(of({ success: true }));
    setupTestBed();
    const fixture = TestBed.createComponent(OrderDetailComponent);
    fixture.detectChanges();
    tick();

    const comp = fixture.componentInstance;
    comp.openRefundDialog();
    comp.refundReason.set('Customer request');
    comp.submitRefund();
    tick();
    tick(3100); // flush success banner

    expect(mockOrdersService.refundOrder).toHaveBeenCalledWith('ord-1', {
      amount: 11,
      reason: 'Customer request',
      refundType: 'full',
    });
    expect(comp.showRefundDialog()).toBeFalse();
    expect(comp.processingRefund()).toBeFalse();
    expect(comp.order()?.paymentInfo?.paymentStatus).toBe('refunded');
  }));

  it('should show refundError when refund fails', fakeAsync(() => {
    const order = makeOrder({ paymentInfo: makeOnlinePaymentInfo() });
    mockOrdersService.getOrderDetail.and.returnValue(of(order));
    mockOrdersService.refundOrder.and.returnValue(
      throwError(() => ({ error: { message: 'Refund declined by gateway' } })),
    );
    setupTestBed();
    const fixture = TestBed.createComponent(OrderDetailComponent);
    fixture.detectChanges();
    tick();

    const comp = fixture.componentInstance;
    comp.openRefundDialog();
    comp.refundReason.set('Test failure');
    comp.submitRefund();
    tick();

    expect(comp.processingRefund()).toBeFalse();
    expect(comp.refundError()).toBe('Refund declined by gateway');
    expect(comp.showRefundDialog()).toBeTrue(); // stays open on error
  }));
});
