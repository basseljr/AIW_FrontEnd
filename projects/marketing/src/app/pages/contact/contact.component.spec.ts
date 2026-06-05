import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslateModule } from '@ngx-translate/core';
import { of } from 'rxjs';
import { ContactComponent } from './contact.component';
import { ContactService } from '../../core/services/contact.service';

describe('ContactComponent', () => {
  let component: ContactComponent;
  let fixture: ComponentFixture<ContactComponent>;

  const contactServiceSpy = jasmine.createSpyObj<ContactService>('ContactService', ['send']);
  contactServiceSpy.send.and.returnValue(of(undefined));

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ContactComponent,
        RouterTestingModule,
        TranslateModule.forRoot(),
      ],
      providers: [
        { provide: ContactService, useValue: contactServiceSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ContactComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should start in form state (not success)', () => {
    expect(component.success()).toBeFalse();
  });

  it('should not be submitting initially', () => {
    expect(component.submitting()).toBeFalse();
  });

  it('should reset form', () => {
    component.form.name = 'Test';
    component.success.set(true);
    component.resetForm();
    expect(component.success()).toBeFalse();
    expect(component.form.name).toBe('');
  });

  it('should render contact form', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.mk-contact__form')).toBeTruthy();
  });

  it('should render WhatsApp CTA', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.mk-contact__whatsapp')).toBeTruthy();
  });

  it('should show success state when success is true', () => {
    component.success.set(true);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.mk-contact__success')).toBeTruthy();
    expect(el.querySelector('.mk-contact__form')).toBeNull();
  });
});
