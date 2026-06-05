import {
  ChangeDetectionStrategy,
  Component,
  Injectable,
  OnInit,
  inject,
  signal,
  computed,
} from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

import { API_BASE_URL } from '@shared/api';

// ─── Model ───────────────────────────────────────────────────────────────────

type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'no_show';

interface AppointmentItem {
  id: string;
  customerName: string;
  customerPhone: string | null;
  serviceNameEn: string;
  staffNameEn: string | null;
  scheduledAt: string; // ISO datetime
  durationMinutes: number;
  status: AppointmentStatus;
  notes: string | null;
}

// ─── HTTP Service ─────────────────────────────────────────────────────────────

@Injectable({ providedIn: 'root' })
export class AppointmentsService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  getAll(params?: { date?: string; status?: string }) {
    let httpParams = new HttpParams();
    if (params?.date) httpParams = httpParams.set('date', params.date);
    if (params?.status) httpParams = httpParams.set('status', params.status);
    return this.http.get<AppointmentItem[]>(`${this.baseUrl}/tenant-admin/appointments`, {
      params: httpParams,
      withCredentials: true,
    });
  }

  updateStatus(id: string, status: string) {
    return this.http.patch<AppointmentItem>(
      `${this.baseUrl}/tenant-admin/appointments/${id}/status`,
      { status },
      { withCredentials: true },
    );
  }
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const SHIMMER_ROWS = [1, 2, 3, 4, 5];

const STATUS_ALL = [
  'pending',
  'confirmed',
  'completed',
  'cancelled',
  'no_show',
] as const;

/** Returns Monday of the week containing the given date */
function getMondayOf(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay(); // 0=Sun, 1=Mon … 6=Sat
  // Shift so week starts on Monday
  const diff = (day === 0 ? -6 : 1 - day);
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

/** Returns an array of 7 Date objects for Mon–Sun of the week containing `anchor` */
function getWeekDays(anchor: Date): Date[] {
  const monday = getMondayOf(anchor);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d;
  });
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
  } catch {
    return iso;
  }
}

function formatDateShort(date: Date): string {
  try {
    return date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  } catch {
    return date.toDateString();
  }
}

function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString(undefined, {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

// ─── Component ───────────────────────────────────────────────────────────────

@Component({
  selector: 'db-appointments',
  standalone: true,
  imports: [FormsModule, TranslateModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="db-appt">
      <!-- Page header -->
      <header class="db-appt__header">
        <h1 class="db-appt__title">{{ 'appointments_page.title' | translate }}</h1>

        <!-- View toggle -->
        <div class="db-appt__view-toggle" role="group" [attr.aria-label]="'appointments_page.view_toggle' | translate">
          <button
            class="db-appt__view-btn"
            type="button"
            [class.db-appt__view-btn--active]="view() === 'list'"
            (click)="view.set('list')"
          >{{ 'appointments_page.view_list' | translate }}</button>
          <button
            class="db-appt__view-btn"
            type="button"
            [class.db-appt__view-btn--active]="view() === 'calendar'"
            (click)="view.set('calendar')"
          >{{ 'appointments_page.view_calendar' | translate }}</button>
        </div>
      </header>

      <!-- Success banner -->
      @if (successMsg()) {
        <div class="db-appt__success" role="status">{{ successMsg() | translate }}</div>
      }

      <!-- Error banner -->
      @if (errorMsg()) {
        <div class="db-appt__error-banner" role="alert">{{ errorMsg() | translate }}</div>
      }

      <!-- ══════════════════════════════════════════════════════════════════ -->
      <!-- LIST VIEW                                                          -->
      <!-- ══════════════════════════════════════════════════════════════════ -->
      @if (view() === 'list') {
        <!-- Filters -->
        <div class="db-appt__filters">
          <div class="db-appt__filter-group">
            <label class="db-appt__filter-label" for="appt-date-filter">
              {{ 'appointments_page.filter_date' | translate }}
            </label>
            <input
              id="appt-date-filter"
              class="db-appt__input"
              type="date"
              [(ngModel)]="filterDate"
              (ngModelChange)="loadAppointments()"
              name="filterDate"
            />
          </div>
          <div class="db-appt__filter-group">
            <label class="db-appt__filter-label" for="appt-status-filter">
              {{ 'appointments_page.filter_status' | translate }}
            </label>
            <select
              id="appt-status-filter"
              class="db-appt__input db-appt__select"
              [(ngModel)]="filterStatus"
              (ngModelChange)="loadAppointments()"
              name="filterStatus"
            >
              <option value="">{{ 'appointments_page.status_all' | translate }}</option>
              @for (s of allStatuses; track s) {
                <option [value]="s">{{ ('appointments_page.status_' + s) | translate }}</option>
              }
            </select>
          </div>
        </div>

        <!-- Table -->
        <div class="db-appt__table-wrap">
          <table class="db-appt__table" role="table">
            <thead class="db-appt__thead">
              <tr>
                <th class="db-appt__th" scope="col">{{ 'appointments_page.col_customer' | translate }}</th>
                <th class="db-appt__th" scope="col">{{ 'appointments_page.col_service' | translate }}</th>
                <th class="db-appt__th" scope="col">{{ 'appointments_page.col_staff' | translate }}</th>
                <th class="db-appt__th" scope="col">{{ 'appointments_page.col_datetime' | translate }}</th>
                <th class="db-appt__th" scope="col">{{ 'appointments_page.col_duration' | translate }}</th>
                <th class="db-appt__th" scope="col">{{ 'appointments_page.col_status' | translate }}</th>
                <th class="db-appt__th db-appt__th--actions" scope="col">
                  <span class="db-appt__sr">{{ 'appointments_page.col_actions' | translate }}</span>
                </th>
              </tr>
            </thead>
            <tbody class="db-appt__tbody">
              @if (loading()) {
                @for (_ of shimmerRows; track $index) {
                  <tr class="db-appt__row" aria-hidden="true">
                    <td class="db-appt__td"><span class="db-appt__sk db-appt__sk--name"></span></td>
                    <td class="db-appt__td"><span class="db-appt__sk db-appt__sk--medium"></span></td>
                    <td class="db-appt__td"><span class="db-appt__sk db-appt__sk--medium"></span></td>
                    <td class="db-appt__td"><span class="db-appt__sk db-appt__sk--date"></span></td>
                    <td class="db-appt__td"><span class="db-appt__sk db-appt__sk--short"></span></td>
                    <td class="db-appt__td"><span class="db-appt__sk db-appt__sk--badge"></span></td>
                    <td class="db-appt__td db-appt__td--actions"></td>
                  </tr>
                }
              }
              @if (!loading()) {
                @for (appt of appointments(); track appt.id) {
                  <tr class="db-appt__row">
                    <td class="db-appt__td">
                      <div class="db-appt__customer-cell">
                        <span class="db-appt__customer-name">{{ appt.customerName }}</span>
                        @if (appt.customerPhone) {
                          <span class="db-appt__customer-phone">{{ appt.customerPhone }}</span>
                        }
                      </div>
                    </td>
                    <td class="db-appt__td db-appt__td--service">{{ appt.serviceNameEn }}</td>
                    <td class="db-appt__td db-appt__td--muted">{{ appt.staffNameEn ?? '—' }}</td>
                    <td class="db-appt__td db-appt__td--date">{{ formatDateTime(appt.scheduledAt) }}</td>
                    <td class="db-appt__td db-appt__td--muted">
                      {{ appt.durationMinutes }}&nbsp;{{ 'appointments_page.minutes_abbr' | translate }}
                    </td>
                    <td class="db-appt__td">
                      <span class="db-appt__status-badge" [attr.data-status]="appt.status">
                        {{ ('appointments_page.status_' + appt.status) | translate }}
                      </span>
                    </td>
                    <td class="db-appt__td db-appt__td--actions">
                      <div class="db-appt__actions">
                        @if (appt.status === 'pending') {
                          <button
                            class="db-appt__action-btn db-appt__action-btn--confirm"
                            type="button"
                            (click)="updateStatus(appt.id, 'confirmed')"
                          >{{ 'appointments_page.action_confirm' | translate }}</button>
                        }
                        @if (appt.status === 'confirmed') {
                          <button
                            class="db-appt__action-btn db-appt__action-btn--complete"
                            type="button"
                            (click)="updateStatus(appt.id, 'completed')"
                          >{{ 'appointments_page.action_complete' | translate }}</button>
                        }
                        @if (appt.status === 'pending' || appt.status === 'confirmed') {
                          <button
                            class="db-appt__action-btn db-appt__action-btn--cancel"
                            type="button"
                            (click)="updateStatus(appt.id, 'cancelled')"
                          >{{ 'appointments_page.action_cancel' | translate }}</button>
                        }
                      </div>
                    </td>
                  </tr>
                }
              }
            </tbody>
          </table>

          @if (!loading() && !loadError() && appointments().length === 0) {
            <div class="db-appt__empty" role="status">
              <p>{{ 'appointments_page.no_appointments' | translate }}</p>
            </div>
          }

          @if (loadError() && !loading()) {
            <div class="db-appt__error" role="alert">
              <span>{{ 'appointments_page.load_error' | translate }}</span>
              <button class="db-appt__retry" type="button" (click)="loadAppointments()">
                {{ 'common.retry' | translate }}
              </button>
            </div>
          }
        </div>
      }

      <!-- ══════════════════════════════════════════════════════════════════ -->
      <!-- CALENDAR VIEW                                                      -->
      <!-- ══════════════════════════════════════════════════════════════════ -->
      @if (view() === 'calendar') {
        <div class="db-appt__cal">
          <!-- Week navigation -->
          <div class="db-appt__cal-nav">
            <button
              class="db-appt__cal-nav-btn"
              type="button"
              (click)="prevWeek()"
            >
              <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" class="db-appt__cal-nav-icon">
                <path d="M10 3L5 8l5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              <span class="db-appt__sr">{{ 'appointments_page.prev_week' | translate }}</span>
            </button>
            <span class="db-appt__cal-week-label">{{ weekLabel() }}</span>
            <button
              class="db-appt__cal-nav-btn"
              type="button"
              (click)="nextWeek()"
            >
              <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" class="db-appt__cal-nav-icon">
                <path d="M6 3l5 5-5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              <span class="db-appt__sr">{{ 'appointments_page.next_week' | translate }}</span>
            </button>
          </div>

          <!-- 7-day grid -->
          @if (loading()) {
            <div class="db-appt__cal-loading">
              <div class="db-appt__sk db-appt__sk--cal-grid"></div>
            </div>
          } @else {
            <div class="db-appt__cal-grid">
              @for (day of weekDays(); track day.toISOString()) {
                <div
                  class="db-appt__cal-day"
                  [class.db-appt__cal-day--today]="isToday(day)"
                >
                  <div class="db-appt__cal-day-header">
                    <span class="db-appt__cal-day-name">{{ dayName(day) }}</span>
                    <span
                      class="db-appt__cal-day-num"
                      [class.db-appt__cal-day-num--today]="isToday(day)"
                    >{{ day.getDate() }}</span>
                  </div>
                  <div class="db-appt__cal-day-body">
                    @for (appt of appointmentsForDay(day); track appt.id) {
                      <div
                        class="db-appt__cal-card"
                        [attr.data-status]="appt.status"
                      >
                        <span class="db-appt__cal-card-time">{{ formatTime(appt.scheduledAt) }}</span>
                        <span class="db-appt__cal-card-customer">{{ appt.customerName }}</span>
                        <span class="db-appt__cal-card-service">{{ appt.serviceNameEn }}</span>
                      </div>
                    }
                    @if (appointmentsForDay(day).length === 0) {
                      <div class="db-appt__cal-empty-day"></div>
                    }
                  </div>
                </div>
              }
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .db-appt {
      padding-block: var(--space-xl, 2rem);
      padding-inline: var(--space-xl, 2rem);
      container-type: inline-size;
    }

    /* ── Header ── */

    .db-appt__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 0.75rem;
      margin-block-end: 1.5rem;
    }

    .db-appt__title {
      font-size: 1.375rem;
      font-weight: 700;
      color: var(--text);
      margin: 0;
    }

    /* ── View toggle ── */

    .db-appt__view-toggle {
      display: inline-flex;
      border: 1px solid var(--border);
      border-radius: var(--radius-control);
      overflow: hidden;
    }

    .db-appt__view-btn {
      padding-block: 0.4375rem;
      padding-inline: 0.875rem;
      font-size: 0.8125rem;
      font-weight: 600;
      font-family: inherit;
      color: var(--text-muted);
      background: transparent;
      border: none;
      cursor: pointer;
      transition: background-color var(--motion-fast) ease, color var(--motion-fast) ease;
    }

    .db-appt__view-btn + .db-appt__view-btn {
      border-inline-start: 1px solid var(--border);
    }

    .db-appt__view-btn--active {
      background: var(--accent);
      color: var(--on-accent);
    }

    .db-appt__view-btn:not(.db-appt__view-btn--active):hover {
      background: var(--surface-alt);
      color: var(--text);
    }

    /* ── Banners ── */

    .db-appt__success {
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

    .db-appt__error-banner {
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

    /* ── Filters ── */

    .db-appt__filters {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem 1.25rem;
      margin-block-end: 1.25rem;
    }

    .db-appt__filter-group {
      display: flex;
      flex-direction: column;
      gap: 0.3125rem;
    }

    .db-appt__filter-label {
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--text-subtle);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .db-appt__input {
      font-family: inherit;
      font-size: 0.875rem;
      color: var(--text);
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-control);
      padding-block: 0.5rem;
      padding-inline: 0.75rem;
      outline: none;
      block-size: 36px;
      box-sizing: border-box;
      transition: border-color var(--motion-base) ease;
    }

    .db-appt__input:focus {
      border-color: var(--accent);
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 15%, transparent);
    }

    .db-appt__select {
      padding-inline-end: 2rem;
      appearance: none;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%2364748b' stroke-width='1.5' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
      background-repeat: no-repeat;
      background-position: calc(100% - 0.625rem) 50%;
      cursor: pointer;
    }

    [dir='rtl'] .db-appt__select {
      background-position: 0.625rem 50%;
      padding-inline-end: 0.75rem;
      padding-inline-start: 2rem;
    }

    /* ── Table ── */

    .db-appt__table-wrap {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-card);
      overflow-x: auto;
    }

    .db-appt__table {
      inline-size: 100%;
      min-inline-size: 720px;
      border-collapse: collapse;
      font-size: 0.875rem;
    }

    .db-appt__thead {
      background: var(--surface-alt);
      border-block-end: 1px solid var(--border);
    }

    .db-appt__th {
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

    .db-appt__th--actions { inline-size: 180px; }

    .db-appt__row {
      border-block-end: 1px solid var(--border);
      transition: background-color var(--motion-fast) ease;
    }

    .db-appt__row:last-child { border-block-end: none; }
    .db-appt__row:hover { background: var(--surface-alt); }

    .db-appt__td {
      padding-block: 0.75rem;
      padding-inline: 0.875rem 0.5rem;
      vertical-align: middle;
      color: var(--text);
      white-space: nowrap;
    }

    .db-appt__td--muted { color: var(--text-muted); font-size: 0.8125rem; }
    .db-appt__td--service { font-weight: 500; }
    .db-appt__td--date { color: var(--text-muted); font-size: 0.8125rem; font-variant-numeric: tabular-nums; }
    .db-appt__td--actions { padding-inline-end: 0.875rem; }

    /* ── Customer cell ── */

    .db-appt__customer-cell {
      display: flex;
      flex-direction: column;
      gap: 0.125rem;
    }

    .db-appt__customer-name { font-weight: 500; color: var(--text); }
    .db-appt__customer-phone { font-size: 0.75rem; color: var(--text-muted); }

    /* ── Status badge ── */

    .db-appt__status-badge {
      display: inline-flex;
      align-items: center;
      padding-block: 0.2rem;
      padding-inline: 0.5rem;
      border-radius: var(--radius-pill);
      font-size: 0.75rem;
      font-weight: 600;
      white-space: nowrap;
    }

    .db-appt__status-badge[data-status='pending'] {
      background: color-mix(in srgb, var(--warning) 12%, transparent);
      color: var(--warning);
      outline: 1px solid color-mix(in srgb, var(--warning) 25%, transparent);
    }

    .db-appt__status-badge[data-status='confirmed'] {
      background: color-mix(in srgb, var(--accent) 12%, transparent);
      color: var(--accent);
      outline: 1px solid color-mix(in srgb, var(--accent) 25%, transparent);
    }

    .db-appt__status-badge[data-status='completed'] {
      background: color-mix(in srgb, var(--success) 12%, transparent);
      color: var(--success);
      outline: 1px solid color-mix(in srgb, var(--success) 25%, transparent);
    }

    .db-appt__status-badge[data-status='cancelled'],
    .db-appt__status-badge[data-status='no_show'] {
      background: color-mix(in srgb, var(--error) 10%, transparent);
      color: var(--error);
      outline: 1px solid color-mix(in srgb, var(--error) 20%, transparent);
    }

    /* ── Action buttons ── */

    .db-appt__actions {
      display: flex;
      align-items: center;
      gap: 0.375rem;
    }

    .db-appt__action-btn {
      padding-block: 0.3125rem;
      padding-inline: 0.625rem;
      font-size: 0.75rem;
      font-weight: 600;
      font-family: inherit;
      border: none;
      border-radius: var(--radius-control);
      cursor: pointer;
      transition: opacity var(--motion-fast) ease;
      white-space: nowrap;
    }

    .db-appt__action-btn:hover { opacity: 0.82; }

    .db-appt__action-btn--confirm {
      background: color-mix(in srgb, var(--accent) 15%, transparent);
      color: var(--accent);
      outline: 1px solid color-mix(in srgb, var(--accent) 30%, transparent);
    }

    .db-appt__action-btn--complete {
      background: color-mix(in srgb, var(--success) 15%, transparent);
      color: var(--success);
      outline: 1px solid color-mix(in srgb, var(--success) 30%, transparent);
    }

    .db-appt__action-btn--cancel {
      background: color-mix(in srgb, var(--error) 10%, transparent);
      color: var(--error);
      outline: 1px solid color-mix(in srgb, var(--error) 20%, transparent);
    }

    /* ── Skeleton ── */

    .db-appt__sk {
      display: inline-block;
      block-size: 14px;
      border-radius: 4px;
      background: linear-gradient(90deg, var(--border) 25%, var(--surface-alt) 50%, var(--border) 75%);
      background-size: 200% 100%;
      animation: db-appt-shimmer 1.4s infinite;
    }

    .db-appt__sk--name   { inline-size: 130px; }
    .db-appt__sk--medium { inline-size: 100px; }
    .db-appt__sk--date   { inline-size: 140px; }
    .db-appt__sk--short  { inline-size: 60px; }
    .db-appt__sk--badge  { inline-size: 70px; block-size: 20px; border-radius: 999px; }
    .db-appt__sk--cal-grid {
      display: block;
      inline-size: 100%;
      block-size: 300px;
      border-radius: var(--radius-card);
    }

    @keyframes db-appt-shimmer {
      0%   { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }

    /* ── Empty / error ── */

    .db-appt__empty {
      padding-block: 3rem;
      text-align: center;
      color: var(--text-muted);
      font-size: 0.9375rem;
    }

    .db-appt__error {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.625rem;
      padding-block: 2.5rem;
      color: var(--danger);
      font-size: 0.875rem;
    }

    .db-appt__retry {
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

    /* ── Calendar ── */

    .db-appt__cal {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .db-appt__cal-nav {
      display: flex;
      align-items: center;
      gap: 0.875rem;
      margin-block-end: 0.25rem;
    }

    .db-appt__cal-nav-btn {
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
      transition: background-color var(--motion-fast) ease;
    }

    .db-appt__cal-nav-btn:hover {
      background: var(--surface-alt);
      color: var(--text);
    }

    .db-appt__cal-nav-icon {
      inline-size: 14px;
      block-size: 14px;
    }

    .db-appt__cal-week-label {
      font-size: 0.9375rem;
      font-weight: 600;
      color: var(--text);
    }

    .db-appt__cal-loading {
      padding-block: 1rem;
    }

    .db-appt__cal-grid {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 0.5rem;
      min-inline-size: 0;
      overflow-x: auto;
    }

    @container (max-width: 700px) {
      .db-appt__cal-grid {
        grid-template-columns: repeat(3, 1fr);
      }
    }

    @container (max-width: 420px) {
      .db-appt__cal-grid {
        grid-template-columns: 1fr;
      }
    }

    .db-appt__cal-day {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-card);
      display: flex;
      flex-direction: column;
      min-block-size: 160px;
      overflow: hidden;
    }

    .db-appt__cal-day--today {
      border-color: var(--accent);
      box-shadow: 0 0 0 1px var(--accent);
    }

    .db-appt__cal-day-header {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      padding-block: 0.5rem;
      padding-inline: 0.625rem;
      background: var(--surface-alt);
      border-block-end: 1px solid var(--border);
    }

    .db-appt__cal-day-name {
      font-size: 0.6875rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--text-subtle);
    }

    .db-appt__cal-day-num {
      font-size: 0.9375rem;
      font-weight: 600;
      color: var(--text-muted);
    }

    .db-appt__cal-day-num--today {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      inline-size: 1.5rem;
      block-size: 1.5rem;
      border-radius: 50%;
      background: var(--accent);
      color: var(--on-accent);
      font-size: 0.8125rem;
    }

    .db-appt__cal-day-body {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      padding: 0.375rem;
      overflow-y: auto;
    }

    .db-appt__cal-empty-day {
      flex: 1;
    }

    .db-appt__cal-card {
      display: flex;
      flex-direction: column;
      gap: 0.0625rem;
      padding-block: 0.3125rem;
      padding-inline: 0.5rem;
      border-radius: 6px;
      font-size: 0.75rem;
      cursor: default;
      border-inline-start: 3px solid transparent;
    }

    .db-appt__cal-card[data-status='pending'] {
      background: color-mix(in srgb, var(--warning) 10%, transparent);
      border-inline-start-color: var(--warning);
    }

    .db-appt__cal-card[data-status='confirmed'] {
      background: color-mix(in srgb, var(--accent) 10%, transparent);
      border-inline-start-color: var(--accent);
    }

    .db-appt__cal-card[data-status='completed'] {
      background: color-mix(in srgb, var(--success) 10%, transparent);
      border-inline-start-color: var(--success);
    }

    .db-appt__cal-card[data-status='cancelled'],
    .db-appt__cal-card[data-status='no_show'] {
      background: color-mix(in srgb, var(--error) 8%, transparent);
      border-inline-start-color: var(--error);
      opacity: 0.75;
    }

    .db-appt__cal-card-time {
      font-weight: 700;
      color: var(--text);
      font-variant-numeric: tabular-nums;
    }

    .db-appt__cal-card-customer {
      font-weight: 500;
      color: var(--text);
    }

    .db-appt__cal-card-service {
      color: var(--text-muted);
      font-size: 0.6875rem;
    }

    /* ── Screen reader only ── */

    .db-appt__sr {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      overflow: hidden;
      clip: rect(0,0,0,0);
      white-space: nowrap;
    }
  `],
})
export class AppointmentsComponent implements OnInit {
  private readonly apptService = inject(AppointmentsService);

  // ── State ──────────────────────────────────────────────────────────────────

  readonly appointments = signal<AppointmentItem[]>([]);
  readonly loading = signal(false);
  readonly loadError = signal(false);
  readonly view = signal<'list' | 'calendar'>('list');
  readonly successMsg = signal('');
  readonly errorMsg = signal('');

  /** Anchor date for calendar week navigation */
  readonly calendarAnchor = signal<Date>(new Date());

  readonly shimmerRows = SHIMMER_ROWS;
  readonly allStatuses = STATUS_ALL;

  filterDate = '';
  filterStatus = '';

  // ── Computed ───────────────────────────────────────────────────────────────

  readonly weekDays = computed<Date[]>(() => getWeekDays(this.calendarAnchor()));

  readonly weekLabel = computed<string>(() => {
    const days = this.weekDays();
    const first = days[0];
    const last = days[6];
    try {
      const fStr = first.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      const lStr = last.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
      return `${fStr} – ${lStr}`;
    } catch {
      return `${first.toDateString()} – ${last.toDateString()}`;
    }
  });

  // ── Lifecycle ──────────────────────────────────────────────────────────────

  ngOnInit(): void {
    this.loadAppointments();
  }

  // ── Data loading ───────────────────────────────────────────────────────────

  loadAppointments(): void {
    this.loading.set(true);
    this.loadError.set(false);

    const params: { date?: string; status?: string } = {};
    if (this.filterDate) params.date = this.filterDate;
    if (this.filterStatus) params.status = this.filterStatus;

    this.apptService.getAll(params).subscribe({
      next: (list) => {
        this.appointments.set(list);
        this.loading.set(false);
      },
      error: () => {
        this.loadError.set(true);
        this.loading.set(false);
      },
    });
  }

  // ── Status actions ─────────────────────────────────────────────────────────

  updateStatus(id: string, status: AppointmentStatus): void {
    // Optimistic update
    this.appointments.update((list) =>
      list.map((a) => (a.id === id ? { ...a, status } : a)),
    );

    this.apptService.updateStatus(id, status).subscribe({
      next: (updated) => {
        this.appointments.update((list) =>
          list.map((a) => (a.id === id ? updated : a)),
        );
        this.showSuccess('appointments_page.status_updated');
      },
      error: (err: { error?: { message?: string } }) => {
        // Revert
        this.loadAppointments();
        this.errorMsg.set(err?.error?.message ?? 'appointments_page.status_error');
      },
    });
  }

  // ── Calendar navigation ────────────────────────────────────────────────────

  prevWeek(): void {
    const anchor = new Date(this.calendarAnchor());
    anchor.setDate(anchor.getDate() - 7);
    this.calendarAnchor.set(anchor);
  }

  nextWeek(): void {
    const anchor = new Date(this.calendarAnchor());
    anchor.setDate(anchor.getDate() + 7);
    this.calendarAnchor.set(anchor);
  }

  // ── Calendar helpers ───────────────────────────────────────────────────────

  appointmentsForDay(date: Date): AppointmentItem[] {
    return this.appointments().filter((a) => {
      try {
        return isSameDay(new Date(a.scheduledAt), date);
      } catch {
        return false;
      }
    });
  }

  isToday(date: Date): boolean {
    return isSameDay(date, new Date());
  }

  dayName(date: Date): string {
    try {
      return date.toLocaleDateString(undefined, { weekday: 'short' });
    } catch {
      return date.toDateString();
    }
  }

  // ── Format helpers (pure functions exposed to template) ───────────────────

  readonly formatTime = formatTime;
  readonly formatDateTime = formatDateTime;
  readonly formatDateShort = formatDateShort;

  // ── Private ────────────────────────────────────────────────────────────────

  private showSuccess(key: string): void {
    this.successMsg.set(key);
    setTimeout(() => this.successMsg.set(''), 3000);
  }
}
