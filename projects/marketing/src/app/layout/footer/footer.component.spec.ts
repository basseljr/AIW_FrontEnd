import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslateModule } from '@ngx-translate/core';
import { FooterComponent } from './footer.component';

describe('FooterComponent', () => {
  let component: FooterComponent;
  let fixture: ComponentFixture<FooterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        FooterComponent,
        RouterTestingModule,
        TranslateModule.forRoot(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(FooterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display current year', () => {
    const year = new Date().getFullYear();
    expect(component.currentYear).toBe(year);
  });

  it('should render logo', () => {
    const el = fixture.nativeElement as HTMLElement;
    const logo = el.querySelector('.mk-footer__logo');
    expect(logo).toBeTruthy();
  });

  it('should render quick links', () => {
    const el = fixture.nativeElement as HTMLElement;
    const links = el.querySelectorAll('.mk-footer__links a');
    expect(links.length).toBeGreaterThan(0);
  });

  it('should render social icons', () => {
    const el = fixture.nativeElement as HTMLElement;
    const social = el.querySelectorAll('.mk-footer__social-link');
    expect(social.length).toBeGreaterThanOrEqual(3);
  });

  it('should start with lang "en"', () => {
    expect(component.currentLang()).toBe('en');
  });

  it('should toggle lang', () => {
    component.toggleLang();
    expect(component.currentLang()).toBe('ar');
  });
});
