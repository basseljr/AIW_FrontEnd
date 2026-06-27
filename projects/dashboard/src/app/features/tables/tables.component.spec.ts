import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { Observable, of, throwError } from 'rxjs';

import { TranslateLoader, TranslateModule } from '@ngx-translate/core';

import { TablesComponent } from './tables.component';
import { TablesService } from '../../core/services/tables.service';
import { BranchesService } from '../../core/services/branches.service';
import { BranchListItem } from '../../core/models/branch.model';
import {
  RestaurantTable,
  RestaurantTableDetail,
  RestaurantTableListResult,
} from '../../core/models/table.model';

class FakeTranslateLoader implements TranslateLoader {
  getTranslation(_lang: string): Observable<Record<string, string>> {
    return of({});
  }
}

const BRANCH_ID = 'bbbbbbbb-0000-0000-0000-000000000001';
const TABLE_ID  = 'cccccccc-0000-0000-0000-000000000001';

function mockBranch(partial: Partial<BranchListItem> = {}): BranchListItem {
  return {
    id: BRANCH_ID,
    tenantId: 'tttttttt-0000-0000-0000-000000000001',
    nameEn: 'Main Branch',
    nameAr: 'الفرع الرئيسي',
    address: null,
    phone: null,
    latitude: null,
    longitude: null,
    isActive: true,
    workingHoursJson: null,
    ...partial,
  };
}

function mockTable(partial: Partial<RestaurantTable> = {}): RestaurantTable {
  return {
    id: TABLE_ID,
    branchId: BRANCH_ID,
    branchNameEn: 'Main Branch',
    label: 'Table 1',
    qrCodeUrl: 'https://example.com/qr/1',
    status: 'available',
    sortOrder: 0,
    capacity: 4,
    ...partial,
  };
}

function mockDetail(partial: Partial<RestaurantTableDetail> = {}): RestaurantTableDetail {
  return {
    id: TABLE_ID,
    branchId: BRANCH_ID,
    label: 'Table 1',
    qrCodeUrl: 'https://example.com/qr/1',
    status: 'active',
    sortOrder: 0,
    capacity: 4,
    ...partial,
  };
}

function emptyListResult(): RestaurantTableListResult {
  return { items: [] };
}

function populatedListResult(): RestaurantTableListResult {
  return { items: [mockTable()] };
}

describe('TablesComponent', () => {
  let fixture: ComponentFixture<TablesComponent>;
  let component: TablesComponent;
  let tablesService: jasmine.SpyObj<TablesService>;
  let branchesService: jasmine.SpyObj<BranchesService>;

  beforeEach(async () => {
    tablesService = jasmine.createSpyObj<TablesService>('TablesService', [
      'getTables',
      'getTableById',
      'createTable',
      'updateTable',
      'deleteTable',
      'regenerateQrCode',
      'getTablesForBranch',
    ]);
    tablesService.getTables.and.returnValue(of(emptyListResult()));

    branchesService = jasmine.createSpyObj<BranchesService>('BranchesService', [
      'getAll',
      'getById',
      'create',
      'update',
      'delete',
    ]);
    branchesService.getAll.and.returnValue(of([]));

    await TestBed.configureTestingModule({
      imports: [
        FormsModule,
        TablesComponent,
        TranslateModule.forRoot({
          loader: { provide: TranslateLoader, useClass: FakeTranslateLoader },
        }),
      ],
      providers: [
        { provide: TablesService, useValue: tablesService },
        { provide: BranchesService, useValue: branchesService },
      ],
    }).compileComponents();
  });

  function create(): void {
    fixture = TestBed.createComponent(TablesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  // ── Rendering ────────────────────────────────────────────────────────────
  it('renders without error', () => {
    create();
    expect(fixture.nativeElement).toBeTruthy();
    expect(component).toBeTruthy();
  });

  it('calls branchesService.getAll on init', () => {
    create();
    expect(branchesService.getAll).toHaveBeenCalledTimes(1);
  });

  it('does NOT call getTables before a branch is selected', () => {
    create();
    expect(tablesService.getTables).not.toHaveBeenCalled();
  });

  it('auto-selects the only active branch and loads tables', fakeAsync(() => {
    branchesService.getAll.and.returnValue(of([mockBranch()]));
    tablesService.getTables.and.returnValue(of(populatedListResult()));
    create();
    tick();

    expect(component.selectedBranchId()).toBe(BRANCH_ID);
    expect(tablesService.getTables).toHaveBeenCalledOnceWith(BRANCH_ID);
    expect(component.tables().length).toBe(1);
  }));

  // ── Branch change ────────────────────────────────────────────────────────
  it('getTables fires on branch change', () => {
    create();
    tablesService.getTables.and.returnValue(of(populatedListResult()));
    component.onBranchChange(BRANCH_ID);

    expect(tablesService.getTables).toHaveBeenCalledOnceWith(BRANCH_ID);
    expect(component.selectedBranchId()).toBe(BRANCH_ID);
    expect(component.tables().length).toBe(1);
  });

  it('clears tables when branch is deselected', () => {
    create();
    component.tables.set([mockTable()]);
    component.onBranchChange('');
    expect(component.tables().length).toBe(0);
  });

  it('sets error signal when loadTables fails', fakeAsync(() => {
    create();
    tablesService.getTables.and.returnValue(throwError(() => new Error('network')));
    component.onBranchChange(BRANCH_ID);
    tick();

    expect(component.error()).toBeTrue();
    expect(component.loading()).toBeFalse();
  }));

  // ── Dialogs ──────────────────────────────────────────────────────────────
  it('openAddDialog opens the form in create mode', () => {
    create();
    component.selectedBranchId.set(BRANCH_ID);

    component.openAddDialog();
    expect(component.showForm()).toBeTrue();
    expect(component.editing()).toBeNull();
    expect(component.form().label).toBe('');
    expect(component.form().capacity).toBe(4);
  });

  it('openAddDialog is a no-op without a selected branch', () => {
    create();
    component.openAddDialog();
    expect(component.showForm()).toBeFalse();
  });

  it('openEditDialog pre-fills the form from the row', () => {
    create();
    const row = mockTable({ label: 'VIP 2', capacity: 6, status: 'occupied' });
    component.openEditDialog(row);

    expect(component.showForm()).toBeTrue();
    expect(component.editing()).toBe(row);
    expect(component.form().label).toBe('VIP 2');
    expect(component.form().capacity).toBe(6);
    expect(component.form().isActive).toBeTrue();
  });

  it('closeForm resets all form state', () => {
    create();
    component.showForm.set(true);
    component.formError.set('boom');
    component.formTouched.set(true);
    component.closeForm();

    expect(component.showForm()).toBeFalse();
    expect(component.editing()).toBeNull();
    expect(component.formError()).toBeNull();
    expect(component.formTouched()).toBeFalse();
  });

  // ── Validation ───────────────────────────────────────────────────────────
  it('isFormValid is false for empty label', () => {
    create();
    component.form.set({ label: '   ', capacity: 4, description: '', isActive: true });
    expect(component.isFormValid()).toBeFalse();
  });

  it('isCapacityValid rejects out-of-range values', () => {
    create();
    component.form.set({ label: 'OK', capacity: 0, description: '', isActive: true });
    expect(component.isCapacityValid()).toBeFalse();

    component.form.set({ label: 'OK', capacity: 51, description: '', isActive: true });
    expect(component.isCapacityValid()).toBeFalse();

    component.form.set({ label: 'OK', capacity: 4, description: '', isActive: true });
    expect(component.isCapacityValid()).toBeTrue();
  });

  it('isFormValid is true for label + valid capacity', () => {
    create();
    component.form.set({ label: 'Patio 3', capacity: 4, description: '', isActive: true });
    expect(component.isFormValid()).toBeTrue();
  });

  // ── Submit (create) ──────────────────────────────────────────────────────
  it('submitForm does nothing when invalid', () => {
    create();
    component.selectedBranchId.set(BRANCH_ID);
    component.openAddDialog();
    component.form.set({ label: '', capacity: 4, description: '', isActive: true });
    component.submitForm();

    expect(tablesService.createTable).not.toHaveBeenCalled();
    expect(component.formTouched()).toBeTrue();
  });

  it('createTable is called on Add submit', fakeAsync(() => {
    create();
    component.selectedBranchId.set(BRANCH_ID);
    component.openAddDialog();
    component.form.set({ label: 'Table 9', capacity: 6, description: '', isActive: true });

    tablesService.createTable.and.returnValue(of(mockDetail({ id: 'new-id', label: 'Table 9', capacity: 6 })));
    component.submitForm();
    tick();

    expect(tablesService.createTable).toHaveBeenCalledOnceWith({
      branchId: BRANCH_ID,
      label: 'Table 9',
      sortOrder: 0,
      capacity: 6,
    });
    expect(component.tables().find((t) => t.id === 'new-id')).toBeTruthy();
    expect(component.showForm()).toBeFalse();
    expect(component.saving()).toBeFalse();
    tick(3001); // flush toast clear setTimeout
  }));

  it('sets formError if createTable fails', fakeAsync(() => {
    create();
    component.selectedBranchId.set(BRANCH_ID);
    component.openAddDialog();
    component.form.set({ label: 'X', capacity: 2, description: '', isActive: true });

    tablesService.createTable.and.returnValue(throwError(() => new Error('boom')));
    component.submitForm();
    tick();

    expect(component.formError()).toBe('common.save_error');
    expect(component.saving()).toBeFalse();
  }));

  // ── Submit (update) ──────────────────────────────────────────────────────
  it('updateTable is called on Edit submit', fakeAsync(() => {
    create();
    component.selectedBranchId.set(BRANCH_ID);
    const existing = mockTable({ status: 'available' });
    component.tables.set([existing]);
    component.openEditDialog(existing);
    component.form.set({ label: 'Table 1 Renamed', capacity: 8, description: '', isActive: true });

    tablesService.updateTable.and.returnValue(of(mockDetail({ label: 'Table 1 Renamed', capacity: 8 })));
    component.submitForm();
    tick();

    expect(tablesService.updateTable).toHaveBeenCalledOnceWith(
      TABLE_ID,
      jasmine.objectContaining({ label: 'Table 1 Renamed', capacity: 8 }),
    );
    expect(component.tables()[0].label).toBe('Table 1 Renamed');
    expect(component.showForm()).toBeFalse();
    tick(3001);
  }));

  it('Edit submit sends status=inactive when toggle is off', fakeAsync(() => {
    create();
    component.selectedBranchId.set(BRANCH_ID);
    const existing = mockTable({ status: 'available' });
    component.tables.set([existing]);
    component.openEditDialog(existing);
    component.form.set({ label: 'Table 1', capacity: 4, description: '', isActive: false });

    tablesService.updateTable.and.returnValue(of(mockDetail({ status: 'inactive' })));
    component.submitForm();
    tick();

    const args = tablesService.updateTable.calls.mostRecent().args[1];
    expect(args.status).toBe('inactive');
    tick(3001);
  }));

  // ── Delete ───────────────────────────────────────────────────────────────
  it('askDelete sets the target', () => {
    create();
    const row = mockTable();
    component.askDelete(row);
    expect(component.deleteTarget()).toBe(row);
  });

  it('cancelDelete clears target', () => {
    create();
    component.askDelete(mockTable());
    component.cancelDelete();
    expect(component.deleteTarget()).toBeNull();
  });

  it('deleteTable is called after delete confirmation', fakeAsync(() => {
    create();
    const row = mockTable();
    component.tables.set([row]);
    component.askDelete(row);

    tablesService.deleteTable.and.returnValue(of(void 0));
    component.confirmDelete();
    tick();

    expect(tablesService.deleteTable).toHaveBeenCalledOnceWith(TABLE_ID);
    expect(component.tables().length).toBe(0);
    expect(component.deleteTarget()).toBeNull();
    expect(component.deleting()).toBeFalse();
    tick(3001);
  }));

  it('sets deleteError if deleteTable fails', fakeAsync(() => {
    create();
    const row = mockTable();
    component.tables.set([row]);
    component.askDelete(row);

    tablesService.deleteTable.and.returnValue(throwError(() => new Error('fail')));
    component.confirmDelete();
    tick();

    expect(component.deleteError()).toBe('common.save_error');
    expect(component.deleting()).toBeFalse();
    expect(component.deleteTarget()).toBe(row);
  }));

  // ── QR ───────────────────────────────────────────────────────────────────
  it('regenerateQrCode is called on Regenerate button', fakeAsync(() => {
    create();
    const row = mockTable({ qrCodeUrl: 'https://old/url' });
    component.tables.set([row]);

    tablesService.regenerateQrCode.and.returnValue(
      of(mockDetail({ qrCodeUrl: 'https://new/url' })),
    );
    component.regenerateQr(row);
    tick();

    expect(tablesService.regenerateQrCode).toHaveBeenCalledOnceWith(TABLE_ID);
    expect(component.tables()[0].qrCodeUrl).toBe('https://new/url');
    expect(component.regenId()).toBeNull();
    tick(3001);
  }));

  it('regenerateQr is debounced when one is already in flight', () => {
    create();
    component.regenId.set('something-else');
    component.regenerateQr(mockTable());
    expect(tablesService.regenerateQrCode).not.toHaveBeenCalled();
  });

  it('copyQrUrl is a no-op when qrCodeUrl is null', () => {
    create();
    expect(() => component.copyQrUrl(mockTable({ qrCodeUrl: null }))).not.toThrow();
  });

  // ── Helpers ──────────────────────────────────────────────────────────────
  it('badgeStatus maps known statuses', () => {
    create();
    expect(component.badgeStatus('available')).toBe('available');
    expect(component.badgeStatus('active')).toBe('available');
    expect(component.badgeStatus('occupied')).toBe('occupied');
    expect(component.badgeStatus('reserved')).toBe('reserved');
    expect(component.badgeStatus('inactive')).toBe('inactive');
    expect(component.badgeStatus('weird')).toBe('available');
  });

  it('statusLabelKey returns proper translation keys', () => {
    create();
    expect(component.statusLabelKey('available')).toBe('tables_page.status_available');
    expect(component.statusLabelKey('occupied')).toBe('tables_page.status_occupied');
    expect(component.statusLabelKey('reserved')).toBe('tables_page.status_reserved');
  });

  it('isActiveStatus returns false only for inactive', () => {
    create();
    expect(component.isActiveStatus('available')).toBeTrue();
    expect(component.isActiveStatus('active')).toBeTrue();
    expect(component.isActiveStatus('inactive')).toBeFalse();
  });
});
