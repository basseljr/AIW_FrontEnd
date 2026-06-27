import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TranslateModule } from '@ngx-translate/core';
import { ActivatedRoute } from '@angular/router';
import { of, throwError } from 'rxjs';
import { signal } from '@angular/core';

import { provideApiBaseUrl } from '@shared/api';
import { LanguageToggleService } from '@shared/i18n';
import { ServiceDetailComponent } from './service-detail.component';
import { CatalogService } from '../../../../../core/services/catalog.service';
import { CatalogItemDetail } from '../../../../../core/models/catalog.model';

const mockLang = {
  current: signal<'en' | 'ar'>('en'),
  isRtl: signal(false),
  toggle: () => {},
};

function makeRoute(serviceSlug: string): Partial<ActivatedRoute> {
  return {
    snapshot: {
      paramMap: {
        get: (key: string) => (key === 'serviceSlug' ? serviceSlug : null),
      } as any,
    } as any,
  };
}

const mockServiceItem: CatalogItemDetail = {
  id: 'aaaa-bbbb-cccc-dddd-eeee',
  nameEn: 'Deep Tissue Massage',
  nameAr: 'مساج الأنسجة العميقة',
  price: 25.000,
  durationMinutes: 60,
  descriptionEn: 'Relaxing massage',
  descriptionAr: 'مساج مريح',
  productType: 'service',
  slug: undefined,
};

function setup(
  serviceSlug = 'aaaa-bbbb-cccc-dddd-eeee',
  catalogResult: CatalogItemDetail | null = mockServiceItem,
) {
  const catalogSpy = jasmine.createSpyObj('CatalogService', ['getItemDetail']);
  catalogSpy.getItemDetail.and.returnValue(
    catalogResult ? of(catalogResult) : throwError(() => new Error('Not found')),
  );

  TestBed.configureTestingModule({
    imports: [
      ServiceDetailComponent,
      TranslateModule.forRoot(),
    ],
    providers: [
      provideRouter([]),
      provideHttpClient(),
      provideHttpClientTesting(),
      provideApiBaseUrl('http://localhost'),
      { provide: LanguageToggleService, useValue: mockLang },
      { provide: CatalogService, useValue: catalogSpy },
      { provide: ActivatedRoute, useValue: makeRoute(serviceSlug) },
    ],
  });

  const fixture = TestBed.createComponent(ServiceDetailComponent);
  const component = fixture.componentInstance;
  fixture.detectChanges();
  return { fixture, component, catalogSpy };
}

describe('ServiceDetailComponent', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('renders without error', () => {
    const { component } = setup();
    expect(component).toBeTruthy();
  });

  it('loads item using serviceSlug from route on init', () => {
    const slug = 'aaaa-bbbb-cccc-dddd-eeee';
    const { catalogSpy } = setup(slug);
    expect(catalogSpy.getItemDetail).toHaveBeenCalledWith('', slug);
  });

  it('sets item signal after successful load', () => {
    const { component } = setup();
    expect(component.item()).toEqual(mockServiceItem);
    expect(component.loading()).toBeFalse();
  });

  it('sets loading false and item null on error', () => {
    const { component } = setup('bad-id', null);
    expect(component.item()).toBeNull();
    expect(component.loading()).toBeFalse();
  });

  describe('onBookNow()', () => {
    it('navigates using item.id when item has no slug', () => {
      const { component } = setup();
      const router = TestBed.inject(Router);
      const navSpy = spyOn(router, 'navigate');

      component.onBookNow();

      expect(navSpy).toHaveBeenCalledWith(['/', 'en', 'book', 'aaaa-bbbb-cccc-dddd-eeee']);
      expect(component.toastVisible()).toBeFalse();
    });

    it('navigates using item.slug when present', () => {
      const itemWithSlug: CatalogItemDetail = { ...mockServiceItem, slug: 'deep-tissue-massage' };
      const { component } = setup('deep-tissue-massage', itemWithSlug);
      const router = TestBed.inject(Router);
      const navSpy = spyOn(router, 'navigate');

      component.onBookNow();

      expect(navSpy).toHaveBeenCalledWith(['/', 'en', 'book', 'deep-tissue-massage']);
      expect(component.toastVisible()).toBeFalse();
    });

    it('does nothing when item is null', () => {
      const { component } = setup('bad-id', null);
      const router = TestBed.inject(Router);
      const navSpy = spyOn(router, 'navigate');

      component.onBookNow();

      expect(navSpy).not.toHaveBeenCalled();
      expect(component.toastVisible()).toBeFalse();
    });
  });
});
