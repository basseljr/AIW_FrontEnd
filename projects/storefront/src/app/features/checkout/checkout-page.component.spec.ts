import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { PLATFORM_ID, signal } from '@angular/core';
import { TranslateModule, TranslateLoader } from '@ngx-translate/core';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';

import { CheckoutPageComponent } from './checkout-page.component';
import { CartService } from '../../core/services/cart.service';
import { CheckoutService } from '../../core/services/checkout.service';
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

const mockCheckoutService = {
  getBranches: () => of([{ id: 'b1', nameEn: 'Main Branch', nameAr: 'الفرع الرئيسي' }]),
  getDeliveryZones: () => of([{ id: 'z1', nameEn: 'Kuwait City', nameAr: 'مدينة الكويت', deliveryFee: 1.5, minOrder: 3, estimatedTimeMinutes: 30 }]),
  setCheckoutDetails: () => of({ checkoutStep: 'payment', cart: {} }),
  getPaymentMethods: () => of([]),
  initiatePayment: () => of({ cartId: 'c1', checkoutStep: 'confirmation', paymentInitiated: true, paymentUrl: null, hostedFormToken: null, gatewayPaymentId: 'cod-1', paymentErrorMessage: null, order: { id: 'o1', orderNumber: 'ORD-0001', status: 'new', totalAmount: 7.5, currency: 'KWD', paymentMethod: 'cash', paymentStatus: 'pending' } }),
  getConfirmation: () => of(null),
};

function createRoute(queryParams: Record<string, string> = {}): Partial<ActivatedRoute> {
  return {
    snapshot: {
      paramMap: { get: (_k: string) => null } as unknown as any,
      queryParamMap: { get: (k: string) => queryParams[k] ?? null } as unknown as any,
    } as any,
  };
}

describe('CheckoutPageComponent', () => {
  let component: CheckoutPageComponent;
  let fixture: ComponentFixture<CheckoutPageComponent>;

  async function createComponent(queryParams: Record<string, string> = {}): Promise<void> {
    await TestBed.configureTestingModule({
      imports: [
        CheckoutPageComponent,
        RouterTestingModule,
        HttpClientTestingModule,
        TranslateModule.forRoot({ loader: { provide: TranslateLoader, useClass: FakeTranslateLoader } }),
      ],
      providers: [
        CartService,
        { provide: PLATFORM_ID, useValue: 'server' },
        { provide: API_BASE_URL, useValue: 'http://localhost' },
        { provide: LanguageToggleService, useValue: mockLangToggle },
        { provide: CheckoutService, useValue: mockCheckoutService },
        { provide: ActivatedRoute, useValue: createRoute(queryParams) },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CheckoutPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await createComponent();
  });

  it('renders without error', () => {
    expect(component).toBeTruthy();
  });

  it('starts on delivery step', () => {
    expect(component.step()).toBe('delivery');
  });

  it('delivery form is invalid when fields are empty', () => {
    expect(component.deliveryFormValid).toBeFalse();
  });

  it('delivery form is valid when required fields are filled including zone', () => {
    component.form.fullName = 'Ahmed';
    component.form.phone = '12345678';
    component.form.email = 'a@b.com';
    component.form.block = '5';
    component.form.street = '12';
    component.form.area = 'Salmiya';
    component.selectedZoneId.set('z1');
    expect(component.deliveryFormValid).toBeTrue();
  });

  it('goToPayment advances to payment step when form is valid (mock resolves sync)', () => {
    component.form.fullName = 'Ahmed';
    component.form.phone = '12345678';
    component.form.email = 'a@b.com';
    component.form.block = '5';
    component.form.street = '12';
    component.form.area = 'Salmiya';
    component.selectedZoneId.set('z1');
    component.goToPayment();
    expect(component.step()).toBe('payment');
  });

  it('goToPayment does not advance when form is invalid', () => {
    component.goToPayment();
    expect(component.step()).toBe('delivery');
  });

  it('itemLineTotal calculates correctly', () => {
    const item = { itemId: 'i', slug: 's', categorySlug: 'c', nameEn: 'N', nameAr: 'ن', price: 5, quantity: 2, selectedModifiers: [] };
    expect(component.itemLineTotal(item)).toBe(10);
  });

  it('does NOT show payment-failed banner when no query params', () => {
    expect(component.paymentFailedBanner()).toBeFalse();
  });

  it('shows payment-failed banner when URL has ?payment=failed', async () => {
    await TestBed.resetTestingModule();
    await createComponent({ payment: 'failed' });
    expect(component.paymentFailedBanner()).toBeTrue();
    expect(component.step()).toBe('payment');
  });

  it('shows redirect overlay when placeOrder() returns paymentUrl', async () => {
    const checkoutSvcSpy = jasmine.createSpyObj('CheckoutService', [
      'getBranches', 'getDeliveryZones', 'setCheckoutDetails', 'getPaymentMethods', 'initiatePayment',
    ]);
    checkoutSvcSpy.getBranches.and.returnValue(of([{ id: 'b1', nameEn: 'Main', nameAr: 'الرئيسي' }]));
    checkoutSvcSpy.getDeliveryZones.and.returnValue(of([]));
    checkoutSvcSpy.getPaymentMethods.and.returnValue(of([]));
    checkoutSvcSpy.initiatePayment.and.returnValue(of({
      cartId: 'c1', checkoutStep: 'payment', paymentInitiated: true,
      paymentUrl: 'https://pay.example.com/redirect',
      hostedFormToken: null, gatewayPaymentId: 'gw-1', paymentErrorMessage: null,
      order: { id: 'o1', orderNumber: 'ORD-001', status: 'new', totalAmount: 5, currency: 'KWD', paymentMethod: 'knet', paymentStatus: 'pending' },
    }));

    await TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [
        CheckoutPageComponent,
        RouterTestingModule,
        HttpClientTestingModule,
        TranslateModule.forRoot({ loader: { provide: TranslateLoader, useClass: FakeTranslateLoader } }),
      ],
      providers: [
        CartService,
        { provide: PLATFORM_ID, useValue: 'server' },
        { provide: API_BASE_URL, useValue: 'http://localhost' },
        { provide: LanguageToggleService, useValue: mockLangToggle },
        { provide: CheckoutService, useValue: checkoutSvcSpy },
        { provide: ActivatedRoute, useValue: createRoute() },
      ],
    }).compileComponents();

    const f = TestBed.createComponent(CheckoutPageComponent);
    const c = f.componentInstance;
    f.detectChanges();

    c.step.set('payment');
    c.selectedMethod.set('knet');
    c.placeOrder();

    expect(c.redirectingToPayment()).toBeTrue();
  });

  it('goToPayment shows session_expired error and stays on delivery step when cart expired', fakeAsync(() => {
    const checkoutSvcSpy = jasmine.createSpyObj('CheckoutService', [
      'getBranches', 'getDeliveryZones', 'setCheckoutDetails', 'getPaymentMethods', 'initiatePayment',
    ]);
    checkoutSvcSpy.getBranches.and.returnValue(of([{ id: 'b1', nameEn: 'Main', nameAr: 'الرئيسي' }]));
    checkoutSvcSpy.getDeliveryZones.and.returnValue(of([]));
    checkoutSvcSpy.getPaymentMethods.and.returnValue(of([]));
    checkoutSvcSpy.setCheckoutDetails.and.returnValue(of({ code: 'CART_EXPIRED' }));

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [
        CheckoutPageComponent,
        RouterTestingModule,
        HttpClientTestingModule,
        TranslateModule.forRoot({ loader: { provide: TranslateLoader, useClass: FakeTranslateLoader } }),
      ],
      providers: [
        CartService,
        { provide: PLATFORM_ID, useValue: 'server' },
        { provide: API_BASE_URL, useValue: 'http://localhost' },
        { provide: LanguageToggleService, useValue: mockLangToggle },
        { provide: CheckoutService, useValue: checkoutSvcSpy },
        { provide: ActivatedRoute, useValue: createRoute() },
      ],
    }).compileComponents();

    const f = TestBed.createComponent(CheckoutPageComponent);
    const c = f.componentInstance;
    const navigateSpy = spyOn(TestBed.inject(Router), 'navigate').and.returnValue(Promise.resolve(true));
    f.detectChanges();

    c.form.fullName = 'Ahmed';
    c.form.phone = '12345678';
    c.form.email = 'a@b.com';
    c.form.block = '5';
    c.form.street = '12';
    c.form.area = 'Salmiya';
    c.selectedZoneId.set('z1');

    c.goToPayment();

    expect(c.step()).toBe('delivery');
    expect(c.detailsError()).toBe('checkout.session_expired');

    tick(2000);
    expect(navigateSpy).toHaveBeenCalledWith(['/en/cart']);
  }));

  it('auto-selects single branch and sets selectedBranchId without showing dropdown', async () => {
    expect(component.selectedBranchId()).toBe('b1');
    expect(component.branches().length).toBe(1);
    const select = fixture.nativeElement.querySelector('#branchSel');
    expect(select).toBeNull();
  });

  it('shows branch dropdown when multiple branches are returned', async () => {
    const checkoutSvcSpy = jasmine.createSpyObj('CheckoutService', [
      'getBranches', 'getDeliveryZones', 'setCheckoutDetails', 'getPaymentMethods', 'initiatePayment',
    ]);
    checkoutSvcSpy.getBranches.and.returnValue(of([
      { id: 'b1', nameEn: 'Main Branch', nameAr: 'الفرع الرئيسي' },
      { id: 'b2', nameEn: 'Second Branch', nameAr: 'الفرع الثاني' },
    ]));
    checkoutSvcSpy.getDeliveryZones.and.returnValue(of([]));
    checkoutSvcSpy.getPaymentMethods.and.returnValue(of([]));

    await TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [
        CheckoutPageComponent,
        RouterTestingModule,
        HttpClientTestingModule,
        TranslateModule.forRoot({ loader: { provide: TranslateLoader, useClass: FakeTranslateLoader } }),
      ],
      providers: [
        CartService,
        { provide: PLATFORM_ID, useValue: 'server' },
        { provide: API_BASE_URL, useValue: 'http://localhost' },
        { provide: LanguageToggleService, useValue: mockLangToggle },
        { provide: CheckoutService, useValue: checkoutSvcSpy },
        { provide: ActivatedRoute, useValue: createRoute() },
      ],
    }).compileComponents();

    const f = TestBed.createComponent(CheckoutPageComponent);
    const c = f.componentInstance;
    f.detectChanges();

    expect(c.branches().length).toBe(2);
    expect(c.selectedBranchId()).toBe('b1');
    f.detectChanges();
    const select = f.nativeElement.querySelector('#branchSel');
    expect(select).toBeTruthy();
  });

  it('shows online redirect note when non-cash method is selected and active', async () => {
    await TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [
        CheckoutPageComponent,
        RouterTestingModule,
        HttpClientTestingModule,
        TranslateModule.forRoot({ loader: { provide: TranslateLoader, useClass: FakeTranslateLoader } }),
      ],
      providers: [
        CartService,
        { provide: PLATFORM_ID, useValue: 'server' },
        { provide: API_BASE_URL, useValue: 'http://localhost' },
        { provide: LanguageToggleService, useValue: mockLangToggle },
        {
          provide: CheckoutService,
          useValue: {
            ...mockCheckoutService,
            getPaymentMethods: () => of([{ key: 'knet', label: 'KNET', labelAr: 'كي-نت' }]),
          },
        },
        { provide: ActivatedRoute, useValue: createRoute() },
      ],
    }).compileComponents();
    const f = TestBed.createComponent(CheckoutPageComponent);
    const c = f.componentInstance;
    f.detectChanges();

    // knet should auto-select since it's the first method
    expect(c.selectedMethod()).toBe('knet');

    c.step.set('payment');
    f.detectChanges();

    const note = f.nativeElement.querySelector('.sf-checkout__redirect-note');
    expect(note).toBeTruthy();
  });
});
