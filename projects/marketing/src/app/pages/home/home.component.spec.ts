import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslateModule } from '@ngx-translate/core';
import { HomeComponent } from './home.component';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        HomeComponent,
        RouterTestingModule,
        TranslateModule.forRoot(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render hero section', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.mk-hero')).toBeTruthy();
  });

  it('should render proof bar', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.mk-proof')).toBeTruthy();
  });

  it('should render 3 business type cards', () => {
    const el = fixture.nativeElement as HTMLElement;
    const cards = el.querySelectorAll('.mk-biz-card');
    expect(cards.length).toBe(3);
  });

  it('should render 4 how-it-works steps', () => {
    const el = fixture.nativeElement as HTMLElement;
    const steps = el.querySelectorAll('.mk-how__step');
    expect(steps.length).toBe(4);
  });

  it('should render 8 feature cards', () => {
    const el = fixture.nativeElement as HTMLElement;
    const feats = el.querySelectorAll('.mk-feat-card');
    expect(feats.length).toBe(8);
  });

  it('should render template tabs', () => {
    const el = fixture.nativeElement as HTMLElement;
    const tabs = el.querySelectorAll('.mk-tpl__tab');
    expect(tabs.length).toBe(3);
  });

  it('should default template tab to restaurant', () => {
    expect(component.activeTpl()).toBe('restaurant');
  });

  it('should switch template tab', () => {
    component.activeTpl.set('retail');
    expect(component.activeTpl()).toBe('retail');
  });

  it('should render final CTA', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.mk-final-cta')).toBeTruthy();
  });
});
