import {
  ComponentFixture,
  TestBed,
  fakeAsync,
  tick,
} from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { Subject, of, throwError } from 'rxjs';

import {
  StorefrontEditorComponent,
  StorefrontEditorService,
} from './storefront-editor.component';

const MOCK_SETTINGS = {
  logoUrl: 'https://example.com/logo.png',
  announcementBarEnabled: true,
  announcementBarTextEn: 'Free shipping today',
  announcementBarTextAr: 'شحن مجاني اليوم',
  announcementBarBgColor: '#F59E0B',
  heroEnabled: true,
  heroTitleEn: 'Welcome',
  heroTitleAr: 'أهلاً',
  heroSubtitleEn: 'Best products here',
  heroSubtitleAr: 'أفضل المنتجات هنا',
  heroImageUrl: 'https://example.com/hero.jpg',
  featuredCategoriesEnabled: true,
  buttonStyle: 'rounded' as const,
  footerShowAddress: true,
  footerShowPhone: true,
  footerShowSocialLinks: false,
  footerCopyrightTextEn: '© 2026 My Store',
  footerCopyrightTextAr: '© 2026 متجري',
};

describe('StorefrontEditorComponent', () => {
  let fixture: ComponentFixture<StorefrontEditorComponent>;
  let component: StorefrontEditorComponent;
  let mockService: jasmine.SpyObj<StorefrontEditorService>;

  beforeEach(async () => {
    mockService = jasmine.createSpyObj<StorefrontEditorService>(
      'StorefrontEditorService',
      ['getSettings', 'updateSettings']
    );
    mockService.getSettings.and.returnValue(of({ ...MOCK_SETTINGS }));
    mockService.updateSettings.and.returnValue(of({ ...MOCK_SETTINGS }));

    await TestBed.configureTestingModule({
      imports: [
        StorefrontEditorComponent,
        FormsModule,
        TranslateModule.forRoot(),
      ],
    })
      .overrideProvider(StorefrontEditorService, { useValue: mockService })
      .compileComponents();

    fixture = TestBed.createComponent(StorefrontEditorComponent);
    component = fixture.componentInstance;
  });

  it('creates the component without error', () => {
    expect(component).toBeTruthy();
  });

  it('shows loading shimmer state on init before data arrives', fakeAsync(() => {
    const subject = new Subject<typeof MOCK_SETTINGS>();
    mockService.getSettings.and.returnValue(subject.asObservable());

    fixture.detectChanges(); // ngOnInit runs; subject hasn't emitted → loading stays true
    fixture.detectChanges();

    expect(component.loading()).toBeTrue();
    const shimmer = fixture.nativeElement.querySelector('.db-sfe__shimmer-block');
    expect(shimmer).toBeTruthy();

    subject.next({ ...MOCK_SETTINGS });
    subject.complete();
    tick();
    fixture.detectChanges();

    expect(component.loading()).toBeFalse();
  }));

  it('hides shimmer and shows content after data loads', fakeAsync(() => {
    fixture.detectChanges(); // triggers ngOnInit → getSettings
    tick();
    fixture.detectChanges();

    expect(component.loading()).toBeFalse();
    const shimmer = fixture.nativeElement.querySelector(
      '.db-sfe__shimmer-block'
    );
    expect(shimmer).toBeNull();

    // An input field should be present (header tab is default)
    const input = fixture.nativeElement.querySelector('#sfe-logo-url');
    expect(input).toBeTruthy();
  }));

  it('switchTab() changes the active tab', fakeAsync(() => {
    fixture.detectChanges();
    tick();
    fixture.detectChanges();

    expect(component.activeTab()).toBe('header');
    component.switchTab('homepage');
    fixture.detectChanges();

    expect(component.activeTab()).toBe('homepage');

    // Header panel gone, homepage panel present
    const logoInput = fixture.nativeElement.querySelector('#sfe-logo-url');
    expect(logoInput).toBeNull();
    const heroToggle = fixture.nativeElement.querySelector('#sfe-hero-enabled');
    expect(heroToggle).toBeTruthy();
  }));

  it('clears banners when switching tabs', fakeAsync(() => {
    fixture.detectChanges();
    tick();
    fixture.detectChanges();

    component['successMsg'].set(true);
    component['saveError'].set('some error');
    component.switchTab('style');

    expect(component.successMsg()).toBeFalse();
    expect(component.saveError()).toBeNull();
  }));

  it('displays save success banner after successful save', fakeAsync(() => {
    fixture.detectChanges();
    tick();
    fixture.detectChanges();

    component.handleSave();
    tick();
    fixture.detectChanges();

    expect(component.successMsg()).toBeTrue();
    const banner = fixture.nativeElement.querySelector('.db-sfe__success');
    expect(banner).toBeTruthy();

    tick(3000); // flush auto-dismiss timer
  }));

  it('auto-dismisses success banner after 3 seconds', fakeAsync(() => {
    fixture.detectChanges();
    tick();
    fixture.detectChanges();

    component.handleSave();
    tick();
    fixture.detectChanges();

    expect(component.successMsg()).toBeTrue();

    tick(3000);
    fixture.detectChanges();

    expect(component.successMsg()).toBeFalse();
  }));

  it('displays error banner when save fails', fakeAsync(() => {
    mockService.updateSettings.and.returnValue(
      throwError(() => ({ message: 'Network error' }))
    );

    fixture.detectChanges();
    tick();
    fixture.detectChanges();

    component.handleSave();
    tick();
    fixture.detectChanges();

    expect(component.saving()).toBeFalse();
    expect(component.saveError()).toBe('Network error');
    const banner = fixture.nativeElement.querySelector('.db-sfe__error-banner');
    expect(banner).toBeTruthy();
  }));

  it('calls getSettings once on ngOnInit', fakeAsync(() => {
    fixture.detectChanges();
    tick();
    expect(mockService.getSettings).toHaveBeenCalledTimes(1);
  }));

  it('populates fields from loaded settings', fakeAsync(() => {
    fixture.detectChanges();
    tick();
    fixture.detectChanges();

    expect(component.logoUrl).toBe(MOCK_SETTINGS.logoUrl);
    expect(component.announcementBarEnabled).toBeTrue();
    expect(component.heroTitleEn).toBe('Welcome');
    expect(component.buttonStyle).toBe('rounded');
    expect(component.footerShowAddress).toBeTrue();
    expect(component.footerShowSocialLinks).toBeFalse();
  }));

  it('sets loading false even when getSettings fails', fakeAsync(() => {
    mockService.getSettings.and.returnValue(
      throwError(() => new Error('500'))
    );

    fixture.detectChanges();
    tick();
    fixture.detectChanges();

    expect(component.loading()).toBeFalse();
  }));

  it('passes all settings fields to updateSettings on save', fakeAsync(() => {
    fixture.detectChanges();
    tick();
    fixture.detectChanges();

    component.buttonStyle = 'pill';
    component.footerShowPhone = false;
    component.handleSave();
    tick();

    const calledWith = mockService.updateSettings.calls.mostRecent().args[0];
    expect(calledWith.buttonStyle).toBe('pill');
    expect(calledWith.footerShowPhone).toBeFalse();
    // ensure full object was passed, not partial
    expect(calledWith.heroEnabled).toBeDefined();
    expect(calledWith.announcementBarEnabled).toBeDefined();

    tick(3000); // flush auto-dismiss timer
  }));

  it('renders all four tabs in the tab bar', fakeAsync(() => {
    fixture.detectChanges();
    tick();
    fixture.detectChanges();

    const tabs = fixture.nativeElement.querySelectorAll('.db-sfe__tab');
    expect(tabs.length).toBe(4);
  }));

  it('marks the active tab with --active modifier class', fakeAsync(() => {
    fixture.detectChanges();
    tick();
    fixture.detectChanges();

    component.switchTab('footer');
    fixture.detectChanges();

    const activeTabs = fixture.nativeElement.querySelectorAll(
      '.db-sfe__tab--active'
    );
    expect(activeTabs.length).toBe(1);
  }));
});
