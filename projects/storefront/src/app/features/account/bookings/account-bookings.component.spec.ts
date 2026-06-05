import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { PLATFORM_ID, signal } from '@angular/core';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TranslateModule } from '@ngx-translate/core';
import { RouterTestingModule } from '@angular/router/testing';
import { Subject, of, throwError } from 'rxjs';

import { API_BASE_URL } from '@shared/api';
import { LanguageToggleService } from '@shared/i18n';
import type { SupportedLang } from '@shared/i18n';
import { AccountBookingsComponent, AccountBookingsService, BookingItem } from './account-bookings.component';

const BASE = 'http://test-api';

const MOCK_BOOKINGS: BookingItem[] = [
  {
    id: 'b1',
    serviceNameEn: 'Haircut',
    serviceNameAr: 'قصة شعر',
    staffNameEn: 'Alice',
    staffNameAr: 'أليس',
    scheduledAt: '2026-07-15T10:00:00Z',
    durationMinutes: 45,
    status: 'confirmed',
    branchNameEn: 'Main Branch',
    branchNameAr: 'الفرع الرئيسي',
    notes: null,
  },
  {
    id: 'b2',
    serviceNameEn: 'Manicure',
    serviceNameAr: 'مانيكير',
    staffNameEn: null,
    staffNameAr: null,
    scheduledAt: '2026-07-20T14:00:00Z',
    durationMinutes: 30,
    status: 'pending',
    branchNameEn: null,
    branchNameAr: null,
    notes: null,
  },
];

function buildLangService(lang: SupportedLang = 'en') {
  return {
    current: signal<SupportedLang>(lang).asReadonly(),
    isRtl: signal(false).asReadonly(),
  };
}

describe('AccountBookingsComponent', () => {
  afterEach(() => TestBed.resetTestingModule());

  describe('with mocked AccountBookingsService', () => {
    function createFixture(
      bookings: BookingItem[],
      options?: { lang?: SupportedLang },
    ) {
      const svc = {
        getBookings: jasmine.createSpy('getBookings').and.returnValue(of(bookings)),
        cancelBooking: jasmine.createSpy('cancelBooking').and.returnValue(of(undefined)),
      };

      TestBed.configureTestingModule({
        imports: [
          AccountBookingsComponent,
          TranslateModule.forRoot(),
          RouterTestingModule,
        ],
        providers: [
          { provide: PLATFORM_ID, useValue: 'server' },
          { provide: API_BASE_URL, useValue: BASE },
          { provide: AccountBookingsService, useValue: svc },
          { provide: LanguageToggleService, useValue: buildLangService(options?.lang) },
        ],
      });

      const fixture = TestBed.createComponent(AccountBookingsComponent);
      fixture.detectChanges();
      return { fixture, component: fixture.componentInstance, svc };
    }

    it('creates without error', () => {
      const { fixture } = createFixture([]);
      expect(fixture.componentInstance).toBeTruthy();
    });

    it('shows skeleton while loading', () => {
      // Return an observable that never completes during this check
      const svc = {
        getBookings: jasmine.createSpy('getBookings').and.returnValue(
          new Subject<BookingItem[]>().asObservable(),
        ),
        cancelBooking: jasmine.createSpy('cancelBooking'),
      };

      TestBed.configureTestingModule({
        imports: [AccountBookingsComponent, TranslateModule.forRoot(), RouterTestingModule],
        providers: [
          { provide: PLATFORM_ID, useValue: 'server' },
          { provide: API_BASE_URL, useValue: BASE },
          { provide: AccountBookingsService, useValue: svc },
          { provide: LanguageToggleService, useValue: buildLangService() },
        ],
      });

      const fixture = TestBed.createComponent(AccountBookingsComponent);
      expect(fixture.componentInstance.loading()).toBeTrue();
      fixture.detectChanges();
      const skeleton = fixture.debugElement.query(By.css('.acc-book__skeleton-list'));
      expect(skeleton).toBeTruthy();
    });

    it('shows empty state when no bookings returned', () => {
      const { fixture } = createFixture([]);
      fixture.detectChanges();
      const empty = fixture.debugElement.query(By.css('.acc-book__empty'));
      expect(empty).toBeTruthy();
      expect(fixture.componentInstance.items().length).toBe(0);
    });

    it('renders booking cards after data loads', () => {
      const { fixture } = createFixture(MOCK_BOOKINGS);
      fixture.detectChanges();
      const cards = fixture.debugElement.queryAll(By.css('.acc-book__card'));
      expect(cards.length).toBe(2);
    });

    it('shows the service name from the correct language column', () => {
      const { fixture } = createFixture(MOCK_BOOKINGS, { lang: 'ar' });
      fixture.detectChanges();
      const firstServiceName = fixture.debugElement.query(By.css('.acc-book__service-name'));
      expect(firstServiceName.nativeElement.textContent.trim()).toBe('قصة شعر');
    });

    it('shows status badge on each card', () => {
      const { fixture } = createFixture(MOCK_BOOKINGS);
      fixture.detectChanges();
      const badges = fixture.debugElement.queryAll(By.css('.acc-book__status-badge'));
      expect(badges.length).toBe(MOCK_BOOKINGS.length);
    });

    it('shows cancel button for upcoming pending/confirmed bookings', () => {
      const { fixture } = createFixture(MOCK_BOOKINGS);
      fixture.detectChanges();
      const cancelBtns = fixture.debugElement.queryAll(By.css('.acc-book__cancel-btn'));
      // Both bookings in MOCK_BOOKINGS are 'confirmed' and 'pending' — both should show cancel
      expect(cancelBtns.length).toBe(2);
    });

    it('does NOT show cancel button when on past tab', () => {
      const { fixture, component } = createFixture(MOCK_BOOKINGS);
      component.activeTab.set('past');
      fixture.detectChanges();
      const cancelBtns = fixture.debugElement.queryAll(By.css('.acc-book__cancel-btn'));
      expect(cancelBtns.length).toBe(0);
    });

    it('does NOT show cancel button for completed bookings', () => {
      const completed: BookingItem[] = [
        { ...MOCK_BOOKINGS[0], status: 'completed' },
      ];
      const { fixture } = createFixture(completed);
      fixture.detectChanges();
      const cancelBtns = fixture.debugElement.queryAll(By.css('.acc-book__cancel-btn'));
      expect(cancelBtns.length).toBe(0);
    });

    it('switchTab() reloads data for the new tab', () => {
      const { component, svc } = createFixture(MOCK_BOOKINGS);
      svc.getBookings.calls.reset();
      component.switchTab('past');
      expect(svc.getBookings).toHaveBeenCalledWith('past');
    });

    it('switchTab() is a no-op when the same tab is already active', () => {
      const { component, svc } = createFixture(MOCK_BOOKINGS);
      svc.getBookings.calls.reset();
      component.switchTab('upcoming'); // already on upcoming
      expect(svc.getBookings).not.toHaveBeenCalled();
    });

    it('cancelBooking() optimistically removes the item after success', () => {
      spyOn(window, 'confirm').and.returnValue(true);
      const { component } = createFixture(MOCK_BOOKINGS);
      expect(component.items().length).toBe(2);
      component.cancelBooking(MOCK_BOOKINGS[0]);
      expect(component.items().length).toBe(1);
      expect(component.items()[0].id).toBe('b2');
    });

    it('cancelBooking() does nothing when user cancels the confirm dialog', () => {
      spyOn(window, 'confirm').and.returnValue(false);
      const { component, svc } = createFixture(MOCK_BOOKINGS);
      component.cancelBooking(MOCK_BOOKINGS[0]);
      expect(svc.cancelBooking).not.toHaveBeenCalled();
      expect(component.items().length).toBe(2);
    });

    it('cancelBooking() resets cancellingId on API error', () => {
      spyOn(window, 'confirm').and.returnValue(true);
      const svc = {
        getBookings: jasmine.createSpy('getBookings').and.returnValue(of(MOCK_BOOKINGS)),
        cancelBooking: jasmine.createSpy('cancelBooking').and.returnValue(throwError(() => new Error('fail'))),
      };

      TestBed.configureTestingModule({
        imports: [AccountBookingsComponent, TranslateModule.forRoot(), RouterTestingModule],
        providers: [
          { provide: PLATFORM_ID, useValue: 'server' },
          { provide: API_BASE_URL, useValue: BASE },
          { provide: AccountBookingsService, useValue: svc },
          { provide: LanguageToggleService, useValue: buildLangService() },
        ],
      });

      const fixture = TestBed.createComponent(AccountBookingsComponent);
      fixture.detectChanges();
      const component = fixture.componentInstance;
      component.cancelBooking(MOCK_BOOKINGS[0]);
      expect(component.cancellingId()).toBeNull();
      // Items should be unchanged since the API failed
      expect(component.items().length).toBe(2);
    });

    it('loading resets to false on API error', () => {
      const svc = {
        getBookings: jasmine.createSpy('getBookings').and.returnValue(throwError(() => new Error('fail'))),
        cancelBooking: jasmine.createSpy('cancelBooking'),
      };

      TestBed.configureTestingModule({
        imports: [AccountBookingsComponent, TranslateModule.forRoot(), RouterTestingModule],
        providers: [
          { provide: PLATFORM_ID, useValue: 'server' },
          { provide: API_BASE_URL, useValue: BASE },
          { provide: AccountBookingsService, useValue: svc },
          { provide: LanguageToggleService, useValue: buildLangService() },
        ],
      });

      const fixture = TestBed.createComponent(AccountBookingsComponent);
      fixture.detectChanges();
      expect(fixture.componentInstance.loading()).toBeFalse();
      expect(fixture.componentInstance.items().length).toBe(0);
    });
  });

  describe('AccountBookingsService via HttpTestingController', () => {
    beforeEach(() => {
      TestBed.configureTestingModule({
        imports: [HttpClientTestingModule],
        providers: [
          { provide: API_BASE_URL, useValue: BASE },
        ],
      });
    });

    afterEach(() => {
      TestBed.inject(HttpTestingController).verify();
    });

    it('getBookings() GETs correct URL with status param', () => {
      const svc = TestBed.inject(AccountBookingsService);
      const httpMock = TestBed.inject(HttpTestingController);

      svc.getBookings('upcoming').subscribe();
      const req = httpMock.expectOne((r) => r.url === `${BASE}/storefront/account/bookings`);
      expect(req.request.params.get('status')).toBe('upcoming');
      req.flush([]);
    });

    it('cancelBooking() PATCHes correct URL', () => {
      const svc = TestBed.inject(AccountBookingsService);
      const httpMock = TestBed.inject(HttpTestingController);

      svc.cancelBooking('booking-123').subscribe();
      const req = httpMock.expectOne(`${BASE}/storefront/account/bookings/booking-123/cancel`);
      expect(req.request.method).toBe('PATCH');
      req.flush(null);
    });
  });
});
