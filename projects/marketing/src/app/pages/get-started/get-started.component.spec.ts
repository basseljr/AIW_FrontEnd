import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslateModule } from '@ngx-translate/core';
import { of, throwError } from 'rxjs';
import { GetStartedComponent } from './get-started.component';
import { LeadsService } from '../../core/services/leads.service';

describe('GetStartedComponent', () => {
  let component: GetStartedComponent;
  let fixture: ComponentFixture<GetStartedComponent>;
  let leadsServiceSpy: jasmine.SpyObj<LeadsService>;

  beforeEach(async () => {
    const spy = jasmine.createSpyObj<LeadsService>('LeadsService', ['create']);

    await TestBed.configureTestingModule({
      imports: [
        GetStartedComponent,
        RouterTestingModule,
        TranslateModule.forRoot(),
      ],
      providers: [
        { provide: LeadsService, useValue: spy },
      ],
    }).compileComponents();

    leadsServiceSpy = TestBed.inject(LeadsService) as jasmine.SpyObj<LeadsService>;

    fixture = TestBed.createComponent(GetStartedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should start with success false', () => {
    expect(component.success()).toBeFalse();
  });

  it('should start not submitting', () => {
    expect(component.submitting()).toBeFalse();
  });

  it('should have 4 business type options', () => {
    expect(component.businessTypes.length).toBe(4);
  });

  it('should have 3 language preference options', () => {
    expect(component.langPrefs.length).toBe(3);
  });

  it('should not submit when form is invalid', () => {
    const mockForm: any = { invalid: true };
    component.onSubmit(mockForm);
    expect(leadsServiceSpy.create).not.toHaveBeenCalled();
  });

  it('should not submit when businessType is null', () => {
    const mockForm: any = { invalid: false };
    component.model.businessType = null;
    component.model.languagePreference = 'en';
    component.model.gdprConsent = true;
    component.onSubmit(mockForm);
    expect(leadsServiceSpy.create).not.toHaveBeenCalled();
  });

  it('should not submit when languagePreference is null', () => {
    const mockForm: any = { invalid: false };
    component.model.businessType = 'restaurant';
    component.model.languagePreference = null;
    component.model.gdprConsent = true;
    component.onSubmit(mockForm);
    expect(leadsServiceSpy.create).not.toHaveBeenCalled();
  });

  it('should not submit when gdprConsent is false', () => {
    const mockForm: any = { invalid: false };
    component.model.businessType = 'restaurant';
    component.model.languagePreference = 'en';
    component.model.gdprConsent = false;
    component.onSubmit(mockForm);
    expect(leadsServiceSpy.create).not.toHaveBeenCalled();
  });

  it('should call LeadsService.create on valid submit', () => {
    leadsServiceSpy.create.and.returnValue(of({ leadId: '123', referenceNumber: 'NM-001' }));
    const mockForm: any = { invalid: false };
    component.model = {
      businessOwnerName: 'Ahmad',
      email: 'ahmad@test.com',
      phone: '12345678',
      businessName: 'Test Biz',
      businessType: 'restaurant',
      preferredWebsiteName: 'testbiz',
      languagePreference: 'ar',
      notes: '',
      gdprConsent: true,
    };
    component.onSubmit(mockForm);
    expect(leadsServiceSpy.create).toHaveBeenCalled();
  });

  it('should set success to true after successful submit', () => {
    leadsServiceSpy.create.and.returnValue(of({ leadId: '123', referenceNumber: 'NM-001' }));
    const mockForm: any = { invalid: false };
    component.model = {
      businessOwnerName: 'Ahmad',
      email: 'ahmad@test.com',
      phone: '12345678',
      businessName: 'Test Biz',
      businessType: 'retail',
      languagePreference: 'en',
      gdprConsent: true,
    };
    component.onSubmit(mockForm);
    expect(component.success()).toBeTrue();
    expect(component.referenceNumber()).toBe('NM-001');
  });

  it('should set submitError on API error', () => {
    leadsServiceSpy.create.and.returnValue(throwError(() => new Error('server error')));
    const mockForm: any = { invalid: false };
    component.model = {
      businessOwnerName: 'Ahmad',
      email: 'ahmad@test.com',
      phone: '12345678',
      businessName: 'Test Biz',
      businessType: 'service',
      languagePreference: 'both',
      gdprConsent: true,
    };
    component.onSubmit(mockForm);
    expect(component.success()).toBeFalse();
    expect(component.submitError()).toBeTruthy();
  });

  it('should render form initially', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.mk-gs__form')).toBeTruthy();
  });

  it('should show success state after success', () => {
    component.success.set(true);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.mk-gs__success')).toBeTruthy();
    expect(el.querySelector('.mk-gs__form')).toBeNull();
  });
});
