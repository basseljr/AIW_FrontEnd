import {
  ChangeDetectionStrategy,
  Component,
  Injectable,
  OnInit,
  inject,
  signal,
  computed,
} from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

import { API_BASE_URL } from '@shared/api';

// ─── Model ───────────────────────────────────────────────────────────────────

interface ServiceItem {
  id: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string | null;
  descriptionAr: string | null;
  durationMinutes: number;
  price: number;
  currency: string;
  categoryId: string | null;
  categoryNameEn: string | null;
  isActive: boolean;
}

// ─── HTTP Service ─────────────────────────────────────────────────────────────

@Injectable({ providedIn: 'root' })
export class ServicesManagementService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  getAll() {
    return this.http.get<ServiceItem[]>(`${this.baseUrl}/tenant-admin/services`, { withCredentials: true });
  }

  create(body: Partial<ServiceItem>) {
    return this.http.post<ServiceItem>(`${this.baseUrl}/tenant-admin/services`, body, { withCredentials: true });
  }

  update(id: string, body: Partial<ServiceItem>) {
    return this.http.put<ServiceItem>(`${this.baseUrl}/tenant-admin/services/${id}`, body, { withCredentials: true });
  }

  remove(id: string) {
    return this.http.delete<void>(`${this.baseUrl}/tenant-admin/services/${id}`, { withCredentials: true });
  }

  toggleActive(id: string, isActive: boolean) {
    return this.http.patch<ServiceItem>(`${this.baseUrl}/tenant-admin/services/${id}/active`, { isActive }, { withCredentials: true });
  }
}

// ─── Constants ───────────────────────────────────────────────────────────────

const SHIMMER_ROWS = [1, 2, 3, 4, 5];

function blankForm(): Partial<ServiceItem> {
  return {
    nameEn: '',
    nameAr: '',
    descriptionEn: null,
    descriptionAr: null,
    durationMinutes: 60,
    price: 0,
    currency: 'KWD',
    categoryId: null,
    isActive: true,
  };
}

// ─── Component ───────────────────────────────────────────────────────────────

@Component({
  selector: 'db-services-management',
  standalone: true,
  imports: [FormsModule, TranslateModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="db-svc">
      <!-- Page header -->
      <header class="db-svc__header">
        <h1 class="db-svc__title">{{ 'services_page.title' | translate }}</h1>
        <button
          class="db-svc__btn-primary"
          type="button"
          (click)="openCreate()"
        >
          {{ 'services_page.add_service' | translate }}
        </button>
      </header>

      <!-- Success banner -->
      @if (successMsg()) {
        <div class="db-svc__success" role="status">{{ successMsg() | translate }}</div>
      }

      <!-- Error banner -->
      @if (errorMsg()) {
        <div class="db-svc__error-banner" role="alert">{{ errorMsg() | translate }}</div>
      }

      <!-- ── Create / Edit form panel ──────────────────────────────────────── -->
      @if (showForm()) {
        <div class="db-svc__form-panel">
          <h2 class="db-svc__form-title">
            {{ (editingId() ? 'services_page.edit_service' : 'services_page.add_service') | translate }}
          </h2>
          <form class="db-svc__form" (ngSubmit)="submitForm()">
            <!-- Name row -->
            <div class="db-svc__field-group">
              <div class="db-svc__field">
                <label class="db-svc__label" for="svc-name-en">
                  {{ 'services_page.field_name_en' | translate }}
                  <span class="db-svc__req" aria-hidden="true">*</span>
                </label>
                <input
                  id="svc-name-en"
                  class="db-svc__input"
                  type="text"
                  [(ngModel)]="form.nameEn"
                  name="nameEn"
                  [placeholder]="'services_page.field_name_en' | translate"
                  required
                />
              </div>
              <div class="db-svc__field">
                <label class="db-svc__label" for="svc-name-ar">
                  {{ 'services_page.field_name_ar' | translate }}
                  <span class="db-svc__req" aria-hidden="true">*</span>
                </label>
                <input
                  id="svc-name-ar"
                  class="db-svc__input"
                  type="text"
                  dir="rtl"
                  [(ngModel)]="form.nameAr"
                  name="nameAr"
                  [placeholder]="'services_page.field_name_ar' | translate"
                  required
                />
              </div>
            </div>

            <!-- Description row -->
            <div class="db-svc__field-group">
              <div class="db-svc__field">
                <label class="db-svc__label" for="svc-desc-en">
                  {{ 'services_page.field_description_en' | translate }}
                </label>
                <input
                  id="svc-desc-en"
                  class="db-svc__input"
                  type="text"
                  [(ngModel)]="form.descriptionEn"
                  name="descriptionEn"
                  [placeholder]="'services_page.field_description_en' | translate"
                />
              </div>
              <div class="db-svc__field">
                <label class="db-svc__label" for="svc-desc-ar">
                  {{ 'services_page.field_description_ar' | translate }}
                </label>
                <input
                  id="svc-desc-ar"
                  class="db-svc__input"
                  type="text"
                  dir="rtl"
                  [(ngModel)]="form.descriptionAr"
                  name="descriptionAr"
                  [placeholder]="'services_page.field_description_ar' | translate"
                />
              </div>
            </div>

            <!-- Duration + Price row -->
            <div class="db-svc__field-group">
              <div class="db-svc__field">
                <label class="db-svc__label" for="svc-duration">
                  {{ 'services_page.field_duration' | translate }}
                  <span class="db-svc__req" aria-hidden="true">*</span>
                </label>
                <input
                  id="svc-duration"
                  class="db-svc__input"
                  type="number"
                  min="1"
                  [(ngModel)]="form.durationMinutes"
                  name="durationMinutes"
                  required
                />
              </div>
              <div class="db-svc__field">
                <label class="db-svc__label" for="svc-price">
                  {{ 'services_page.field_price_kwd' | translate }}
                  <span class="db-svc__req" aria-hidden="true">*</span>
                </label>
                <input
                  id="svc-price"
                  class="db-svc__input"
                  type="number"
                  min="0"
                  step="0.001"
                  [(ngModel)]="form.price"
                  name="price"
                  required
                />
              </div>
            </div>

            <!-- Active toggle -->
            <div class="db-svc__field db-svc__field--inline">
              <label class="db-svc__toggle-label" for="svc-active">
                <input
                  id="svc-active"
                  class="db-svc__checkbox"
                  type="checkbox"
                  [(ngModel)]="form.isActive"
                  name="isActive"
                />
                {{ 'services_page.field_active' | translate }}
              </label>
            </div>

            <!-- Form actions -->
            <div class="db-svc__form-actions">
              <button
                class="db-svc__btn-ghost"
                type="button"
                (click)="cancelForm()"
              >{{ 'common.cancel' | translate }}</button>
              <button
                class="db-svc__btn-primary"
                type="submit"
                [disabled]="saving()"
              >
                {{ saving() ? ('common.saving' | translate) : ('common.save' | translate) }}
              </button>
            </div>
          </form>
        </div>
      }

      <!-- ── Services list ──────────────────────────────────────────────────── -->
      <div class="db-svc__table-wrap">
        <table class="db-svc__table" role="table">
          <thead class="db-svc__thead">
            <tr>
              <th class="db-svc__th" scope="col">{{ 'services_page.col_name' | translate }}</th>
              <th class="db-svc__th" scope="col">{{ 'services_page.col_duration' | translate }}</th>
              <th class="db-svc__th db-svc__th--num" scope="col">{{ 'services_page.col_price' | translate }}</th>
              <th class="db-svc__th" scope="col">{{ 'services_page.col_status' | translate }}</th>
              <th class="db-svc__th db-svc__th--actions" scope="col">
                <span class="db-svc__sr">{{ 'services_page.col_actions' | translate }}</span>
              </th>
            </tr>
          </thead>
          <tbody class="db-svc__tbody">
            @if (loading()) {
              @for (_ of shimmerRows; track $index) {
                <tr class="db-svc__row" aria-hidden="true">
                  <td class="db-svc__td"><span class="db-svc__sk db-svc__sk--name"></span></td>
                  <td class="db-svc__td"><span class="db-svc__sk db-svc__sk--short"></span></td>
                  <td class="db-svc__td"><span class="db-svc__sk db-svc__sk--short"></span></td>
                  <td class="db-svc__td"><span class="db-svc__sk db-svc__sk--badge"></span></td>
                  <td class="db-svc__td db-svc__td--actions"></td>
                </tr>
              }
            }
            @if (!loading()) {
              @for (svc of services(); track svc.id) {
                <tr class="db-svc__row">
                  <td class="db-svc__td">
                    <div class="db-svc__name-cell">
                      <span class="db-svc__name-en">{{ svc.nameEn }}</span>
                      @if (svc.nameAr) {
                        <span class="db-svc__name-ar" dir="rtl">{{ svc.nameAr }}</span>
                      }
                    </div>
                  </td>
                  <td class="db-svc__td db-svc__td--muted">
                    {{ svc.durationMinutes }}&nbsp;{{ 'services_page.minutes_abbr' | translate }}
                  </td>
                  <td class="db-svc__td db-svc__td--num">
                    {{ svc.price.toFixed(3) }}&nbsp;{{ svc.currency }}
                  </td>
                  <td class="db-svc__td">
                    <label class="db-svc__toggle-row">
                      <input
                        class="db-svc__checkbox"
                        type="checkbox"
                        [checked]="svc.isActive"
                        (change)="toggleActive(svc)"
                      />
                      <span
                        class="db-svc__status-badge"
                        [attr.data-active]="svc.isActive ? 'true' : 'false'"
                      >
                        {{ (svc.isActive ? 'services_page.status_active' : 'services_page.status_inactive') | translate }}
                      </span>
                    </label>
                  </td>
                  <td class="db-svc__td db-svc__td--actions">
                    <div class="db-svc__actions">
                      <button
                        class="db-svc__action-btn"
                        type="button"
                        [title]="'common.edit' | translate"
                        (click)="openEdit(svc)"
                      >
                        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" class="db-svc__icon">
                          <path d="M11.5 2.5a1.415 1.415 0 0 1 2 2L5 13H3v-2L11.5 2.5z" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round"/>
                        </svg>
                        <span class="db-svc__sr">{{ 'common.edit' | translate }}</span>
                      </button>
                      <button
                        class="db-svc__action-btn db-svc__action-btn--danger"
                        type="button"
                        [title]="'common.delete' | translate"
                        (click)="removeService(svc.id)"
                      >
                        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" class="db-svc__icon">
                          <path d="M2 4h12M6 4V2h4v2M7 7v5M9 7v5M3 4l1 9h8l1-9" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                        <span class="db-svc__sr">{{ 'common.delete' | translate }}</span>
                      </button>
                    </div>
                  </td>
                </tr>
              }
            }
          </tbody>
        </table>

        @if (!loading() && !loadError() && services().length === 0) {
          <div class="db-svc__empty" role="status">
            <p>{{ 'services_page.no_services' | translate }}</p>
          </div>
        }

        @if (loadError() && !loading()) {
          <div class="db-svc__error" role="alert">
            <span>{{ 'services_page.load_error' | translate }}</span>
            <button class="db-svc__retry" type="button" (click)="loadServices()">
              {{ 'common.retry' | translate }}
            </button>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .db-svc {
      padding-block: var(--space-xl, 2rem);
      padding-inline: var(--space-xl, 2rem);
      container-type: inline-size;
    }

    /* ── Header ── */

    .db-svc__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 0.75rem;
      margin-block-end: 1.5rem;
    }

    .db-svc__title {
      font-size: 1.375rem;
      font-weight: 700;
      color: var(--text);
      margin: 0;
    }

    /* ── Buttons ── */

    .db-svc__btn-primary {
      display: inline-flex;
      align-items: center;
      gap: 0.375rem;
      padding-block: 0.5rem;
      padding-inline: 1rem;
      font-size: 0.875rem;
      font-weight: 600;
      font-family: inherit;
      color: var(--on-accent);
      background: var(--accent);
      border: none;
      border-radius: var(--radius-control);
      cursor: pointer;
      transition: opacity var(--motion-fast) ease;
    }

    .db-svc__btn-primary:hover:not(:disabled) { opacity: 0.88; }
    .db-svc__btn-primary:disabled { opacity: 0.55; cursor: not-allowed; }

    .db-svc__btn-ghost {
      padding-block: 0.5rem;
      padding-inline: 1rem;
      font-size: 0.875rem;
      font-weight: 600;
      font-family: inherit;
      color: var(--text-muted);
      background: transparent;
      border: 1px solid var(--border);
      border-radius: var(--radius-control);
      cursor: pointer;
      transition: background-color var(--motion-fast) ease;
    }

    .db-svc__btn-ghost:hover { background: var(--surface-alt); }

    /* ── Banners ── */

    .db-svc__success {
      padding-block: 0.75rem;
      padding-inline: 1rem;
      background: color-mix(in srgb, var(--success) 12%, transparent);
      color: var(--success);
      border: 1px solid color-mix(in srgb, var(--success) 25%, transparent);
      border-radius: var(--radius-control);
      font-size: 0.875rem;
      font-weight: 500;
      margin-block-end: 1.25rem;
    }

    .db-svc__error-banner {
      padding-block: 0.75rem;
      padding-inline: 1rem;
      background: color-mix(in srgb, var(--danger) 10%, transparent);
      color: var(--danger);
      border: 1px solid color-mix(in srgb, var(--danger) 25%, transparent);
      border-radius: var(--radius-control);
      font-size: 0.875rem;
      font-weight: 500;
      margin-block-end: 1.25rem;
    }

    /* ── Form panel ── */

    .db-svc__form-panel {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-card);
      padding: 1.5rem;
      margin-block-end: 1.5rem;
    }

    .db-svc__form-title {
      font-size: 1.0625rem;
      font-weight: 700;
      color: var(--text);
      margin: 0 0 1.25rem;
    }

    .db-svc__form { display: flex; flex-direction: column; gap: 1rem; }

    .db-svc__field-group {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }

    @container (max-width: 560px) {
      .db-svc__field-group { grid-template-columns: 1fr; }
    }

    .db-svc__field { display: flex; flex-direction: column; gap: 0.375rem; }

    .db-svc__field--inline { flex-direction: row; align-items: center; }

    .db-svc__label {
      font-size: 0.8125rem;
      font-weight: 600;
      color: var(--text-muted);
    }

    .db-svc__req { color: var(--danger); margin-inline-start: 0.125rem; }

    .db-svc__input {
      font-family: inherit;
      font-size: 0.875rem;
      color: var(--text);
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: var(--radius-control);
      padding-block: 0.5625rem;
      padding-inline: 0.75rem;
      outline: none;
      block-size: 38px;
      box-sizing: border-box;
      transition: border-color var(--motion-base) ease;
    }

    .db-svc__input:focus {
      border-color: var(--accent);
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 15%, transparent);
    }

    .db-svc__toggle-label {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--text);
      cursor: pointer;
    }

    .db-svc__checkbox {
      inline-size: 16px;
      block-size: 16px;
      accent-color: var(--accent);
      cursor: pointer;
    }

    .db-svc__form-actions {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 0.75rem;
      padding-block-start: 0.5rem;
    }

    /* ── Table ── */

    .db-svc__table-wrap {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-card);
      overflow-x: auto;
    }

    .db-svc__table {
      inline-size: 100%;
      min-inline-size: 600px;
      border-collapse: collapse;
      font-size: 0.875rem;
    }

    .db-svc__thead {
      background: var(--surface-alt);
      border-block-end: 1px solid var(--border);
    }

    .db-svc__th {
      padding-block: 0.6875rem;
      padding-inline: 0.875rem 0.5rem;
      text-align: start;
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--text-subtle);
      text-transform: uppercase;
      letter-spacing: 0.05em;
      white-space: nowrap;
    }

    .db-svc__th--num { text-align: end; }
    .db-svc__th--actions { inline-size: 100px; }

    .db-svc__row {
      border-block-end: 1px solid var(--border);
      transition: background-color var(--motion-fast) ease;
    }

    .db-svc__row:last-child { border-block-end: none; }
    .db-svc__row:hover { background: var(--surface-alt); }

    .db-svc__td {
      padding-block: 0.75rem;
      padding-inline: 0.875rem 0.5rem;
      vertical-align: middle;
      color: var(--text);
      white-space: nowrap;
    }

    .db-svc__td--muted { color: var(--text-muted); font-size: 0.8125rem; }
    .db-svc__td--num { text-align: end; font-variant-numeric: tabular-nums; }
    .db-svc__td--actions { padding-inline-end: 0.875rem; }

    /* ── Name cell ── */

    .db-svc__name-cell {
      display: flex;
      flex-direction: column;
      gap: 0.125rem;
    }

    .db-svc__name-en {
      font-weight: 500;
      color: var(--text);
    }

    .db-svc__name-ar {
      font-size: 0.8125rem;
      color: var(--text-muted);
    }

    /* ── Toggle row ── */

    .db-svc__toggle-row {
      display: inline-flex;
      align-items: center;
      gap: 0.375rem;
      cursor: pointer;
    }

    /* ── Status badge ── */

    .db-svc__status-badge {
      display: inline-flex;
      align-items: center;
      padding-block: 0.2rem;
      padding-inline: 0.5rem;
      border-radius: var(--radius-pill);
      font-size: 0.75rem;
      font-weight: 600;
    }

    .db-svc__status-badge[data-active='true'] {
      background: color-mix(in srgb, var(--success) 12%, transparent);
      color: var(--success);
      outline: 1px solid color-mix(in srgb, var(--success) 25%, transparent);
    }

    .db-svc__status-badge[data-active='false'] {
      background: color-mix(in srgb, var(--danger) 10%, transparent);
      color: var(--danger);
      outline: 1px solid color-mix(in srgb, var(--danger) 25%, transparent);
    }

    /* ── Actions ── */

    .db-svc__actions {
      display: flex;
      align-items: center;
      gap: 0.375rem;
      justify-content: flex-end;
    }

    .db-svc__action-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      inline-size: 2rem;
      block-size: 2rem;
      border: 1px solid var(--border);
      background: var(--surface);
      border-radius: var(--radius-control);
      cursor: pointer;
      color: var(--text-muted);
      transition: background-color var(--motion-fast) ease, color var(--motion-fast) ease;
    }

    .db-svc__action-btn:hover {
      background: var(--surface-alt);
      color: var(--text);
      border-color: var(--border-strong);
    }

    .db-svc__action-btn--danger:hover {
      background: color-mix(in srgb, var(--danger) 10%, transparent);
      color: var(--danger);
      border-color: color-mix(in srgb, var(--danger) 30%, transparent);
    }

    .db-svc__icon {
      inline-size: 14px;
      block-size: 14px;
      flex-shrink: 0;
    }

    /* ── Shimmer skeleton ── */

    .db-svc__sk {
      display: inline-block;
      block-size: 14px;
      border-radius: 4px;
      background: linear-gradient(90deg, var(--border) 25%, var(--surface-alt) 50%, var(--border) 75%);
      background-size: 200% 100%;
      animation: db-svc-shimmer 1.4s infinite;
    }

    .db-svc__sk--name  { inline-size: 160px; }
    .db-svc__sk--short { inline-size: 80px; }
    .db-svc__sk--badge { inline-size: 70px; block-size: 20px; border-radius: 999px; }

    @keyframes db-svc-shimmer {
      0%   { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }

    /* ── Empty / error ── */

    .db-svc__empty {
      padding-block: 3rem;
      text-align: center;
      color: var(--text-muted);
      font-size: 0.9375rem;
    }

    .db-svc__error {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.625rem;
      padding-block: 2.5rem;
      color: var(--danger);
      font-size: 0.875rem;
    }

    .db-svc__retry {
      padding-block: 0.3125rem;
      padding-inline: 0.75rem;
      font-size: 0.8125rem;
      font-weight: 600;
      font-family: inherit;
      background: var(--accent);
      color: var(--on-accent);
      border: none;
      border-radius: var(--radius-control);
      cursor: pointer;
    }

    .db-svc__sr {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      overflow: hidden;
      clip: rect(0,0,0,0);
      white-space: nowrap;
    }
  `],
})
export class ServicesManagementComponent implements OnInit {
  private readonly svc = inject(ServicesManagementService);

  // ── State ──────────────────────────────────────────────────────────────────

  readonly services = signal<ServiceItem[]>([]);
  readonly loading = signal(false);
  readonly loadError = signal(false);
  readonly saving = signal(false);
  readonly showForm = signal(false);
  readonly editingId = signal<string | null>(null);
  readonly successMsg = signal('');
  readonly errorMsg = signal('');

  readonly shimmerRows = SHIMMER_ROWS;

  form: Partial<ServiceItem> = blankForm();

  readonly hasServices = computed(() => this.services().length > 0);

  // ── Lifecycle ──────────────────────────────────────────────────────────────

  ngOnInit(): void {
    this.loadServices();
  }

  // ── Data loading ───────────────────────────────────────────────────────────

  loadServices(): void {
    this.loading.set(true);
    this.loadError.set(false);

    this.svc.getAll().subscribe({
      next: (list) => {
        this.services.set(list);
        this.loading.set(false);
      },
      error: () => {
        this.loadError.set(true);
        this.loading.set(false);
      },
    });
  }

  // ── Form helpers ───────────────────────────────────────────────────────────

  openCreate(): void {
    this.form = blankForm();
    this.editingId.set(null);
    this.showForm.set(true);
    this.errorMsg.set('');
  }

  openEdit(service: ServiceItem): void {
    this.form = { ...service };
    this.editingId.set(service.id);
    this.showForm.set(true);
    this.errorMsg.set('');
  }

  cancelForm(): void {
    this.showForm.set(false);
    this.editingId.set(null);
    this.form = blankForm();
  }

  submitForm(): void {
    if (!this.form.nameEn?.trim() || !this.form.nameAr?.trim()) {
      return;
    }

    this.saving.set(true);
    this.errorMsg.set('');

    const id = this.editingId();
    const request$ = id
      ? this.svc.update(id, this.form)
      : this.svc.create(this.form);

    request$.subscribe({
      next: (saved) => {
        if (id) {
          this.services.update((list) =>
            list.map((s) => (s.id === id ? saved : s)),
          );
        } else {
          this.services.update((list) => [saved, ...list]);
        }
        this.saving.set(false);
        this.showForm.set(false);
        this.editingId.set(null);
        this.form = blankForm();
        this.showSuccess(id ? 'services_page.updated' : 'services_page.created');
      },
      error: (err: { error?: { message?: string } }) => {
        this.saving.set(false);
        this.errorMsg.set(err?.error?.message ?? 'services_page.save_error');
      },
    });
  }

  // ── Row actions ────────────────────────────────────────────────────────────

  removeService(id: string): void {
    const confirmed = window.confirm(
      'services_page.confirm_delete',
    );
    if (!confirmed) return;

    this.svc.remove(id).subscribe({
      next: () => {
        this.services.update((list) => list.filter((s) => s.id !== id));
        this.showSuccess('services_page.deleted');
      },
      error: (err: { error?: { message?: string } }) => {
        this.errorMsg.set(err?.error?.message ?? 'services_page.delete_error');
      },
    });
  }

  toggleActive(service: ServiceItem): void {
    const next = !service.isActive;
    // Optimistic update
    this.services.update((list) =>
      list.map((s) => (s.id === service.id ? { ...s, isActive: next } : s)),
    );

    this.svc.toggleActive(service.id, next).subscribe({
      next: (updated) => {
        this.services.update((list) =>
          list.map((s) => (s.id === service.id ? updated : s)),
        );
      },
      error: (err: { error?: { message?: string } }) => {
        // Revert on failure
        this.services.update((list) =>
          list.map((s) => (s.id === service.id ? { ...s, isActive: service.isActive } : s)),
        );
        this.errorMsg.set(err?.error?.message ?? 'services_page.toggle_error');
      },
    });
  }

  // ── Helpers ────────────────────────────────────────────────────────────────

  private showSuccess(key: string): void {
    this.successMsg.set(key);
    setTimeout(() => this.successMsg.set(''), 3000);
  }
}
