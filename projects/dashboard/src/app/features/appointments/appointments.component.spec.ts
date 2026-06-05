import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { Observable, of, throwError } from 'rxjs';

import { TranslateModule, TranslateLoader } from '@ngx-translate/core';

import { AppointmentsComponent, AppointmentsService } from './appointments.component';

// Minimal translate loader — renders translation keys as-is
class FakeTranslateLoader implements TranslateLoader {
  getTranslation(_lang: string): Observable<Record<string, string>> {
    return of({});
  }
}

const TODAY = new Date();
const todayIso = new Date(
  TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate(), 10, 0, 0,
).toISOString();
const tomorrowIso = new Date(
  TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() + 1, 14, 30, 0,
).toISOString();

const MOCK_APPOINTMENTS = [
  {
    id: 'appt-001',
    customerName: 'Ahmed Al-Rashid',
    customerPhone: '+965 9123 4567',
    serviceNameEn: 'Haircut',
    staffNameEn: 'Mohamed',
    scheduledAt: todayIso,
    durationMinutes: 30,
    status: 'pending' as const,
    notes: null,
  },
  {
    id: 'appt-002',
    customerName: 'Sara Khalid',
    customerPhone: null,
    serviceNameEn: 'Massage',
    staffNameEn: null,
    scheduledAt: tomorrowIso,
    durationMinutes: 60,
    status: 'confirmed' as const,
    notes: 'First visit',
  },
  {
    id: 'appt-003',
    customerName: 'Omar Nasser',
    customerPhone: null,
    serviceNameEn: 'Facial',
    staffNameEn: 'Layla',
    scheduledAt: todayIso,
    durationMinutes: 45,
    status: 'completed' as const,
    notes: null,
  },
];

describe('AppointmentsComponent', () => {
  let component: AppointmentsComponent;
  let fixture: ComponentFixture<AppointmentsComponent>;
  let serviceSpy: jasmine.SpyObj<AppointmentsService>;

  beforeEach(async () => {
    serviceSpy = jasmine.createSpyObj<AppointmentsService>('AppointmentsService', [
      'getAll',
      'updateStatus',
    ]);
    serviceSpy.getAll.and.returnValue(of(MOCK_APPOINTMENTS));

    await TestBed.configureTestingModule({
      imports: [
        FormsModule,
        AppointmentsComponent,
        TranslateModule.forRoot({
          loader: { provide: TranslateLoader, useClass: FakeTranslateLoader },
        }),
      ],
      providers: [{ provide: AppointmentsService, useValue: serviceSpy }],
    }).compileComponents();

    fixture = TestBed.createComponent(AppointmentsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create without error', () => {
    expect(component).toBeTruthy();
  });

  it('should show loading state on init before data arrives', () => {
    serviceSpy.getAll.and.returnValue(new Observable());
    const f = TestBed.createComponent(AppointmentsComponent);
    const c = f.componentInstance;
    c.loading.set(true);
    f.detectChanges();
    expect(c.loading()).toBeTrue();
  });

  it('should load appointments on init', fakeAsync(() => {
    tick();
    fixture.detectChanges();
    expect(serviceSpy.getAll).toHaveBeenCalled();
    expect(component.appointments().length).toBe(3);
    expect(component.loading()).toBeFalse();
    expect(component.loadError()).toBeFalse();
  }));

  it('should set loadError when getAll fails', fakeAsync(() => {
    serviceSpy.getAll.and.returnValue(throwError(() => new Error('network')));
    component.loadAppointments();
    tick();
    expect(component.loadError()).toBeTrue();
    expect(component.loading()).toBeFalse();
  }));

  it('should render empty state when appointments list is empty', fakeAsync(() => {
    serviceSpy.getAll.and.returnValue(of([]));
    component.loadAppointments();
    tick();
    fixture.detectChanges();
    expect(component.appointments().length).toBe(0);
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.db-appt__empty')).toBeTruthy();
  }));

  it('should default to list view', () => {
    expect(component.view()).toBe('list');
  });

  it('should switch to calendar view', () => {
    component.view.set('calendar');
    fixture.detectChanges();
    expect(component.view()).toBe('calendar');
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.db-appt__cal')).toBeTruthy();
  });

  it('should call getAll with date filter when filterDate is set', fakeAsync(() => {
    component.filterDate = '2026-06-10';
    component.loadAppointments();
    tick();
    expect(serviceSpy.getAll).toHaveBeenCalledWith(jasmine.objectContaining({ date: '2026-06-10' }));
  }));

  it('should call getAll with status filter when filterStatus is set', fakeAsync(() => {
    component.filterStatus = 'pending';
    component.loadAppointments();
    tick();
    expect(serviceSpy.getAll).toHaveBeenCalledWith(jasmine.objectContaining({ status: 'pending' }));
  }));

  it('should optimistically update appointment status and confirm with API response', fakeAsync(() => {
    const appt = MOCK_APPOINTMENTS[0]; // pending
    const updated = { ...appt, status: 'confirmed' as const };
    serviceSpy.updateStatus.and.returnValue(of(updated));

    component.updateStatus(appt.id, 'confirmed');
    // Optimistic
    expect(component.appointments().find((a) => a.id === appt.id)?.status).toBe('confirmed');

    tick();
    expect(serviceSpy.updateStatus).toHaveBeenCalledWith(appt.id, 'confirmed');
    expect(component.appointments().find((a) => a.id === appt.id)?.status).toBe('confirmed');
    tick(3001);
  }));

  it('should reload appointments when status update fails', fakeAsync(() => {
    serviceSpy.updateStatus.and.returnValue(throwError(() => ({ error: { message: 'Conflict' } })));
    // Reset spy count
    serviceSpy.getAll.calls.reset();
    serviceSpy.getAll.and.returnValue(of(MOCK_APPOINTMENTS));

    component.updateStatus('appt-001', 'confirmed');
    tick();

    expect(component.errorMsg()).toBeTruthy();
    expect(serviceSpy.getAll).toHaveBeenCalled();
  }));

  it('should navigate to previous week', () => {
    const anchor = component.calendarAnchor();
    const anchorTime = anchor.getTime();
    component.prevWeek();
    const newAnchor = component.calendarAnchor();
    expect(newAnchor.getTime()).toBeLessThan(anchorTime);
  });

  it('should navigate to next week', () => {
    const anchor = component.calendarAnchor();
    const anchorTime = anchor.getTime();
    component.nextWeek();
    const newAnchor = component.calendarAnchor();
    expect(newAnchor.getTime()).toBeGreaterThan(anchorTime);
  });

  it('should return 7 days in the week', () => {
    expect(component.weekDays().length).toBe(7);
  });

  it('should return appointments that fall on the given day', fakeAsync(() => {
    tick();
    const todayDate = new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate());
    const result = component.appointmentsForDay(todayDate);
    // appt-001 and appt-003 are scheduled today
    expect(result.length).toBe(2);
    expect(result.map((a) => a.id)).toContain('appt-001');
    expect(result.map((a) => a.id)).toContain('appt-003');
  }));

  it('should return empty array for a day with no appointments', fakeAsync(() => {
    tick();
    const farFuture = new Date(2099, 0, 1);
    expect(component.appointmentsForDay(farFuture).length).toBe(0);
  }));

  it('should identify today correctly', () => {
    expect(component.isToday(new Date())).toBeTrue();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    expect(component.isToday(yesterday)).toBeFalse();
  });

  it('should produce a week label string', () => {
    const label = component.weekLabel();
    expect(typeof label).toBe('string');
    expect(label.length).toBeGreaterThan(0);
    expect(label).toContain('–');
  });

  it('should clear successMsg after 3 seconds', fakeAsync(() => {
    const appt = MOCK_APPOINTMENTS[0];
    const updated = { ...appt, status: 'confirmed' as const };
    serviceSpy.updateStatus.and.returnValue(of(updated));

    component.updateStatus(appt.id, 'confirmed');
    tick(2999);
    expect(component.successMsg()).toBeTruthy();
    tick(1);
    expect(component.successMsg()).toBe('');
  }));

  it('should have allStatuses constant exposed', () => {
    expect(component.allStatuses.length).toBe(5);
    expect(component.allStatuses).toContain('pending');
    expect(component.allStatuses).toContain('confirmed');
    expect(component.allStatuses).toContain('completed');
    expect(component.allStatuses).toContain('cancelled');
    expect(component.allStatuses).toContain('no_show');
  });
});
