import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { of } from 'rxjs';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';

import { CategoriesService } from '../../../core/services/categories.service';
import { MenuService } from '../../../core/services/menu.service';
import { MenuSchedulesService } from '../../../core/services/menu-schedules.service';
import { MenuScheduleComponent } from './menu-schedule.component';
import { MenuSchedule } from '../../../core/models/menu-schedule.model';

class MockLoader implements TranslateLoader {
  getTranslation() {
    return of({});
  }
}

const MOCK_RULES: MenuSchedule[] = [
  {
    id: 'sch-1',
    entityType: 'item',
    entityId: 'mi-1',
    entityNameEn: 'Lunch Set',
    entityNameAr: 'وجبة الغداء',
    daysOfWeek: [1, 2, 3, 4, 5],
    startTime: '11:00:00',
    endTime: '15:00:00',
    isActive: true,
  },
];

const MOCK_CATEGORIES = [
  {
    id: 'cat-1',
    parentId: null,
    nameEn: 'Mains',
    nameAr: 'الرئيسية',
    descriptionEn: null,
    descriptionAr: null,
    imageUrl: null,
    sortOrder: 1,
    isPublished: true,
  },
];

const MOCK_MENU_LIST = {
  items: [
    {
      id: 'mi-1',
      categoryId: 'cat-1',
      categoryNameEn: 'Mains',
      nameEn: 'Lunch Set',
      nameAr: 'وجبة الغداء',
      descriptionEn: null,
      descriptionAr: null,
      price: 4.5,
      imageUrl: null,
      isPublished: true,
      isAvailable: true,
      preparationTime: null,
      calories: null,
      spiceLevel: 0,
      tags: null,
      sku: null,
      sortOrder: 1,
      modifierGroupIds: [],
    },
  ],
  totalCount: 1,
  page: 1,
  pageSize: 100,
};

function buildFixture() {
  const mockSchedules = {
    getAll: jasmine.createSpy('getAll').and.returnValue(of(MOCK_RULES)),
    getByItem: jasmine.createSpy('getByItem').and.returnValue(of([])),
    create: jasmine.createSpy('create').and.returnValue(of(MOCK_RULES[0])),
    update: jasmine.createSpy('update').and.returnValue(of(MOCK_RULES[0])),
    delete: jasmine.createSpy('delete').and.returnValue(of(void 0)),
  };
  const mockCategories = {
    getAll: jasmine.createSpy('getAll').and.returnValue(of(MOCK_CATEGORIES)),
  };
  const mockMenu = {
    getAll: jasmine.createSpy('getAll').and.returnValue(of(MOCK_MENU_LIST)),
  };

  TestBed.configureTestingModule({
    imports: [
      MenuScheduleComponent,
      TranslateModule.forRoot({ loader: { provide: TranslateLoader, useClass: MockLoader } }),
    ],
    providers: [
      { provide: MenuSchedulesService, useValue: mockSchedules },
      { provide: CategoriesService, useValue: mockCategories },
      { provide: MenuService, useValue: mockMenu },
    ],
  });

  return {
    fixture: TestBed.createComponent(MenuScheduleComponent),
    mockSchedules,
    mockCategories,
    mockMenu,
  };
}

describe('MenuScheduleComponent', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('renders without error', fakeAsync(() => {
    const { fixture } = buildFixture();
    fixture.detectChanges();
    tick();
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  }));

  it('fires getAll on init', fakeAsync(() => {
    const { fixture, mockSchedules, mockCategories, mockMenu } = buildFixture();
    fixture.detectChanges();
    tick();
    expect(mockSchedules.getAll).toHaveBeenCalled();
    expect(mockCategories.getAll).toHaveBeenCalled();
    expect(mockMenu.getAll).toHaveBeenCalled();
    expect(fixture.componentInstance.rules().length).toBe(1);
  }));

  it('calls create when saveForm is submitted with valid values', fakeAsync(() => {
    const { fixture, mockSchedules } = buildFixture();
    fixture.detectChanges();
    tick();

    fixture.componentInstance.openAdd();
    fixture.componentInstance.form.set({
      entityType: 'item',
      entityId: 'mi-1',
      daysOfWeek: [1, 2],
      startTime: '09:00',
      endTime: '12:00',
      isActive: true,
    });
    fixture.componentInstance.saveForm();
    tick();

    expect(mockSchedules.create).toHaveBeenCalled();
  }));

  it('calls delete after user confirms', fakeAsync(() => {
    spyOn(window, 'confirm').and.returnValue(true);
    const { fixture, mockSchedules } = buildFixture();
    fixture.detectChanges();
    tick();

    fixture.componentInstance.confirmDelete(MOCK_RULES[0]);
    tick();

    expect(mockSchedules.delete).toHaveBeenCalledWith('sch-1');
  }));

  it('does not delete when user cancels confirm', fakeAsync(() => {
    spyOn(window, 'confirm').and.returnValue(false);
    const { fixture, mockSchedules } = buildFixture();
    fixture.detectChanges();
    tick();

    fixture.componentInstance.confirmDelete(MOCK_RULES[0]);
    tick();

    expect(mockSchedules.delete).not.toHaveBeenCalled();
  }));

  it('flags an error when end time is not after start time', fakeAsync(() => {
    const { fixture, mockSchedules } = buildFixture();
    fixture.detectChanges();
    tick();

    fixture.componentInstance.openAdd();
    fixture.componentInstance.form.set({
      entityType: 'item',
      entityId: 'mi-1',
      daysOfWeek: [1],
      startTime: '12:00',
      endTime: '09:00',
      isActive: true,
    });
    fixture.componentInstance.saveForm();

    expect(mockSchedules.create).not.toHaveBeenCalled();
    expect(fixture.componentInstance.formError()).toBe('VALIDATION_END_AFTER_START');
  }));

  it('flags an error when no days are selected', fakeAsync(() => {
    const { fixture, mockSchedules } = buildFixture();
    fixture.detectChanges();
    tick();

    fixture.componentInstance.openAdd();
    fixture.componentInstance.form.set({
      entityType: 'item',
      entityId: 'mi-1',
      daysOfWeek: [],
      startTime: '09:00',
      endTime: '12:00',
      isActive: true,
    });
    fixture.componentInstance.saveForm();

    expect(mockSchedules.create).not.toHaveBeenCalled();
    expect(fixture.componentInstance.formError()).toBe('VALIDATION_DAYS_REQUIRED');
  }));

  it('flags an error when no entity is selected', fakeAsync(() => {
    const { fixture, mockSchedules } = buildFixture();
    fixture.detectChanges();
    tick();

    fixture.componentInstance.openAdd();
    fixture.componentInstance.form.set({
      entityType: 'item',
      entityId: '',
      daysOfWeek: [1],
      startTime: '09:00',
      endTime: '12:00',
      isActive: true,
    });
    fixture.componentInstance.saveForm();

    expect(mockSchedules.create).not.toHaveBeenCalled();
    expect(fixture.componentInstance.formError()).toBe('VALIDATION_ENTITY_REQUIRED');
  }));
});
