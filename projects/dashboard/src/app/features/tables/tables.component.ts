import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { BranchesService } from '../../core/services/branches.service';
import { TablesService } from '../../core/services/tables.service';
import { BranchListItem } from '../../core/models/branch.model';
import {
  CreateTablePayload,
  RestaurantTable,
  UpdateTablePayload,
} from '../../core/models/table.model';

interface TableForm {
  label: string;
  capacity: number;
  description: string;
  isActive: boolean;
}

function emptyForm(): TableForm {
  return {
    label: '',
    capacity: 4,
    description: '',
    isActive: true,
  };
}

const SHIMMER_ROWS = [1, 2, 3, 4, 5];
const SUCCESS_TOAST_MS = 3000;

@Component({
  selector: 'db-tables',
  standalone: true,
  imports: [FormsModule, TranslateModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="db-tb">

      <!-- Page header -->
      <header class="db-tb__header">
        <div>
          <h1 class="db-tb__title">{{ 'tables_page.title' | translate }}</h1>
          <p class="db-tb__subtitle">{{ 'tables_page.subtitle' | translate }}</p>
        </div>
        <button
          class="db-tb__btn-primary"
          type="button"
          [disabled]="!selectedBranchId()"
          (click)="openAddDialog()"
        >
          + {{ 'tables_page.add_table_btn' | translate }}
        </button>
      </header>

      <!-- Success toast -->
      @if (successMsg()) {
        <div class="db-tb__toast" role="status">{{ successMsg() | translate }}</div>
      }

      <!-- Branch selector -->
      <div class="db-tb__filters" role="search">
        <label class="db-tb__field db-tb__field--inline" for="tb-branch">
          <span class="db-tb__label">{{ 'tables_page.branch_label' | translate }}</span>
          <select
            id="tb-branch"
            class="db-tb__input db-tb__select"
            [ngModel]="selectedBranchId()"
            (ngModelChange)="onBranchChange($event)"
          >
            <option value="">{{ 'tables_page.branch_label' | translate }}…</option>
            @for (branch of branches(); track branch.id) {
              <option [value]="branch.id">{{ branch.nameEn }}</option>
            }
          </select>
        </label>
      </div>

      <!-- Add / Edit dialog -->
      @if (showForm()) {
        <div class="db-tb__overlay" (click)="closeForm()">
          <div
            class="db-tb__panel"
            role="dialog"
            aria-modal="true"
            (click)="$event.stopPropagation()"
            [attr.aria-label]="(editing() ? 'tables_page.edit_table' : 'tables_page.add_table_btn') | translate"
          >
            <div class="db-tb__panel-header">
              <h2 class="db-tb__panel-title">
                {{ (editing() ? 'tables_page.edit_table' : 'tables_page.add_table_btn') | translate }}
              </h2>
              <button
                class="db-tb__icon-btn"
                type="button"
                [attr.aria-label]="'tables_page.cancel_btn' | translate"
                (click)="closeForm()"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                     stroke-width="2" stroke-linecap="round" aria-hidden="true">
                  <path d="M18 6L6 18M6 6l12 12"/>
                </svg>
              </button>
            </div>

            @if (formError()) {
              <div class="db-tb__form-error" role="alert">{{ formError()! | translate }}</div>
            }

            <form class="db-tb__form" (ngSubmit)="submitForm()">
              <!-- Table number / label -->
              <div class="db-tb__field">
                <label class="db-tb__label" for="tb-label">
                  {{ 'tables_page.table_number' | translate }}
                  <span class="db-tb__required" aria-hidden="true">*</span>
                </label>
                <input
                  id="tb-label"
                  class="db-tb__input"
                  [class.db-tb__input--error]="formTouched() && !form().label.trim()"
                  type="text"
                  [(ngModel)]="form().label"
                  name="label"
                  required
                />
              </div>

              <!-- Capacity -->
              <div class="db-tb__field">
                <label class="db-tb__label" for="tb-capacity">
                  {{ 'tables_page.capacity' | translate }}
                  <span class="db-tb__required" aria-hidden="true">*</span>
                </label>
                <input
                  id="tb-capacity"
                  class="db-tb__input"
                  [class.db-tb__input--error]="formTouched() && !isCapacityValid()"
                  type="number"
                  min="1"
                  max="50"
                  [(ngModel)]="form().capacity"
                  name="capacity"
                  required
                />
              </div>

              <!-- Description -->
              <div class="db-tb__field">
                <label class="db-tb__label" for="tb-description">
                  {{ 'tables_page.description' | translate }}
                </label>
                <textarea
                  id="tb-description"
                  class="db-tb__input db-tb__textarea"
                  [(ngModel)]="form().description"
                  name="description"
                  rows="3"
                ></textarea>
              </div>

              <!-- Active toggle -->
              <div class="db-tb__field db-tb__field--toggle">
                <label class="db-tb__toggle-label" for="tb-active">
                  <input
                    id="tb-active"
                    type="checkbox"
                    class="db-tb__toggle-input"
                    [(ngModel)]="form().isActive"
                    name="isActive"
                  />
                  <span class="db-tb__toggle-text">{{ 'tables_page.active' | translate }}</span>
                </label>
              </div>

              <div class="db-tb__form-actions">
                <button class="db-tb__btn-ghost" type="button" (click)="closeForm()">
                  {{ 'tables_page.cancel_btn' | translate }}
                </button>
                <button
                  class="db-tb__btn-primary"
                  type="submit"
                  [disabled]="saving() || !isFormValid()"
                >
                  @if (saving()) {
                    <span class="db-tb__spinner" aria-hidden="true"></span>
                  }
                  {{ 'tables_page.save_btn' | translate }}
                </button>
              </div>
            </form>
          </div>
        </div>
      }

      <!-- Delete confirmation -->
      @if (deleteTarget()) {
        <div class="db-tb__overlay" (click)="cancelDelete()">
          <div
            class="db-tb__panel db-tb__panel--small"
            role="alertdialog"
            aria-modal="true"
            (click)="$event.stopPropagation()"
            [attr.aria-label]="'tables_page.delete_table' | translate"
          >
            <div class="db-tb__panel-header">
              <h2 class="db-tb__panel-title">{{ 'tables_page.delete_table' | translate }}</h2>
            </div>
            <div class="db-tb__panel-body">
              <p class="db-tb__confirm-text">
                {{ deleteConfirmText() }}
              </p>
              @if (deleteError()) {
                <p class="db-tb__form-error" role="alert">{{ deleteError()! | translate }}</p>
              }
            </div>
            <div class="db-tb__form-actions">
              <button class="db-tb__btn-ghost" type="button" (click)="cancelDelete()">
                {{ 'tables_page.cancel_btn' | translate }}
              </button>
              <button
                class="db-tb__btn-danger"
                type="button"
                [disabled]="deleting()"
                (click)="confirmDelete()"
              >
                @if (deleting()) {
                  <span class="db-tb__spinner" aria-hidden="true"></span>
                }
                {{ 'tables_page.delete_table' | translate }}
              </button>
            </div>
          </div>
        </div>
      }

      <!-- Tables table -->
      <div class="db-tb__table-wrap">
        <table class="db-tb__table" role="table">
          <thead class="db-tb__thead">
            <tr>
              <th class="db-tb__th" scope="col">{{ 'tables_page.table_number' | translate }}</th>
              <th class="db-tb__th db-tb__th--num" scope="col">{{ 'tables_page.capacity' | translate }}</th>
              <th class="db-tb__th" scope="col">{{ 'tables_page.status' | translate }}</th>
              <th class="db-tb__th" scope="col">{{ 'tables_page.qr_code' | translate }}</th>
              <th class="db-tb__th db-tb__th--actions" scope="col">{{ 'tables_page.actions' | translate }}</th>
            </tr>
          </thead>
          <tbody class="db-tb__tbody">

            <!-- Loading skeleton -->
            @if (loading()) {
              @for (_ of shimmerRows; track $index) {
                <tr class="db-tb__row db-tb__row--skeleton" aria-hidden="true">
                  <td class="db-tb__td"><span class="db-tb__sk db-tb__sk--label"></span></td>
                  <td class="db-tb__td db-tb__td--num"><span class="db-tb__sk db-tb__sk--narrow"></span></td>
                  <td class="db-tb__td"><span class="db-tb__sk db-tb__sk--badge"></span></td>
                  <td class="db-tb__td"><span class="db-tb__sk db-tb__sk--qr"></span></td>
                  <td class="db-tb__td db-tb__td--actions"></td>
                </tr>
              }
            }

            <!-- Data rows -->
            @if (!loading() && !error()) {
              @for (table of tables(); track table.id) {
                <tr class="db-tb__row">
                  <td class="db-tb__td">
                    <span class="db-tb__label-cell">{{ table.label }}</span>
                  </td>

                  <td class="db-tb__td db-tb__td--num">
                    <span class="db-tb__capacity">{{ table.capacity }}</span>
                  </td>

                  <td class="db-tb__td">
                    <span class="db-tb__badge" [attr.data-status]="badgeStatus(table.status)">
                      {{ statusLabelKey(table.status) | translate }}
                    </span>
                  </td>

                  <td class="db-tb__td">
                    <div class="db-tb__qr-cell">
                      @if (table.qrCodeUrl) {
                        <span class="db-tb__qr-icon" aria-hidden="true">
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
                               stroke="currentColor" stroke-width="2" stroke-linecap="round"
                               stroke-linejoin="round">
                            <rect x="3"  y="3"  width="7" height="7" rx="1"/>
                            <rect x="14" y="3"  width="7" height="7" rx="1"/>
                            <rect x="3"  y="14" width="7" height="7" rx="1"/>
                            <path d="M14 14h3v3M21 14v3M14 17h3M14 21h7M17 21v-1"/>
                          </svg>
                        </span>
                        <div class="db-tb__qr-actions">
                          <button
                            class="db-tb__link-btn"
                            type="button"
                            (click)="copyQrUrl(table)"
                          >{{ 'tables_page.qr_copy_url' | translate }}</button>
                          <a
                            class="db-tb__link-btn"
                            [href]="table.qrCodeUrl"
                            target="_blank"
                            rel="noopener"
                          >{{ 'tables_page.qr_download' | translate }}</a>
                        </div>
                      } @else {
                        <span class="db-tb__qr-empty">—</span>
                      }
                    </div>
                  </td>

                  <td class="db-tb__td db-tb__td--actions">
                    <div class="db-tb__action-group">
                      <button
                        class="db-tb__action-btn"
                        type="button"
                        (click)="openEditDialog(table)"
                      >{{ 'tables_page.edit_table' | translate }}</button>
                      <button
                        class="db-tb__action-btn db-tb__action-btn--regen"
                        type="button"
                        [disabled]="regenId() === table.id"
                        (click)="regenerateQr(table)"
                      >{{ 'tables_page.qr_regenerate' | translate }}</button>
                      <button
                        class="db-tb__action-btn db-tb__action-btn--danger"
                        type="button"
                        (click)="askDelete(table)"
                      >{{ 'tables_page.delete_table' | translate }}</button>
                    </div>
                  </td>
                </tr>
              }
            }
          </tbody>
        </table>

        <!-- Empty / placeholder states -->
        @if (!loading() && !error() && !selectedBranchId()) {
          <div class="db-tb__empty" role="status">
            <p class="db-tb__empty-title">{{ 'tables_page.empty_branch' | translate }}</p>
          </div>
        }

        @if (!loading() && !error() && selectedBranchId() && tables().length === 0) {
          <div class="db-tb__empty" role="status">
            <p class="db-tb__empty-title">{{ 'tables_page.empty_state' | translate }}</p>
          </div>
        }

        @if (error()) {
          <div class="db-tb__error" role="alert">
            <span>{{ 'common.load_error' | translate }}</span>
            <button class="db-tb__btn-ghost" type="button" (click)="loadTables()">
              {{ 'common.retry' | translate }}
            </button>
          </div>
        }
      </div>

    </div>
  `,
  styles: [
    `
      .db-tb {
        padding-block: var(--space-xl, 2rem);
        padding-inline: var(--space-xl, 2rem);
        container-type: inline-size;
        container-name: tables-page;
      }

      /* Header */
      .db-tb__header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 1rem;
        margin-block-end: 1.5rem;
        flex-wrap: wrap;
      }

      .db-tb__title {
        font-size: 1.375rem;
        font-weight: 700;
        color: var(--text);
        letter-spacing: -0.025em;
        line-height: 1.3;
        margin: 0;
      }

      .db-tb__subtitle {
        font-size: 0.875rem;
        color: var(--text-muted);
        margin-block-start: 0.25rem;
        margin-block-end: 0;
      }

      /* Filters / branch picker */
      .db-tb__filters {
        display: flex;
        gap: 0.75rem;
        align-items: center;
        margin-block-end: 1.25rem;
        flex-wrap: wrap;
      }

      .db-tb__field {
        display: flex;
        flex-direction: column;
        gap: 0.375rem;
      }

      .db-tb__field--inline {
        flex-direction: row;
        align-items: center;
        gap: 0.625rem;
      }

      .db-tb__field--toggle {
        flex-direction: row;
        align-items: center;
      }

      .db-tb__label {
        font-size: 0.8125rem;
        font-weight: 600;
        color: var(--text);
      }

      .db-tb__required {
        color: var(--danger);
        margin-inline-start: 0.125rem;
      }

      .db-tb__input {
        font-family: inherit;
        font-size: 0.875rem;
        color: var(--text);
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: var(--radius-control);
        padding-block: 0.5rem;
        padding-inline: 0.75rem;
        outline: none;
        block-size: 38px;
        box-sizing: border-box;
        inline-size: 100%;
        transition:
          border-color var(--motion-base) ease,
          box-shadow var(--motion-base) ease;
      }

      .db-tb__input:focus {
        border-color: var(--accent);
        box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 15%, transparent);
      }

      .db-tb__input--error {
        border-color: var(--danger);
        box-shadow: 0 0 0 3px color-mix(in srgb, var(--danger) 12%, transparent);
      }

      .db-tb__select {
        min-inline-size: 220px;
        appearance: none;
        cursor: pointer;
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%2364748b' stroke-width='1.5' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
        background-repeat: no-repeat;
        background-position: calc(100% - 0.625rem) 50%;
        padding-inline-end: 2rem;
      }

      [dir='rtl'] .db-tb__select {
        background-position: 0.625rem 50%;
        padding-inline-end: 0.75rem;
        padding-inline-start: 2rem;
      }

      .db-tb__textarea {
        block-size: auto;
        resize: vertical;
        padding-block: 0.5rem;
        line-height: 1.5;
      }

      .db-tb__toggle-label {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 0.875rem;
        color: var(--text);
        cursor: pointer;
      }

      .db-tb__toggle-input {
        inline-size: 1rem;
        block-size: 1rem;
        accent-color: var(--accent);
      }

      /* Buttons */
      .db-tb__btn-primary {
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
        white-space: nowrap;
        transition: background-color var(--motion-base) ease, opacity var(--motion-fast) ease;
      }

      .db-tb__btn-primary:hover:not(:disabled) {
        background: var(--accent-hover);
      }

      .db-tb__btn-primary:disabled {
        opacity: 0.55;
        cursor: not-allowed;
      }

      .db-tb__btn-ghost {
        display: inline-flex;
        align-items: center;
        padding-block: 0.5rem;
        padding-inline: 1rem;
        font-size: 0.875rem;
        font-weight: 500;
        font-family: inherit;
        color: var(--text-muted);
        background: transparent;
        border: 1px solid var(--border);
        border-radius: var(--radius-control);
        cursor: pointer;
        transition: background-color var(--motion-fast) ease, color var(--motion-fast) ease;
      }

      .db-tb__btn-ghost:hover {
        background: var(--surface-alt);
        color: var(--text);
      }

      .db-tb__btn-danger {
        display: inline-flex;
        align-items: center;
        gap: 0.375rem;
        padding-block: 0.5rem;
        padding-inline: 1rem;
        font-size: 0.875rem;
        font-weight: 600;
        font-family: inherit;
        color: #fff;
        background: var(--danger);
        border: none;
        border-radius: var(--radius-control);
        cursor: pointer;
        transition: background-color var(--motion-base) ease, opacity var(--motion-fast) ease;
      }

      .db-tb__btn-danger:hover:not(:disabled) {
        background: color-mix(in srgb, var(--danger) 85%, black);
      }

      .db-tb__btn-danger:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }

      .db-tb__icon-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        inline-size: 2rem;
        block-size: 2rem;
        border: none;
        background: transparent;
        color: var(--text-muted);
        border-radius: var(--radius-control);
        cursor: pointer;
        transition: background-color var(--motion-fast) ease;
      }

      .db-tb__icon-btn:hover {
        background: var(--surface-alt);
        color: var(--text);
      }

      /* Overlay / panel */
      .db-tb__overlay {
        position: fixed;
        inset: 0;
        background: var(--overlay-scrim, rgba(0, 0, 0, 0.5));
        z-index: 200;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 1rem;
      }

      .db-tb__panel {
        background: var(--surface);
        border-radius: var(--radius-card);
        box-shadow: 0 16px 48px rgba(15, 23, 42, 0.18);
        inline-size: min(520px, 100%);
        max-block-size: min(92dvh, 720px);
        overflow-y: auto;
        display: flex;
        flex-direction: column;
      }

      .db-tb__panel--small {
        inline-size: min(420px, 100%);
      }

      .db-tb__panel-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 1.125rem 1.25rem;
        border-block-end: 1px solid var(--border);
      }

      .db-tb__panel-title {
        font-size: 1.0625rem;
        font-weight: 700;
        color: var(--text);
        margin: 0;
      }

      .db-tb__panel-body {
        padding: 1rem 1.25rem;
      }

      .db-tb__form {
        padding: 1rem 1.25rem;
        display: flex;
        flex-direction: column;
        gap: 1rem;
      }

      .db-tb__form-error {
        margin-block-end: 0.25rem;
        padding: 0.625rem 0.875rem;
        background: color-mix(in srgb, var(--danger) 10%, transparent);
        color: var(--danger);
        border: 1px solid color-mix(in srgb, var(--danger) 25%, transparent);
        border-radius: var(--radius-control);
        font-size: 0.8125rem;
      }

      .db-tb__form-actions {
        display: flex;
        justify-content: flex-end;
        gap: 0.625rem;
        padding-block: 0.875rem;
        padding-inline: 1.25rem;
        border-block-start: 1px solid var(--border);
      }

      .db-tb__confirm-text {
        font-size: 0.9375rem;
        line-height: 1.5;
        color: var(--text);
        margin: 0;
      }

      /* Toast */
      .db-tb__toast {
        position: fixed;
        inset-block-end: 1.5rem;
        inset-inline-end: 1.5rem;
        z-index: 300;
        background: var(--success);
        color: #fff;
        padding-block: 0.625rem;
        padding-inline: 1rem;
        border-radius: var(--radius-control);
        font-size: 0.875rem;
        font-weight: 600;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18);
      }

      /* Table */
      .db-tb__table-wrap {
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: var(--radius-card);
        overflow-x: auto;
      }

      .db-tb__table {
        inline-size: 100%;
        min-inline-size: 720px;
        border-collapse: collapse;
        font-size: 0.875rem;
      }

      .db-tb__thead {
        background: var(--surface-alt);
        border-block-end: 1px solid var(--border);
      }

      .db-tb__th {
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

      .db-tb__th--num   { text-align: end; }
      .db-tb__th--actions { inline-size: 280px; }

      .db-tb__row {
        border-block-end: 1px solid var(--border);
        transition: background-color var(--motion-fast) ease;
      }

      .db-tb__row:last-child { border-block-end: none; }
      .db-tb__row:hover      { background: var(--surface-alt); }

      .db-tb__td {
        padding-block: 0.75rem;
        padding-inline: 0.875rem 0.5rem;
        vertical-align: middle;
        color: var(--text);
      }

      .db-tb__td--num     { text-align: end; }
      .db-tb__td--actions { padding-inline-end: 0.875rem; }

      .db-tb__label-cell {
        font-weight: 600;
        color: var(--text);
      }

      .db-tb__capacity {
        font-variant-numeric: tabular-nums;
        font-weight: 500;
      }

      /* Status badges */
      .db-tb__badge {
        display: inline-flex;
        align-items: center;
        padding-block: 0.2rem;
        padding-inline: 0.5rem;
        border-radius: var(--radius-pill);
        font-size: 0.75rem;
        font-weight: 600;
        white-space: nowrap;
      }

      .db-tb__badge[data-status='available'] {
        background: color-mix(in srgb, var(--success) 12%, transparent);
        color: var(--success);
        outline: 1px solid color-mix(in srgb, var(--success) 25%, transparent);
      }

      .db-tb__badge[data-status='occupied'] {
        background: color-mix(in srgb, var(--warning) 14%, transparent);
        color: var(--warning);
        outline: 1px solid color-mix(in srgb, var(--warning) 30%, transparent);
      }

      .db-tb__badge[data-status='reserved'] {
        background: color-mix(in srgb, var(--info) 12%, transparent);
        color: var(--info);
        outline: 1px solid color-mix(in srgb, var(--info) 25%, transparent);
      }

      .db-tb__badge[data-status='inactive'] {
        background: color-mix(in srgb, var(--border-strong) 20%, transparent);
        color: var(--text-subtle);
        outline: 1px solid color-mix(in srgb, var(--border-strong) 35%, transparent);
      }

      /* QR column */
      .db-tb__qr-cell {
        display: flex;
        align-items: center;
        gap: 0.625rem;
      }

      .db-tb__qr-icon {
        color: var(--text-muted);
        display: inline-flex;
      }

      .db-tb__qr-actions {
        display: flex;
        gap: 0.5rem;
        flex-wrap: wrap;
      }

      .db-tb__qr-empty {
        color: var(--text-subtle);
      }

      .db-tb__link-btn {
        font-family: inherit;
        font-size: 0.8125rem;
        font-weight: 500;
        color: var(--accent);
        background: transparent;
        border: none;
        padding: 0;
        cursor: pointer;
        text-decoration: none;
      }

      .db-tb__link-btn:hover {
        text-decoration: underline;
      }

      /* Action buttons */
      .db-tb__action-group {
        display: flex;
        gap: 0.375rem;
        flex-wrap: wrap;
        justify-content: flex-end;
      }

      .db-tb__action-btn {
        display: inline-flex;
        align-items: center;
        padding-block: 0.25rem;
        padding-inline: 0.5rem;
        font-size: 0.75rem;
        font-weight: 600;
        font-family: inherit;
        border-radius: var(--radius-control);
        border: 1px solid color-mix(in srgb, var(--border) 80%, transparent);
        background: var(--surface);
        color: var(--text);
        cursor: pointer;
        white-space: nowrap;
        transition:
          background-color var(--motion-fast) ease,
          opacity var(--motion-fast) ease;
      }

      .db-tb__action-btn:hover:not(:disabled) {
        background: var(--surface-alt);
      }

      .db-tb__action-btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }

      .db-tb__action-btn--regen {
        color: var(--accent);
        border-color: color-mix(in srgb, var(--accent) 25%, transparent);
      }

      .db-tb__action-btn--regen:hover:not(:disabled) {
        background: color-mix(in srgb, var(--accent) 10%, transparent);
      }

      .db-tb__action-btn--danger {
        color: var(--danger);
        border-color: color-mix(in srgb, var(--danger) 22%, transparent);
      }

      .db-tb__action-btn--danger:hover:not(:disabled) {
        background: color-mix(in srgb, var(--danger) 8%, transparent);
      }

      /* Spinner */
      .db-tb__spinner {
        display: inline-block;
        inline-size: 14px;
        block-size: 14px;
        border: 2px solid rgba(255, 255, 255, 0.35);
        border-block-start-color: #fff;
        border-radius: 50%;
        animation: db-tb-spin 0.7s linear infinite;
        flex-shrink: 0;
      }

      @keyframes db-tb-spin {
        to { transform: rotate(360deg); }
      }

      /* Skeleton */
      .db-tb__row--skeleton { pointer-events: none; }

      .db-tb__sk {
        display: inline-block;
        block-size: 14px;
        border-radius: 4px;
        background: linear-gradient(
          90deg,
          var(--border) 25%,
          var(--surface-alt) 50%,
          var(--border) 75%
        );
        background-size: 200% 100%;
        animation: db-tb-shimmer 1.4s infinite;
      }

      .db-tb__sk--label  { inline-size: 100px; }
      .db-tb__sk--narrow { inline-size: 32px; }
      .db-tb__sk--badge  { inline-size: 72px; block-size: 20px; border-radius: 999px; }
      .db-tb__sk--qr     { inline-size: 120px; }

      @keyframes db-tb-shimmer {
        0%   { background-position: 200% 0; }
        100% { background-position: -200% 0; }
      }

      /* Empty / error */
      .db-tb__empty {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding-block: 3rem;
        text-align: center;
        gap: 0.5rem;
      }

      .db-tb__empty-title {
        font-size: 0.9375rem;
        font-weight: 600;
        color: var(--text);
        margin: 0;
      }

      .db-tb__error {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.625rem;
        padding-block: 2rem;
        color: var(--danger);
        font-size: 0.875rem;
      }

      /* Responsive */
      @container tables-page (max-width: 768px) {
        .db-tb { padding-inline: 1rem; padding-block: 1.25rem; }
        .db-tb__header { flex-direction: column; align-items: flex-start; }
        .db-tb__title  { font-size: 1.125rem; }
      }
    `,
  ],
})
export class TablesComponent implements OnInit {
  private readonly tablesService = inject(TablesService);
  private readonly branchesService = inject(BranchesService);
  private readonly translate = inject(TranslateService);

  // ── State signals ─────────────────────────────────────────────────────────
  readonly branches = signal<BranchListItem[]>([]);
  readonly selectedBranchId = signal<string>('');
  readonly tables = signal<RestaurantTable[]>([]);

  readonly loading = signal(false);
  readonly error = signal(false);

  readonly showForm = signal(false);
  readonly editing = signal<RestaurantTable | null>(null);
  readonly form = signal<TableForm>(emptyForm());
  readonly formTouched = signal(false);
  readonly formError = signal<string | null>(null);
  readonly saving = signal(false);

  readonly deleteTarget = signal<RestaurantTable | null>(null);
  readonly deleteError = signal<string | null>(null);
  readonly deleting = signal(false);

  readonly regenId = signal<string | null>(null);
  readonly successMsg = signal<string>('');

  readonly shimmerRows = SHIMMER_ROWS;

  readonly isFormValid = computed(() => {
    const f = this.form();
    return f.label.trim().length > 0 && this.isCapacityValid();
  });

  readonly deleteConfirmText = computed(() => {
    const t = this.deleteTarget();
    if (!t) return '';
    return this.translate.instant('tables_page.delete_confirm', { number: t.label });
  });

  ngOnInit(): void {
    this.loadBranches();
  }

  // ── Branches ─────────────────────────────────────────────────────────────
  loadBranches(): void {
    this.branchesService.getAll().subscribe({
      next: (list) => {
        const active = list.filter((b) => b.isActive);
        this.branches.set(active);
        if (active.length === 1 && !this.selectedBranchId()) {
          this.onBranchChange(active[0].id);
        }
      },
    });
  }

  onBranchChange(branchId: string): void {
    this.selectedBranchId.set(branchId);
    if (branchId) {
      this.loadTables();
    } else {
      this.tables.set([]);
    }
  }

  // ── Tables ───────────────────────────────────────────────────────────────
  loadTables(): void {
    const branchId = this.selectedBranchId();
    if (!branchId) return;

    this.loading.set(true);
    this.error.set(false);

    this.tablesService.getTables(branchId).subscribe({
      next: (result) => {
        this.tables.set(result.items ?? []);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(true);
        this.loading.set(false);
      },
    });
  }

  // ── Form ─────────────────────────────────────────────────────────────────
  openAddDialog(): void {
    if (!this.selectedBranchId()) return;
    this.editing.set(null);
    this.form.set(emptyForm());
    this.formTouched.set(false);
    this.formError.set(null);
    this.showForm.set(true);
  }

  openEditDialog(table: RestaurantTable): void {
    this.editing.set(table);
    this.form.set({
      label: table.label,
      capacity: table.capacity,
      description: '',
      isActive: this.isActiveStatus(table.status),
    });
    this.formTouched.set(false);
    this.formError.set(null);
    this.showForm.set(true);
  }

  closeForm(): void {
    this.showForm.set(false);
    this.editing.set(null);
    this.form.set(emptyForm());
    this.formTouched.set(false);
    this.formError.set(null);
  }

  isCapacityValid(): boolean {
    const c = this.form().capacity;
    return typeof c === 'number' && Number.isFinite(c) && c >= 1 && c <= 50;
  }

  submitForm(): void {
    this.formTouched.set(true);
    if (!this.isFormValid()) return;

    const f = this.form();
    const branchId = this.selectedBranchId();
    if (!branchId) return;

    const editingTable = this.editing();
    this.saving.set(true);
    this.formError.set(null);

    if (editingTable) {
      const payload: UpdateTablePayload = {
        label: f.label.trim(),
        status: f.isActive
          ? (this.isActiveStatus(editingTable.status) ? editingTable.status : 'active')
          : 'inactive',
        sortOrder: editingTable.sortOrder,
        capacity: f.capacity,
      };

      this.tablesService.updateTable(editingTable.id, payload).subscribe({
        next: (updated) => {
          this.tables.update((prev) =>
            prev.map((t) => (t.id === editingTable.id ? { ...t, ...updated } : t)),
          );
          this.saving.set(false);
          this.flashSuccess();
          this.closeForm();
        },
        error: () => {
          this.formError.set('common.save_error');
          this.saving.set(false);
        },
      });
    } else {
      const payload: CreateTablePayload = {
        branchId,
        label: f.label.trim(),
        sortOrder: this.tables().length,
        capacity: f.capacity,
      };

      this.tablesService.createTable(payload).subscribe({
        next: (created) => {
          this.tables.update((prev) => [...prev, { ...created, branchNameEn: undefined }]);
          this.saving.set(false);
          this.flashSuccess();
          this.closeForm();
        },
        error: () => {
          this.formError.set('common.save_error');
          this.saving.set(false);
        },
      });
    }
  }

  // ── Delete ───────────────────────────────────────────────────────────────
  askDelete(table: RestaurantTable): void {
    this.deleteTarget.set(table);
    this.deleteError.set(null);
  }

  cancelDelete(): void {
    this.deleteTarget.set(null);
    this.deleteError.set(null);
  }

  confirmDelete(): void {
    const target = this.deleteTarget();
    if (!target) return;
    this.deleting.set(true);
    this.deleteError.set(null);

    this.tablesService.deleteTable(target.id).subscribe({
      next: () => {
        this.tables.update((prev) => prev.filter((t) => t.id !== target.id));
        this.deleting.set(false);
        this.deleteTarget.set(null);
        this.flashSuccess();
      },
      error: () => {
        this.deleteError.set('common.save_error');
        this.deleting.set(false);
      },
    });
  }

  // ── QR ───────────────────────────────────────────────────────────────────
  regenerateQr(table: RestaurantTable): void {
    if (this.regenId()) return;
    this.regenId.set(table.id);

    this.tablesService.regenerateQrCode(table.id).subscribe({
      next: (updated) => {
        this.tables.update((prev) =>
          prev.map((t) =>
            t.id === table.id ? { ...t, qrCodeUrl: updated.qrCodeUrl ?? t.qrCodeUrl } : t,
          ),
        );
        this.regenId.set(null);
        this.flashSuccess();
      },
      error: () => {
        this.regenId.set(null);
      },
    });
  }

  copyQrUrl(table: RestaurantTable): void {
    const url = table.qrCodeUrl;
    if (!url) return;
    try {
      if (
        typeof navigator !== 'undefined' &&
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === 'function'
      ) {
        navigator.clipboard.writeText(url).then(
          () => this.flashSuccess(),
          () => undefined,
        );
      }
    } catch {
      // Older browsers without Clipboard API — silently no-op.
    }
  }

  // ── Helpers ──────────────────────────────────────────────────────────────
  isActiveStatus(status: string): boolean {
    return status !== 'inactive';
  }

  badgeStatus(status: string): string {
    // Treat the administrative 'active' default as 'available' for visual purposes.
    if (status === 'available' || status === 'active') return 'available';
    if (status === 'occupied' || status === 'reserved' || status === 'inactive') return status;
    return 'available';
  }

  statusLabelKey(status: string): string {
    switch (this.badgeStatus(status)) {
      case 'occupied':
        return 'tables_page.status_occupied';
      case 'reserved':
        return 'tables_page.status_reserved';
      case 'inactive':
        return 'tables_page.status_occupied';
      case 'available':
      default:
        return 'tables_page.status_available';
    }
  }

  private flashSuccess(): void {
    this.successMsg.set('tables_page.saved_success');
    setTimeout(() => this.successMsg.set(''), SUCCESS_TOAST_MS);
  }
}
