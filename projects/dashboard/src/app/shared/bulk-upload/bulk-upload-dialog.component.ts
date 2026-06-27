import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
  ViewChild,
  ElementRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

import { BulkUploadService, BulkUploadResult } from '../../core/services/bulk-upload.service';

export type BulkUploadEntityType = 'menu' | 'product';

type Step = 'pick' | 'preview' | 'result';

interface ParsedRow {
  rowNumber: number;
  cells: Record<string, string>;
  isValid: boolean;
  errors: string[];
}

interface ColumnSpec {
  key: string;
  labelKey: string;
  required: boolean;
}

const MENU_COLUMNS: ColumnSpec[] = [
  { key: 'name_en', labelKey: 'bulk_upload.col_name_en', required: true },
  { key: 'name_ar', labelKey: 'bulk_upload.col_name_ar', required: true },
  { key: 'category', labelKey: 'bulk_upload.col_category', required: true },
  { key: 'price', labelKey: 'bulk_upload.col_price', required: true },
  { key: 'description_en', labelKey: 'bulk_upload.col_desc_en', required: false },
  { key: 'description_ar', labelKey: 'bulk_upload.col_desc_ar', required: false },
  { key: 'available', labelKey: 'bulk_upload.col_available', required: false },
];

const PRODUCT_COLUMNS: ColumnSpec[] = [
  { key: 'product_name_en', labelKey: 'bulk_upload.col_name_en', required: true },
  { key: 'product_name_ar', labelKey: 'bulk_upload.col_name_ar', required: true },
  { key: 'price', labelKey: 'bulk_upload.col_price', required: true },
  { key: 'sku', labelKey: 'bulk_upload.col_sku', required: false },
  { key: 'description_en', labelKey: 'bulk_upload.col_desc_en', required: false },
  { key: 'description_ar', labelKey: 'bulk_upload.col_desc_ar', required: false },
  { key: 'published', labelKey: 'bulk_upload.col_published', required: false },
];

@Component({
  selector: 'db-bulk-upload-dialog',
  standalone: true,
  imports: [TranslateModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="db-bulk__overlay" role="dialog" [attr.aria-modal]="true" (click)="cancel()">
      <div class="db-bulk__dialog" (click)="$event.stopPropagation()">
        <header class="db-bulk__header">
          <div>
            <h2 class="db-bulk__title">{{ 'bulk_upload.dialog_title' | translate }}</h2>
            <p class="db-bulk__subtitle">{{ subtitleKey() | translate }}</p>
          </div>
          <button class="db-bulk__close" type="button" (click)="cancel()" [attr.aria-label]="'bulk_upload.cancel_btn' | translate">x</button>
        </header>

        <div class="db-bulk__body">
          @if (step() === 'pick') {
            <div
              class="db-bulk__drop"
              [class.db-bulk__drop--over]="dragOver()"
              (click)="fileInput.click()"
              (dragover)="onDragOver($event)"
              (dragleave)="onDragLeave()"
              (drop)="onDrop($event)"
              tabindex="0"
              role="button"
              (keydown.enter)="fileInput.click()"
              (keydown.space)="fileInput.click()"
            >
              <span class="db-bulk__drop-text">{{ 'bulk_upload.drop_here' | translate }}</span>
              <span class="db-bulk__drop-hint">{{ 'bulk_upload.step_pick_file' | translate }}</span>
            </div>
            <input
              #fileInput
              class="db-bulk__file"
              type="file"
              accept=".csv,.xls,.xlsx,text/csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              (change)="onFileChanged($event)"
            />
          }

          @if (step() === 'preview') {
            <p class="db-bulk__filename">
              {{ 'bulk_upload.file_selected' | translate: { name: fileName() } }}
            </p>

            @if (isCsv()) {
              <div class="db-bulk__summary" [attr.data-state]="hasErrors() ? 'mixed' : 'ok'">
                {{ 'bulk_upload.validation_summary' | translate: { valid: validCount(), invalid: invalidCount() } }}
              </div>

              <div class="db-bulk__table-wrap">
                <table class="db-bulk__table">
                  <thead>
                    <tr>
                      <th class="db-bulk__th">{{ 'bulk_upload.col_row_status' | translate }}</th>
                      @for (col of columns; track col.key) {
                        <th class="db-bulk__th">{{ col.labelKey | translate }}</th>
                      }
                    </tr>
                  </thead>
                  <tbody>
                    @for (row of parsedRows(); track row.rowNumber) {
                      <tr class="db-bulk__row" [class.db-bulk__row--invalid]="!row.isValid">
                        <td class="db-bulk__td db-bulk__td--status">
                          @if (row.isValid) {
                            <span class="db-bulk__status db-bulk__status--ok">OK</span>
                          } @else {
                            <span class="db-bulk__status db-bulk__status--err" [title]="row.errors.join(' ')">!</span>
                          }
                        </td>
                        @for (col of columns; track col.key) {
                          <td class="db-bulk__td">{{ row.cells[col.key] || '-' }}</td>
                        }
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            } @else {
              <p class="db-bulk__hint">
                {{ 'bulk_upload.step_preview' | translate }}
              </p>
            }
          }

          @if (step() === 'result') {
            <div class="db-bulk__result">
              <p class="db-bulk__result-line db-bulk__result-line--success">
                {{ 'bulk_upload.result_success' | translate: { count: result()?.successCount ?? 0 } }}
              </p>
              @if ((result()?.errorCount ?? 0) > 0) {
                <p class="db-bulk__result-line db-bulk__result-line--error">
                  {{ 'bulk_upload.result_errors' | translate: { count: result()?.errorCount ?? 0 } }}
                </p>
                <ul class="db-bulk__errors">
                  @for (err of result()?.errors ?? []; track $index) {
                    <li class="db-bulk__error-item">
                      {{ 'bulk_upload.error_row' | translate: { row: err.row, message: err.message } }}
                    </li>
                  }
                </ul>
              }
            </div>
          }

          @if (uploadError()) {
            <div class="db-bulk__error-banner" role="alert">{{ uploadError() }}</div>
          }
        </div>

        <footer class="db-bulk__footer">
          @if (step() === 'result') {
            <button class="db-bulk__btn db-bulk__btn--primary" type="button" (click)="finish()">
              {{ 'bulk_upload.done_btn' | translate }}
            </button>
          } @else {
            <button class="db-bulk__btn db-bulk__btn--secondary" type="button" (click)="cancel()">
              {{ 'bulk_upload.cancel_btn' | translate }}
            </button>
            @if (step() === 'preview') {
              <button
                class="db-bulk__btn db-bulk__btn--primary"
                type="button"
                (click)="confirm()"
                [disabled]="uploading() || (isCsv() && validCount() === 0)"
              >
                @if (uploading()) {
                  <span class="db-bulk__spinner" aria-hidden="true"></span>
                  {{ 'bulk_upload.import_in_progress' | translate }}
                } @else {
                  {{ 'bulk_upload.confirm_import_btn' | translate }}
                }
              </button>
            }
          }
        </footer>
      </div>
    </div>
  `,
  styles: [`
    .db-bulk__overlay {
      position: fixed;
      inset: 0;
      background: color-mix(in srgb, #000 55%, transparent);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 250;
      padding-inline: 1rem;
      padding-block: 1rem;
    }

    .db-bulk__dialog {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: var(--radius-card);
      inline-size: 100%;
      max-inline-size: 920px;
      max-block-size: 90vh;
      display: flex;
      flex-direction: column;
      box-shadow: 0 24px 48px color-mix(in srgb, #000 30%, transparent);
      overflow: hidden;
    }

    .db-bulk__header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 1rem;
      padding-block: 1.25rem;
      padding-inline: 1.5rem;
      border-block-end: 1px solid var(--border);
    }

    .db-bulk__title {
      font-size: 1rem;
      font-weight: 700;
      color: var(--text);
      margin: 0;
    }

    .db-bulk__subtitle {
      font-size: 0.8125rem;
      color: var(--text-muted);
      margin: 0;
      margin-block-start: 0.25rem;
    }

    .db-bulk__close {
      padding: 0.25rem 0.5rem;
      font-family: inherit;
      color: var(--text-muted);
      background: transparent;
      border: none;
      border-radius: var(--radius-control);
      cursor: pointer;
      font-size: 0.875rem;
    }

    .db-bulk__close:hover { background: var(--surface-alt); color: var(--text); }

    .db-bulk__body {
      padding-block: 1.25rem;
      padding-inline: 1.5rem;
      overflow-y: auto;
      flex: 1;
      min-block-size: 0;
    }

    .db-bulk__drop {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 0.375rem;
      padding-block: 3rem;
      padding-inline: 1.5rem;
      border: 2px dashed var(--border);
      border-radius: var(--radius-card);
      background: var(--surface);
      color: var(--text-muted);
      cursor: pointer;
      transition: border-color var(--motion-base) ease, background-color var(--motion-base) ease;
    }

    .db-bulk__drop:hover,
    .db-bulk__drop:focus-visible,
    .db-bulk__drop--over {
      border-color: var(--accent);
      background: color-mix(in srgb, var(--accent) 6%, var(--surface));
      outline: none;
    }

    .db-bulk__drop-text {
      font-size: 0.9375rem;
      font-weight: 600;
      color: var(--text);
    }

    .db-bulk__drop-hint {
      font-size: 0.8125rem;
      color: var(--text-muted);
    }

    .db-bulk__file { display: none; }

    .db-bulk__filename {
      font-size: 0.875rem;
      color: var(--text);
      margin: 0;
      margin-block-end: 0.75rem;
    }

    .db-bulk__summary {
      display: inline-block;
      padding-block: 0.375rem;
      padding-inline: 0.75rem;
      border-radius: var(--radius-pill);
      font-size: 0.8125rem;
      font-weight: 600;
      margin-block-end: 0.75rem;
    }

    .db-bulk__summary[data-state='ok'] {
      background: color-mix(in srgb, var(--success) 12%, transparent);
      color: var(--success);
      outline: 1px solid color-mix(in srgb, var(--success) 25%, transparent);
    }

    .db-bulk__summary[data-state='mixed'] {
      background: color-mix(in srgb, var(--warn, var(--accent)) 12%, transparent);
      color: var(--text);
      outline: 1px solid color-mix(in srgb, var(--accent) 25%, transparent);
    }

    .db-bulk__table-wrap {
      border: 1px solid var(--border);
      border-radius: var(--radius-card);
      overflow: auto;
      max-block-size: 50vh;
    }

    .db-bulk__table {
      inline-size: 100%;
      border-collapse: collapse;
      font-size: 0.8125rem;
    }

    .db-bulk__th {
      text-align: start;
      padding-block: 0.5rem;
      padding-inline: 0.75rem;
      background: var(--surface-alt);
      color: var(--text-muted);
      font-weight: 600;
      border-block-end: 1px solid var(--border);
      position: sticky;
      inset-block-start: 0;
      white-space: nowrap;
    }

    .db-bulk__td {
      padding-block: 0.5rem;
      padding-inline: 0.75rem;
      border-block-end: 1px solid var(--border);
      color: var(--text);
      vertical-align: top;
    }

    .db-bulk__row--invalid .db-bulk__td {
      background: color-mix(in srgb, var(--error) 8%, transparent);
    }

    .db-bulk__td--status { inline-size: 60px; }

    .db-bulk__status {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      inline-size: 24px;
      block-size: 24px;
      border-radius: 50%;
      font-size: 0.6875rem;
      font-weight: 700;
    }

    .db-bulk__status--ok {
      background: color-mix(in srgb, var(--success) 14%, transparent);
      color: var(--success);
    }

    .db-bulk__status--err {
      background: color-mix(in srgb, var(--error) 14%, transparent);
      color: var(--error);
    }

    .db-bulk__hint {
      font-size: 0.875rem;
      color: var(--text-muted);
      line-height: 1.55;
      margin: 0;
    }

    .db-bulk__result {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .db-bulk__result-line {
      font-size: 0.9375rem;
      font-weight: 600;
      margin: 0;
    }

    .db-bulk__result-line--success { color: var(--success); }
    .db-bulk__result-line--error   { color: var(--error); }

    .db-bulk__errors {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      max-block-size: 30vh;
      overflow-y: auto;
    }

    .db-bulk__error-item {
      font-size: 0.8125rem;
      color: var(--text);
      padding-block: 0.375rem;
      padding-inline: 0.5rem;
      background: color-mix(in srgb, var(--error) 8%, transparent);
      border-radius: var(--radius-control);
    }

    .db-bulk__error-banner {
      margin-block-start: 0.75rem;
      padding-block: 0.5rem;
      padding-inline: 0.75rem;
      background: color-mix(in srgb, var(--error) 10%, transparent);
      border: 1px solid color-mix(in srgb, var(--error) 30%, transparent);
      border-radius: var(--radius-control);
      font-size: 0.8125rem;
      color: var(--error);
    }

    .db-bulk__footer {
      display: flex;
      gap: 0.75rem;
      justify-content: flex-end;
      padding-block: 1rem 1.25rem;
      padding-inline: 1.5rem;
      border-block-start: 1px solid var(--border);
    }

    .db-bulk__btn {
      display: inline-flex;
      align-items: center;
      gap: 0.375rem;
      padding-block: 0.5rem;
      padding-inline: 1rem;
      font-size: 0.875rem;
      font-weight: 600;
      font-family: inherit;
      border-radius: var(--radius-control);
      cursor: pointer;
      border: 1px solid transparent;
    }

    .db-bulk__btn--primary {
      color: var(--accent-text);
      background: var(--accent);
      border-color: var(--accent);
    }

    .db-bulk__btn--primary:hover:not(:disabled) { background: var(--accent-hover); }
    .db-bulk__btn--primary:disabled { opacity: 0.6; cursor: not-allowed; }

    .db-bulk__btn--secondary {
      color: var(--text);
      background: var(--surface);
      border-color: var(--border);
    }

    .db-bulk__btn--secondary:hover { background: var(--surface-alt); }

    .db-bulk__spinner {
      display: inline-block;
      inline-size: 14px;
      block-size: 14px;
      border: 2px solid color-mix(in srgb, var(--accent-text) 40%, transparent);
      border-block-start-color: var(--accent-text);
      border-radius: 50%;
      animation: db-bulk-spin 0.7s linear infinite;
    }

    @keyframes db-bulk-spin { to { transform: rotate(360deg); } }

    @media (max-width: 640px) {
      .db-bulk__dialog { max-block-size: 100vh; }
      .db-bulk__th, .db-bulk__td { padding-inline: 0.5rem; }
    }
  `],
})
export class BulkUploadDialogComponent {
  @Input({ required: true }) entityType: BulkUploadEntityType = 'menu';
  @Output() readonly closed = new EventEmitter<BulkUploadResult | null>();

  @ViewChild('fileInput', { static: false }) fileInput?: ElementRef<HTMLInputElement>;

  private readonly uploadSvc = inject(BulkUploadService);

  readonly step = signal<Step>('pick');
  readonly dragOver = signal(false);
  readonly fileName = signal('');
  readonly selectedFile = signal<File | null>(null);
  readonly parsedRows = signal<ParsedRow[]>([]);
  readonly isCsv = signal(false);
  readonly uploading = signal(false);
  readonly uploadError = signal<string | null>(null);
  readonly result = signal<BulkUploadResult | null>(null);

  readonly columns: ColumnSpec[] = [];

  readonly validCount = computed(() => this.parsedRows().filter((r) => r.isValid).length);
  readonly invalidCount = computed(() => this.parsedRows().filter((r) => !r.isValid).length);
  readonly hasErrors = computed(() => this.invalidCount() > 0);
  readonly subtitleKey = computed(() =>
    this.entityType === 'menu' ? 'bulk_upload.dialog_subtitle_menu' : 'bulk_upload.dialog_subtitle_product',
  );

  ngOnInit(): void {
    const cols = this.entityType === 'menu' ? MENU_COLUMNS : PRODUCT_COLUMNS;
    (this as { columns: ColumnSpec[] }).columns = cols;
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.dragOver.set(true);
  }

  onDragLeave(): void {
    this.dragOver.set(false);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragOver.set(false);
    const file = event.dataTransfer?.files?.[0];
    if (file) {
      this.handleFile(file);
    }
  }

  onFileChanged(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      this.handleFile(file);
    }
  }

  private handleFile(file: File): void {
    this.uploadError.set(null);
    this.selectedFile.set(file);
    this.fileName.set(file.name);

    const ext = (file.name.split('.').pop() || '').toLowerCase();
    if (ext === 'csv') {
      this.isCsv.set(true);
      const reader = new FileReader();
      reader.onload = () => {
        const text = (reader.result as string) || '';
        this.parsedRows.set(this.parseCsv(text));
        this.step.set('preview');
      };
      reader.onerror = () => {
        this.uploadError.set('Unable to read file.');
      };
      reader.readAsText(file);
    } else {
      this.isCsv.set(false);
      this.parsedRows.set([]);
      this.step.set('preview');
    }
  }

  private parseCsv(text: string): ParsedRow[] {
    const stripped = text.charCodeAt(0) === 0xfeff ? text.substring(1) : text;
    const logicalLines = this.splitLogicalLines(stripped);
    if (logicalLines.length === 0) {
      return [];
    }

    const headerCells = this.parseCsvLine(logicalLines[0]).map((h) => h.trim().toLowerCase());
    const headerMap = new Map<string, number>();
    headerCells.forEach((h, i) => {
      if (h) headerMap.set(h, i);
    });

    const rows: ParsedRow[] = [];
    for (let i = 1; i < logicalLines.length; i++) {
      const line = logicalLines[i];
      if (!line.trim()) continue;
      const cells = this.parseCsvLine(line);
      if (cells.every((c) => !c.trim())) continue;

      const rowCells: Record<string, string> = {};
      for (const col of this.columns) {
        const idx = this.findHeaderIndex(headerMap, col.key);
        rowCells[col.key] = idx >= 0 ? (cells[idx] ?? '').trim() : '';
      }

      const { isValid, errors } = this.validateRow(rowCells);
      rows.push({ rowNumber: i + 1, cells: rowCells, isValid, errors });
    }
    return rows;
  }

  private findHeaderIndex(headerMap: Map<string, number>, key: string): number {
    // Map known column keys to possible header variants users might use.
    const variants: Record<string, string[]> = {
      name_en: ['name_en', 'name en', 'name (en)', 'nameen'],
      name_ar: ['name_ar', 'name ar', 'name (ar)', 'namear'],
      product_name_en: ['product_name_en', 'product name en', 'product name (en)', 'name_en', 'name en', 'name (en)'],
      product_name_ar: ['product_name_ar', 'product name ar', 'product name (ar)', 'name_ar', 'name ar', 'name (ar)'],
      category: ['category', 'category_name', 'category name'],
      price: ['price'],
      description_en: ['description_en', 'description en', 'description (en)', 'desc_en'],
      description_ar: ['description_ar', 'description ar', 'description (ar)', 'desc_ar'],
      available: ['available', 'is_available'],
      published: ['published', 'is_published'],
      sku: ['sku'],
    };
    const list = variants[key] || [key];
    for (const v of list) {
      if (headerMap.has(v)) return headerMap.get(v)!;
    }
    return -1;
  }

  private validateRow(cells: Record<string, string>): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    for (const col of this.columns) {
      if (col.required && !cells[col.key]) {
        errors.push(`Missing ${col.key}`);
      }
    }
    const priceRaw = cells['price'];
    if (priceRaw) {
      const n = Number(priceRaw);
      if (!isFinite(n) || n <= 0) {
        errors.push('Invalid price');
      }
    }
    return { isValid: errors.length === 0, errors };
  }

  private splitLogicalLines(text: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (ch === '"') {
        inQuotes = !inQuotes;
        current += ch;
        continue;
      }
      if (!inQuotes && (ch === '\r' || ch === '\n')) {
        if (ch === '\r' && text[i + 1] === '\n') i++;
        result.push(current);
        current = '';
        continue;
      }
      current += ch;
    }
    if (current.length > 0) result.push(current);
    return result;
  }

  private parseCsvLine(line: string): string[] {
    const cells: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (inQuotes) {
        if (ch === '"') {
          if (line[i + 1] === '"') {
            current += '"';
            i++;
          } else {
            inQuotes = false;
          }
        } else {
          current += ch;
        }
      } else if (ch === ',') {
        cells.push(current);
        current = '';
      } else if (ch === '"' && current.length === 0) {
        inQuotes = true;
      } else {
        current += ch;
      }
    }
    cells.push(current);
    return cells;
  }

  confirm(): void {
    const file = this.selectedFile();
    if (!file) return;
    this.uploading.set(true);
    this.uploadError.set(null);

    const obs = this.entityType === 'menu'
      ? this.uploadSvc.uploadMenuItems(file)
      : this.uploadSvc.uploadProducts(file);

    obs.subscribe({
      next: (res) => {
        this.uploading.set(false);
        this.result.set(this.normalizeResult(res));
        this.step.set('result');
      },
      error: (err) => {
        this.uploading.set(false);
        // The retail endpoint may return { successCount, errorCount, errors[] } even on 400.
        const body = err?.error;
        if (body && (body.successCount !== undefined || body.errorCount !== undefined || body.Errors !== undefined)) {
          this.result.set(this.normalizeResult(body));
          this.step.set('result');
        } else {
          this.uploadError.set(err?.error?.message || err?.message || 'Upload failed.');
        }
      },
    });
  }

  private normalizeResult(raw: unknown): BulkUploadResult {
    const r = raw as Partial<BulkUploadResult> & {
      // Retail shape returns CreatedProducts / Errors as string[]; we normalize both.
      createdProducts?: number;
      Errors?: unknown;
    };
    const errors = Array.isArray(r.errors)
      ? r.errors
      : Array.isArray(r.Errors)
        ? (r.Errors as unknown[]).map((e, i) => {
            if (typeof e === 'string') {
              return { row: i + 2, message: e };
            }
            const obj = e as { row?: number; message?: string };
            return { row: obj.row ?? i + 2, message: obj.message ?? String(e) };
          })
        : [];
    const successCount = r.successCount ?? r.createdProducts ?? 0;
    const errorCount = r.errorCount ?? errors.length;
    return {
      processedRows: r.processedRows ?? 0,
      successCount,
      errorCount,
      errors,
    };
  }

  cancel(): void {
    this.closed.emit(null);
  }

  finish(): void {
    this.closed.emit(this.result());
  }
}
