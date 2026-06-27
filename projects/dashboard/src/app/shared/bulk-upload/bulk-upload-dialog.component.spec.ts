import { TestBed, fakeAsync, flush, tick } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';

import { BulkUploadDialogComponent } from './bulk-upload-dialog.component';
import { BulkUploadService, BulkUploadResult } from '../../core/services/bulk-upload.service';

class MockLoader implements TranslateLoader {
  getTranslation() { return of({}); }
}

function buildFixture(uploadResult: BulkUploadResult | null = null, fail = false) {
  const result: BulkUploadResult = uploadResult ?? {
    processedRows: 2,
    successCount: 2,
    errorCount: 0,
    errors: [],
  };

  const mockSvc = {
    uploadMenuItems: jasmine.createSpy('uploadMenuItems').and.returnValue(
      fail ? throwError(() => ({ error: { message: 'Server error' } })) : of(result),
    ),
    uploadProducts: jasmine.createSpy('uploadProducts').and.returnValue(of(result)),
  };

  TestBed.configureTestingModule({
    imports: [
      BulkUploadDialogComponent,
      TranslateModule.forRoot({ loader: { provide: TranslateLoader, useClass: MockLoader } }),
    ],
    providers: [{ provide: BulkUploadService, useValue: mockSvc }],
  });

  const fixture = TestBed.createComponent(BulkUploadDialogComponent);
  fixture.componentRef.setInput('entityType', 'menu');
  return { fixture, mockSvc };
}

function makeCsvFile(text: string, name = 'menu.csv'): File {
  const blob = new Blob([text], { type: 'text/csv' });
  const file = new File([blob], name, { type: 'text/csv' });
  (file as File & { __testText__?: string }).__testText__ = text;
  return file;
}

class SyncFileReader {
  result: string | ArrayBuffer | null = null;
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  readAsText(blob: Blob): void {
    const file = blob as Blob & { __testText__?: string };
    this.result = file.__testText__ ?? '';
    queueMicrotask(() => { if (this.onload) this.onload(); });
  }
}

describe('BulkUploadDialogComponent', () => {
  let originalFileReader: typeof FileReader;
  beforeEach(() => {
    originalFileReader = (window as unknown as { FileReader: typeof FileReader }).FileReader;
    (window as unknown as { FileReader: unknown }).FileReader = SyncFileReader as unknown as typeof FileReader;
  });
  afterEach(() => {
    (window as unknown as { FileReader: typeof FileReader }).FileReader = originalFileReader;
  });
  it('renders pick step initially', fakeAsync(() => {
    const { fixture } = buildFixture();
    fixture.detectChanges();
    tick();
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    expect(root.querySelector('.db-bulk__drop')).toBeTruthy();
    expect(fixture.componentInstance.step()).toBe('pick');
  }));

  it('transitions to preview after a CSV file is selected', fakeAsync(() => {
    const { fixture } = buildFixture();
    fixture.detectChanges();
    tick();
    const file = makeCsvFile(
      'Name EN,Name AR,Category,Price\n' +
      'Pizza,بيتزا,Main Course,5.500\n' +
      ',ميسنغ,Main Course,3.000\n',
    );
    const dt = new DataTransfer();
    dt.items.add(file);
    const input = fixture.nativeElement.querySelector('input[type=file]') as HTMLInputElement;
    Object.defineProperty(input, 'files', { value: dt.files });
    input.dispatchEvent(new Event('change'));
    tick();
    fixture.detectChanges();
    flush();
    fixture.detectChanges();
    expect(fixture.componentInstance.step()).toBe('preview');
    expect(fixture.componentInstance.parsedRows().length).toBe(2);
  }));

  it('highlights invalid rows in red', fakeAsync(() => {
    const { fixture } = buildFixture();
    fixture.detectChanges();
    tick();
    const file = makeCsvFile(
      'Name EN,Name AR,Category,Price\n' +
      'Pizza,بيتزا,Main,abc\n' +
      'Burger,برغر,Main,3.250\n',
    );
    const dt = new DataTransfer();
    dt.items.add(file);
    const input = fixture.nativeElement.querySelector('input[type=file]') as HTMLInputElement;
    Object.defineProperty(input, 'files', { value: dt.files });
    input.dispatchEvent(new Event('change'));
    tick();
    fixture.detectChanges();
    flush();
    fixture.detectChanges();
    expect(fixture.componentInstance.invalidCount()).toBe(1);
    expect(fixture.componentInstance.validCount()).toBe(1);
    const invalid = fixture.nativeElement.querySelectorAll('.db-bulk__row--invalid');
    expect(invalid.length).toBe(1);
  }));

  it('confirm calls upload service and transitions to result step', fakeAsync(() => {
    const { fixture, mockSvc } = buildFixture();
    fixture.detectChanges();
    tick();
    const file = makeCsvFile(
      'Name EN,Name AR,Category,Price\nPizza,بيتزا,Main,5.500\n',
    );
    const dt = new DataTransfer();
    dt.items.add(file);
    const input = fixture.nativeElement.querySelector('input[type=file]') as HTMLInputElement;
    Object.defineProperty(input, 'files', { value: dt.files });
    input.dispatchEvent(new Event('change'));
    tick();
    fixture.detectChanges();
    flush();
    fixture.detectChanges();
    fixture.componentInstance.confirm();
    tick();
    fixture.detectChanges();
    expect(mockSvc.uploadMenuItems).toHaveBeenCalled();
    expect(fixture.componentInstance.step()).toBe('result');
  }));

  it('emits closed with null when cancel is clicked', fakeAsync(() => {
    const { fixture } = buildFixture();
    fixture.detectChanges();
    tick();
    let emitted: BulkUploadResult | null | undefined = undefined;
    fixture.componentInstance.closed.subscribe((v) => (emitted = v));
    fixture.componentInstance.cancel();
    tick();
    expect(emitted).toBeNull();
  }));
});
