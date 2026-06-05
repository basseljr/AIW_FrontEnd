import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslateModule } from '@ngx-translate/core';
import { HeaderComponent } from './header.component';

describe('HeaderComponent', () => {
  let component: HeaderComponent;
  let fixture: ComponentFixture<HeaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        HeaderComponent,
        RouterTestingModule,
        TranslateModule.forRoot(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should start with mobile menu closed', () => {
    expect(component.mobileOpen()).toBeFalse();
  });

  it('should toggle mobile menu open', () => {
    component.toggleMobile();
    expect(component.mobileOpen()).toBeTrue();
  });

  it('should close mobile menu', () => {
    component.toggleMobile();
    component.closeMobile();
    expect(component.mobileOpen()).toBeFalse();
  });

  it('should start with lang "en"', () => {
    expect(component.currentLang()).toBe('en');
  });

  it('should toggle lang to ar', () => {
    component.toggleLang();
    expect(component.currentLang()).toBe('ar');
  });

  it('should toggle lang back to en', () => {
    component.toggleLang();
    component.toggleLang();
    expect(component.currentLang()).toBe('en');
  });

  it('should render logo with Numu text', () => {
    const el = fixture.nativeElement as HTMLElement;
    const logo = el.querySelector('.mk-header__logo-text');
    expect(logo?.textContent?.trim()).toBe('Numu');
  });

  it('should render nav links', () => {
    const el = fixture.nativeElement as HTMLElement;
    const navLinks = el.querySelectorAll('.mk-header__nav-link');
    expect(navLinks.length).toBeGreaterThan(0);
  });

  it('should render CTA button', () => {
    const el = fixture.nativeElement as HTMLElement;
    const cta = el.querySelector('.mk-header__cta');
    expect(cta).toBeTruthy();
  });
});
