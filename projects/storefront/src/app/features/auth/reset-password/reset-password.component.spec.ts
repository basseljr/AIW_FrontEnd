import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { PLATFORM_ID, signal } from '@angular/core';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TranslateModule } from '@ngx-translate/core';
import { provideRouter } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { of, throwError } from 'rxjs';

import { API_BASE_URL } from '@shared/api';
import { LanguageToggleService } from '@shared/i18n';
import type { SupportedLang } from '@shared/i18n';
import {
  ResetPasswordComponent,
  PasswordResetService,
} from './reset-password.component';

const BASE = 'http://test-api';

function buildLangService(lang: SupportedLang = 'en') {
  return {
    current: signal<SupportedLang>(lang).asReadonly(),
    isRtl: signal(false).asReadonly(),
  };
}

function routeWithToken(token: string | null) {
  return {
    snapshot: {
      queryParamMap: {
        get: (key: string) => (key === 'token' ? token : null),
      },
    },
  };
}

// ─── Helper to build fixture with a given token ─────────────────────────────

function createFixture(options: {
  token: string | null;
  resetSpy?: jasmine.Spy;
}) {
  const resetSpy =
    options.resetSpy ??
    jasmine.createSpy('resetPassword').and.returnValue(of(undefined));

  const resetService = { resetPassword: resetSpy };

  TestBed.configureTestingModule({
    imports: [
      ResetPasswordComponent,
      TranslateModule.forRoot(),
      HttpClientTestingModule,
    ],
    providers: [
      provideRouter([]),
      { provide: PLATFORM_ID, useValue: 'server' },
      { provide: API_BASE_URL, useValue: BASE },
      { provide: PasswordResetService, useValue: resetService },
      { provide: LanguageToggleService, useValue: buildLangService() },
      { provide: ActivatedRoute, useValue: routeWithToken(options.token) },
    ],
  });

  const fixture = TestBed.createComponent(ResetPasswordComponent);
  fixture.detectChanges();
  return { fixture, component: fixture.componentInstance, resetSpy };
}

// ─────────────────────────────────────────────────────────────────────────────

describe('ResetPasswordComponent', () => {
  afterEach(() => TestBed.resetTestingModule());

  describe('no-token state', () => {
    it('shows error UI when token query param is absent', () => {
      const { fixture, component } = createFixture({ token: null });
      expect(component.noToken()).toBeTrue();
      const errorBlock = fixture.debugElement.query(By.css('.rp-page__no-token'));
      expect(errorBlock).toBeTruthy();
    });

    it('does NOT render the form when token is absent', () => {
      const { fixture } = createFixture({ token: null });
      const form = fixture.debugElement.query(By.css('.rp-page__form'));
      expect(form).toBeNull();
    });
  });

  describe('form state (token present)', () => {
    it('creates without error and shows form', () => {
      const { fixture, component } = createFixture({ token: 'abc123' });
      expect(component).toBeTruthy();
      expect(component.noToken()).toBeFalse();
      expect(component.success()).toBeFalse();
      const form = fixture.debugElement.query(By.css('.rp-page__form'));
      expect(form).toBeTruthy();
    });

    it('renders new-password and confirm-password fields', () => {
      const { fixture } = createFixture({ token: 'abc123' });
      expect(fixture.debugElement.query(By.css('#rp-new-password'))).toBeTruthy();
      expect(fixture.debugElement.query(By.css('#rp-confirm-password'))).toBeTruthy();
    });

    it('submit() marks fields touched on empty submit', () => {
      const { component, fixture } = createFixture({ token: 'abc123' });
      component.submit();
      fixture.detectChanges();
      expect(component.form.get('newPassword')?.touched).toBeTrue();
      expect(component.form.get('confirmPassword')?.touched).toBeTrue();
    });

    it('shows mismatch error when passwords do not match', () => {
      const { component, fixture } = createFixture({ token: 'abc123' });
      component.form.get('newPassword')?.setValue('Password1!');
      component.form.get('confirmPassword')?.setValue('Different1!');
      component.form.get('confirmPassword')?.markAsTouched();
      fixture.detectChanges();
      expect(component.mismatch).toBeTrue();
      const err = fixture.debugElement.query(By.css('.rp-page__field-error'));
      expect(err).toBeTruthy();
    });

    it('submit() does NOT call service when form is invalid', () => {
      const { component, resetSpy } = createFixture({ token: 'abc123' });
      component.submit();
      expect(resetSpy).not.toHaveBeenCalled();
    });

    it('submit() does NOT call service when passwords mismatch', () => {
      const { component, resetSpy } = createFixture({ token: 'abc123' });
      component.form.get('newPassword')?.setValue('Password1!');
      component.form.get('confirmPassword')?.setValue('Different1!');
      component.submit();
      expect(resetSpy).not.toHaveBeenCalled();
    });
  });

  describe('success state', () => {
    it('shows success UI after successful API call', fakeAsync(() => {
      const { component, fixture } = createFixture({ token: 'valid-token' });
      component.form.get('newPassword')?.setValue('SecurePass1!');
      component.form.get('confirmPassword')?.setValue('SecurePass1!');
      component.submit();
      tick();
      fixture.detectChanges();

      expect(component.success()).toBeTrue();
      expect(component.submitting()).toBeFalse();
      const successBlock = fixture.debugElement.query(By.css('.rp-page__success'));
      expect(successBlock).toBeTruthy();
    }));

    it('calls resetPassword with the token and newPassword', fakeAsync(() => {
      const { component, resetSpy } = createFixture({ token: 'my-token' });
      component.form.get('newPassword')?.setValue('SecurePass1!');
      component.form.get('confirmPassword')?.setValue('SecurePass1!');
      component.submit();
      tick();

      expect(resetSpy).toHaveBeenCalledOnceWith('my-token', 'SecurePass1!');
    }));

    it('hides form after success', fakeAsync(() => {
      const { component, fixture } = createFixture({ token: 'valid-token' });
      component.form.get('newPassword')?.setValue('SecurePass1!');
      component.form.get('confirmPassword')?.setValue('SecurePass1!');
      component.submit();
      tick();
      fixture.detectChanges();

      const form = fixture.debugElement.query(By.css('.rp-page__form'));
      expect(form).toBeNull();
    }));
  });

  describe('API error handling', () => {
    it('shows API error message on failure', fakeAsync(() => {
      const errorSpy = jasmine
        .createSpy('resetPassword')
        .and.returnValue(throwError(() => ({ error: { message: 'Token expired' } })));

      const { component, fixture } = createFixture({ token: 'expired-token', resetSpy: errorSpy });
      component.form.get('newPassword')?.setValue('SecurePass1!');
      component.form.get('confirmPassword')?.setValue('SecurePass1!');
      component.submit();
      tick();
      fixture.detectChanges();

      expect(component.submitting()).toBeFalse();
      expect(component.success()).toBeFalse();
      expect(component.apiError()).toBe('Token expired');

      const errEl = fixture.debugElement.query(By.css('.rp-page__api-error'));
      expect(errEl).toBeTruthy();
      expect(errEl.nativeElement.textContent.trim()).toBe('Token expired');
    }));

    it('falls back to generic message when API error has no message', fakeAsync(() => {
      const errorSpy = jasmine
        .createSpy('resetPassword')
        .and.returnValue(throwError(() => ({})));

      const { component } = createFixture({ token: 'bad-token', resetSpy: errorSpy });
      component.form.get('newPassword')?.setValue('SecurePass1!');
      component.form.get('confirmPassword')?.setValue('SecurePass1!');
      component.submit();
      tick();

      expect(component.apiError()).toBe('Failed to reset password');
    }));

    it('sets submitting back to false on error', fakeAsync(() => {
      const errorSpy = jasmine
        .createSpy('resetPassword')
        .and.returnValue(throwError(() => ({ error: { message: 'error' } })));

      const { component } = createFixture({ token: 'token', resetSpy: errorSpy });
      component.form.get('newPassword')?.setValue('SecurePass1!');
      component.form.get('confirmPassword')?.setValue('SecurePass1!');
      component.submit();
      tick();

      expect(component.submitting()).toBeFalse();
    }));
  });

  describe('PasswordResetService via HttpTestingController', () => {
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

    it('POSTs to /storefront/auth/reset-password with token and newPassword', () => {
      const svc = TestBed.inject(PasswordResetService);
      const httpMock = TestBed.inject(HttpTestingController);

      svc.resetPassword('my-token', 'NewPass123!').subscribe();

      const req = httpMock.expectOne(`${BASE}/storefront/auth/reset-password`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ token: 'my-token', newPassword: 'NewPass123!' });
      req.flush(null);
    });
  });
});
