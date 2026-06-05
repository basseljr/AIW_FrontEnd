import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslateModule } from '@ngx-translate/core';
import { PricingComponent } from './pricing.component';

describe('PricingComponent', () => {
  let component: PricingComponent;
  let fixture: ComponentFixture<PricingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        PricingComponent,
        RouterTestingModule,
        TranslateModule.forRoot(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PricingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should default to monthly billing', () => {
    expect(component.annual()).toBeFalse();
  });

  it('should toggle to annual billing', () => {
    component.annual.set(true);
    expect(component.annual()).toBeTrue();
  });

  it('should show monthly price when not annual', () => {
    const basicPlan = component.plans.find(p => p.key === 'basic')!;
    expect(component.getPlanPrice(basicPlan)).toBe(29);
  });

  it('should show discounted price when annual', () => {
    component.annual.set(true);
    const basicPlan = component.plans.find(p => p.key === 'basic')!;
    expect(component.getPlanPrice(basicPlan)).toBe(23);
  });

  it('should show discounted pro price when annual', () => {
    component.annual.set(true);
    const proPlan = component.plans.find(p => p.key === 'pro')!;
    expect(component.getPlanPrice(proPlan)).toBe(47);
  });

  it('should show discounted enterprise price when annual', () => {
    component.annual.set(true);
    const entPlan = component.plans.find(p => p.key === 'enterprise')!;
    expect(component.getPlanPrice(entPlan)).toBe(95);
  });

  it('should start with no FAQ open', () => {
    expect(component.openFaq()).toBeNull();
  });

  it('should open a FAQ item', () => {
    component.toggleFaq(0);
    expect(component.openFaq()).toBe(0);
  });

  it('should close an open FAQ item', () => {
    component.toggleFaq(0);
    component.toggleFaq(0);
    expect(component.openFaq()).toBeNull();
  });

  it('should switch open FAQ to different item', () => {
    component.toggleFaq(0);
    component.toggleFaq(2);
    expect(component.openFaq()).toBe(2);
  });

  it('should render 3 plan cards', () => {
    const el = fixture.nativeElement as HTMLElement;
    const plans = el.querySelectorAll('.mk-pricing__plan');
    expect(plans.length).toBe(3);
  });

  it('should render FAQ items', () => {
    const el = fixture.nativeElement as HTMLElement;
    const faqs = el.querySelectorAll('.mk-pricing__faq-item');
    expect(faqs.length).toBe(5);
  });
});
