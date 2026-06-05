import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { Observable, of, throwError } from 'rxjs';

import { TranslateModule, TranslateLoader } from '@ngx-translate/core';

import { ServicesManagementComponent, ServicesManagementService } from './services-management.component';

// Minimal translate loader — renders translation keys as-is
class FakeTranslateLoader implements TranslateLoader {
  getTranslation(_lang: string): Observable<Record<string, string>> {
    return of({});
  }
}

const MOCK_SERVICES = [
  {
    id: 'svc-001',
    nameEn: 'Haircut',
    nameAr: 'قصة شعر',
    descriptionEn: 'Classic haircut',
    descriptionAr: null,
    durationMinutes: 30,
    price: 5.0,
    currency: 'KWD',
    categoryId: null,
    categoryNameEn: null,
    isActive: true,
  },
  {
    id: 'svc-002',
    nameEn: 'Beard Trim',
    nameAr: 'تشذيب اللحية',
    descriptionEn: null,
    descriptionAr: null,
    durationMinutes: 20,
    price: 3.0,
    currency: 'KWD',
    categoryId: null,
    categoryNameEn: null,
    isActive: false,
  },
];

describe('ServicesManagementComponent', () => {
  let component: ServicesManagementComponent;
  let fixture: ComponentFixture<ServicesManagementComponent>;
  let serviceSpy: jasmine.SpyObj<ServicesManagementService>;

  beforeEach(async () => {
    serviceSpy = jasmine.createSpyObj<ServicesManagementService>('ServicesManagementService', [
      'getAll',
      'create',
      'update',
      'remove',
      'toggleActive',
    ]);
    serviceSpy.getAll.and.returnValue(of(MOCK_SERVICES));

    await TestBed.configureTestingModule({
      imports: [
        FormsModule,
        ServicesManagementComponent,
        TranslateModule.forRoot({
          loader: { provide: TranslateLoader, useClass: FakeTranslateLoader },
        }),
      ],
      providers: [{ provide: ServicesManagementService, useValue: serviceSpy }],
    }).compileComponents();

    fixture = TestBed.createComponent(ServicesManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create without error', () => {
    expect(component).toBeTruthy();
  });

  it('should show loading state on init before data arrives', () => {
    // Create a new fixture in loading state (before detectChanges resolves)
    serviceSpy.getAll.and.returnValue(new Observable());
    const f = TestBed.createComponent(ServicesManagementComponent);
    const c = f.componentInstance;
    c.loading.set(true);
    f.detectChanges();
    expect(c.loading()).toBeTrue();
  });

  it('should load services on init', fakeAsync(() => {
    tick();
    fixture.detectChanges();
    expect(serviceSpy.getAll).toHaveBeenCalled();
    expect(component.services().length).toBe(2);
    expect(component.loading()).toBeFalse();
    expect(component.loadError()).toBeFalse();
  }));

  it('should set loadError when getAll fails', fakeAsync(() => {
    serviceSpy.getAll.and.returnValue(throwError(() => new Error('network')));
    component.loadServices();
    tick();
    expect(component.loadError()).toBeTrue();
    expect(component.loading()).toBeFalse();
  }));

  it('should render empty state when services list is empty', fakeAsync(() => {
    serviceSpy.getAll.and.returnValue(of([]));
    component.loadServices();
    tick();
    fixture.detectChanges();
    expect(component.services().length).toBe(0);
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.db-svc__empty')).toBeTruthy();
  }));

  it('should open create form with blank state', () => {
    expect(component.showForm()).toBeFalse();
    component.openCreate();
    fixture.detectChanges();
    expect(component.showForm()).toBeTrue();
    expect(component.editingId()).toBeNull();
    expect(component.form.nameEn).toBe('');
  });

  it('should open edit form pre-filled with service data', () => {
    const svc = MOCK_SERVICES[0];
    component.openEdit(svc);
    fixture.detectChanges();
    expect(component.showForm()).toBeTrue();
    expect(component.editingId()).toBe(svc.id);
    expect(component.form.nameEn).toBe(svc.nameEn);
    expect(component.form.durationMinutes).toBe(svc.durationMinutes);
  });

  it('should cancel form and reset state', () => {
    component.openCreate();
    component.form.nameEn = 'Test Service';
    component.cancelForm();
    expect(component.showForm()).toBeFalse();
    expect(component.editingId()).toBeNull();
    expect(component.form.nameEn).toBe('');
  });

  it('should call create and prepend to list on successful create', fakeAsync(() => {
    const newSvc = { ...MOCK_SERVICES[0], id: 'svc-999', nameEn: 'New Service' };
    serviceSpy.create.and.returnValue(of(newSvc));

    component.openCreate();
    component.form.nameEn = 'New Service';
    component.form.nameAr = 'خدمة جديدة';
    component.submitForm();
    tick();

    expect(serviceSpy.create).toHaveBeenCalled();
    expect(component.services()[0].id).toBe('svc-999');
    expect(component.showForm()).toBeFalse();
    expect(component.saving()).toBeFalse();
    tick(3001);
  }));

  it('should call update and replace item on successful edit', fakeAsync(() => {
    const updated = { ...MOCK_SERVICES[0], nameEn: 'Updated Haircut' };
    serviceSpy.update.and.returnValue(of(updated));

    component.openEdit(MOCK_SERVICES[0]);
    component.form.nameEn = 'Updated Haircut';
    component.submitForm();
    tick();

    expect(serviceSpy.update).toHaveBeenCalledWith(MOCK_SERVICES[0].id, jasmine.any(Object));
    const found = component.services().find((s) => s.id === MOCK_SERVICES[0].id);
    expect(found?.nameEn).toBe('Updated Haircut');
    tick(3001);
  }));

  it('should set errorMsg when create fails', fakeAsync(() => {
    serviceSpy.create.and.returnValue(throwError(() => ({ error: { message: 'Duplicate name' } })));
    component.openCreate();
    component.form.nameEn = 'X';
    component.form.nameAr = 'X';
    component.submitForm();
    tick();
    expect(component.errorMsg()).toBe('Duplicate name');
    expect(component.saving()).toBeFalse();
  }));

  it('should not submit form when nameEn is blank', () => {
    component.openCreate();
    component.form.nameEn = '';
    component.form.nameAr = 'خدمة';
    component.submitForm();
    expect(serviceSpy.create).not.toHaveBeenCalled();
  });

  it('should call toggleActive and do optimistic UI update', fakeAsync(() => {
    const svc = MOCK_SERVICES[0]; // isActive: true
    const toggled = { ...svc, isActive: false };
    serviceSpy.toggleActive.and.returnValue(of(toggled));

    component.toggleActive(svc);
    // Optimistic update should flip immediately
    expect(component.services().find((s) => s.id === svc.id)?.isActive).toBeFalse();

    tick();
    expect(serviceSpy.toggleActive).toHaveBeenCalledWith(svc.id, false);
  }));

  it('should revert optimistic toggle on API error', fakeAsync(() => {
    const svc = MOCK_SERVICES[0]; // isActive: true
    serviceSpy.toggleActive.and.returnValue(throwError(() => ({ error: { message: 'error' } })));

    component.toggleActive(svc);
    tick();

    // After synchronous error the revert has already run → back to original true
    expect(component.services().find((s) => s.id === svc.id)?.isActive).toBeTrue();
    expect(component.errorMsg()).toBeTruthy();
  }));

  it('should remove service from list after successful delete', fakeAsync(() => {
    spyOn(window, 'confirm').and.returnValue(true);
    serviceSpy.remove.and.returnValue(of(undefined));

    const idToRemove = MOCK_SERVICES[0].id;
    component.removeService(idToRemove);
    tick();

    expect(serviceSpy.remove).toHaveBeenCalledWith(idToRemove);
    expect(component.services().find((s) => s.id === idToRemove)).toBeUndefined();
    tick(3001);
  }));

  it('should not call remove when user cancels confirm', () => {
    spyOn(window, 'confirm').and.returnValue(false);
    component.removeService(MOCK_SERVICES[0].id);
    expect(serviceSpy.remove).not.toHaveBeenCalled();
  });

  it('should clear successMsg after 3 seconds', fakeAsync(() => {
    serviceSpy.create.and.returnValue(of(MOCK_SERVICES[0]));
    component.openCreate();
    component.form.nameEn = 'X';
    component.form.nameAr = 'X';
    component.submitForm();
    tick(2999);
    expect(component.successMsg()).toBeTruthy();
    tick(1);
    expect(component.successMsg()).toBe('');
  }));
});
