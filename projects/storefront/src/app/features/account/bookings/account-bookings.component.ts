import {
  ChangeDetectionStrategy,
  Component,
  Injectable,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { DatePipe } from '@angular/common';

import { API_BASE_URL } from '@shared/api';
import { LanguageToggleService } from '@shared/i18n';

// ─── Model ───────────────────────────────────────────────────────────────────

export interface BookingItem {
  id: string;
  serviceNameEn: string;
  serviceNameAr: string;
  staffNameEn: string | null;
  staffNameAr: string | null;
  scheduledAt: string; // ISO datetime
  durationMinutes: number;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'no_show';
  branchNameEn: string | null;
  branchNameAr: string | null;
  notes: string | null;
}

// ─── Local Service ────────────────────────────────────────────────────────────

@Injectable({ providedIn: 'root' })
export class AccountBookingsService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  getBookings(status?: 'upcoming' | 'past') {
    const params: Record<string, string> = status ? { status } : {};
    return this.http.get<BookingItem[]>(
      `${this.baseUrl}/storefront/account/bookings`,
      { params, withCredentials: true },
    );
  }

  cancelBooking(id: string) {
    return this.http.patch<void>(
      `${this.baseUrl}/storefront/account/bookings/${id}/cancel`,
      {},
      { withCredentials: true },
    );
  }
}

// ─── Component ───────────────────────────────────────────────────────────────

@Component({
  selector: 'sf-account-bookings',
  standalone: true,
  imports: [RouterLink, TranslateModule, DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="acc-book">
      <h1 class="acc-book__title">{{ 'account.bookings_title' | translate }}</h1>

      <!-- Tab bar -->
      <div class="acc-book__tabs" role="tablist">
        <button
          class="acc-book__tab"
          [class.acc-book__tab--active]="activeTab() === 'upcoming'"
          role="tab"
          [attr.aria-selected]="activeTab() === 'upcoming'"
          type="button"
          (click)="switchTab('upcoming')"
        >
          {{ 'account.bookings_tab_upcoming' | translate }}
        </button>
        <button
          class="acc-book__tab"
          [class.acc-book__tab--active]="activeTab() === 'past'"
          role="tab"
          [attr.aria-selected]="activeTab() === 'past'"
          type="button"
          (click)="switchTab('past')"
        >
          {{ 'account.bookings_tab_past' | translate }}
        </button>
      </div>

      <!-- Loading skeleton -->
      @if (loading()) {
        <div class="acc-book__skeleton-list" aria-busy="true" aria-label="Loading">
          @for (_ of [1, 2, 3]; track $index) {
            <div class="acc-book__skeleton-card">
              <div class="acc-book__skeleton-line acc-book__skeleton-line--wide"></div>
              <div class="acc-book__skeleton-line acc-book__skeleton-line--mid"></div>
              <div class="acc-book__skeleton-line acc-book__skeleton-line--narrow"></div>
            </div>
          }
        </div>
      } @else if (items().length === 0) {
        <!-- Empty state -->
        <div class="acc-book__empty">
          <svg
            class="acc-book__empty-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <path d="M16 2v4M8 2v4M3 10h18" />
            <path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01" />
          </svg>
          <p class="acc-book__empty-title">{{ 'account.bookings_empty' | translate }}</p>
          <a class="acc-book__empty-cta" [routerLink]="['/', lang(), 'services']">
            {{ 'account.bookings_browse_services' | translate }}
          </a>
        </div>
      } @else {
        <!-- Booking cards -->
        <div class="acc-book__list">
          @for (booking of items(); track booking.id) {
            <div class="acc-book__card">
              <div class="acc-book__card-header">
                <div class="acc-book__service-name">
                  {{ lang() === 'ar' ? booking.serviceNameAr : booking.serviceNameEn }}
                </div>
                <span
                  class="acc-book__status-badge"
                  [class]="statusClass(booking.status)"
                >
                  {{ statusLabel(booking.status) | translate }}
                </span>
              </div>

              <div class="acc-book__card-meta">
                @if (booking.staffNameEn || booking.staffNameAr) {
                  <div class="acc-book__meta-row">
                    <svg class="acc-book__meta-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                      <circle cx="12" cy="8" r="4" />
                      <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
                    </svg>
                    <span>{{ lang() === 'ar' ? booking.staffNameAr : booking.staffNameEn }}</span>
                  </div>
                }

                <div class="acc-book__meta-row">
                  <svg class="acc-book__meta-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7v5l3 3" />
                  </svg>
                  <span>{{ booking.scheduledAt | date: 'mediumDate' }} — {{ booking.scheduledAt | date: 'shortTime' }}</span>
                </div>

                <div class="acc-book__meta-row">
                  <svg class="acc-book__meta-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                    <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 5v5l4 2" />
                  </svg>
                  <span>{{ 'account.bookings_duration' | translate: { minutes: booking.durationMinutes } }}</span>
                </div>

                @if (booking.branchNameEn || booking.branchNameAr) {
                  <div class="acc-book__meta-row">
                    <svg class="acc-book__meta-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" />
                      <circle cx="12" cy="9" r="2.5" />
                    </svg>
                    <span>{{ lang() === 'ar' ? booking.branchNameAr : booking.branchNameEn }}</span>
                  </div>
                }
              </div>

              <!-- Cancel button (upcoming pending/confirmed only) -->
              @if (activeTab() === 'upcoming' && (booking.status === 'pending' || booking.status === 'confirmed')) {
                <div class="acc-book__card-footer">
                  <button
                    class="acc-book__cancel-btn"
                    type="button"
                    [disabled]="cancellingId() === booking.id"
                    (click)="cancelBooking(booking)"
                  >
                    @if (cancellingId() === booking.id) {
                      {{ 'common.loading' | translate }}
                    } @else {
                      {{ 'account.bookings_cancel' | translate }}
                    }
                  </button>
                </div>
              }
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      .acc-book {
        padding-block-end: 2rem;
      }

      .acc-book__title {
        font-size: 1.5rem;
        font-weight: 800;
        color: var(--color-on-surface, #1e1b17);
        margin-block-end: 1.5rem;
        letter-spacing: -0.02em;
      }

      /* Tab bar — segmented control */
      .acc-book__tabs {
        display: inline-flex;
        background: var(--color-surface-container, #f4ede5);
        border-radius: var(--border-radius-full, 9999px);
        padding: 3px;
        gap: 2px;
        margin-block-end: 1.75rem;
      }

      .acc-book__tab {
        padding-block: 0.4rem;
        padding-inline: 1.25rem;
        border: none;
        border-radius: var(--border-radius-full, 9999px);
        font-size: 0.875rem;
        font-weight: 600;
        cursor: pointer;
        font-family: inherit;
        background: transparent;
        color: var(--color-on-surface, #1e1b17);
        opacity: 0.65;
        transition: background-color 0.18s, opacity 0.18s;
      }

      .acc-book__tab--active {
        background: #fff;
        color: var(--color-on-surface, #1e1b17);
        opacity: 1;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
      }

      /* Skeleton loading */
      .acc-book__skeleton-list {
        display: flex;
        flex-direction: column;
        gap: 0.875rem;
      }

      .acc-book__skeleton-card {
        background: #fff;
        border: 1px solid var(--color-outline-variant, #d6c4ad);
        border-radius: var(--border-radius-md, 8px);
        padding-block: 1.25rem;
        padding-inline: 1.5rem;
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
      }

      .acc-book__skeleton-line {
        background: linear-gradient(90deg, var(--color-surface-container, #f4ede5) 25%, #e8dfd7 50%, var(--color-surface-container, #f4ede5) 75%);
        background-size: 200% 100%;
        animation: acc-book-shimmer 1.5s infinite;
        border-radius: 4px;
        block-size: 0.875rem;
      }

      .acc-book__skeleton-line--wide  { inline-size: 55%; }
      .acc-book__skeleton-line--mid   { inline-size: 38%; }
      .acc-book__skeleton-line--narrow { inline-size: 25%; }

      @keyframes acc-book-shimmer {
        0%   { background-position: 200% 0; }
        100% { background-position: -200% 0; }
      }

      /* Empty state */
      .acc-book__empty {
        display: flex;
        flex-direction: column;
        align-items: center;
        padding-block: 4rem;
        text-align: center;
        gap: 0.875rem;
      }

      .acc-book__empty-icon {
        inline-size: 3.5rem;
        block-size: 3.5rem;
        color: var(--color-outline-variant, #d6c4ad);
        margin-block-end: 0.25rem;
      }

      .acc-book__empty-title {
        font-size: 1rem;
        font-weight: 600;
        color: var(--color-on-surface, #1e1b17);
        opacity: 0.7;
        margin: 0;
      }

      .acc-book__empty-cta {
        margin-block-start: 0.25rem;
        display: inline-block;
        background: var(--color-primary);
        color: var(--color-on-primary, #fff);
        padding-block: 0.6rem;
        padding-inline: 1.5rem;
        border-radius: var(--border-radius-full, 9999px);
        font-size: 0.875rem;
        font-weight: 700;
        text-decoration: none;
        transition: opacity 0.2s;
      }
      .acc-book__empty-cta:hover { opacity: 0.9; }

      /* Booking list */
      .acc-book__list {
        display: flex;
        flex-direction: column;
        gap: 0.875rem;
      }

      .acc-book__card {
        background: #fff;
        border: 1px solid var(--color-outline-variant, #d6c4ad);
        border-radius: var(--border-radius-md, 8px);
        overflow: hidden;
      }

      .acc-book__card-header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 1rem;
        padding-block: 1rem;
        padding-inline: 1.25rem;
        border-block-end: 1px solid var(--color-outline-variant, #d6c4ad);
      }

      .acc-book__service-name {
        font-size: 1rem;
        font-weight: 700;
        color: var(--color-on-surface, #1e1b17);
      }

      /* Status badge */
      .acc-book__status-badge {
        display: inline-block;
        font-size: 0.6875rem;
        font-weight: 700;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        padding-block: 0.2rem;
        padding-inline: 0.625rem;
        border-radius: var(--border-radius-full, 9999px);
        white-space: nowrap;
        flex-shrink: 0;
      }
      .acc-book__status--pending,
      .acc-book__status--confirmed {
        background: #fef9c3;
        color: #854d0e;
      }
      .acc-book__status--completed {
        background: #dcfce7;
        color: #166534;
      }
      .acc-book__status--cancelled,
      .acc-book__status--no-show {
        background: #fef2f2;
        color: var(--color-error, #dc2626);
      }

      /* Meta rows */
      .acc-book__card-meta {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        padding-block: 0.875rem;
        padding-inline: 1.25rem;
      }

      .acc-book__meta-row {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 0.875rem;
        color: var(--color-on-surface, #1e1b17);
        opacity: 0.75;
      }

      .acc-book__meta-icon {
        inline-size: 1rem;
        block-size: 1rem;
        flex-shrink: 0;
        opacity: 0.6;
      }

      /* Card footer */
      .acc-book__card-footer {
        padding-block: 0.875rem;
        padding-inline: 1.25rem;
        border-block-start: 1px solid var(--color-outline-variant, #d6c4ad);
        background: var(--color-surface-container, #f4ede5);
        display: flex;
        justify-content: flex-end;
      }

      .acc-book__cancel-btn {
        background: transparent;
        border: 1.5px solid #fecaca;
        border-radius: var(--border-radius-full, 9999px);
        font-size: 0.8125rem;
        font-weight: 600;
        color: var(--color-error, #dc2626);
        padding-block: 0.35rem;
        padding-inline: 1rem;
        cursor: pointer;
        font-family: inherit;
        transition: background-color 0.2s;
      }
      .acc-book__cancel-btn:hover:not(:disabled) {
        background: #fef2f2;
      }
      .acc-book__cancel-btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
    `,
  ],
})
export class AccountBookingsComponent implements OnInit {
  private readonly bookingsService = inject(AccountBookingsService);
  private readonly langService = inject(LanguageToggleService);

  readonly lang = this.langService.current;
  readonly loading = signal(true);
  readonly items = signal<BookingItem[]>([]);
  readonly activeTab = signal<'upcoming' | 'past'>('upcoming');
  readonly cancellingId = signal<string | null>(null);

  ngOnInit(): void {
    this.loadBookings();
  }

  switchTab(tab: 'upcoming' | 'past'): void {
    if (this.activeTab() === tab) return;
    this.activeTab.set(tab);
    this.loadBookings();
  }

  private loadBookings(): void {
    this.loading.set(true);
    this.bookingsService.getBookings(this.activeTab()).subscribe({
      next: (data: BookingItem[]) => {
        this.items.set(data ?? []);
        this.loading.set(false);
      },
      error: () => {
        this.items.set([]);
        this.loading.set(false);
      },
    });
  }

  cancelBooking(booking: BookingItem): void {
    const confirmText = window.confirm(
      `Cancel booking for "${this.lang() === 'ar' ? booking.serviceNameAr : booking.serviceNameEn}"?`,
    );
    if (!confirmText) return;

    this.cancellingId.set(booking.id);
    this.bookingsService.cancelBooking(booking.id).subscribe({
      next: () => {
        this.items.update((prev) => prev.filter((b) => b.id !== booking.id));
        this.cancellingId.set(null);
      },
      error: () => {
        this.cancellingId.set(null);
      },
    });
  }

  statusClass(status: BookingItem['status']): string {
    switch (status) {
      case 'pending':    return 'acc-book__status-badge acc-book__status--pending';
      case 'confirmed':  return 'acc-book__status-badge acc-book__status--confirmed';
      case 'completed':  return 'acc-book__status-badge acc-book__status--completed';
      case 'cancelled':  return 'acc-book__status-badge acc-book__status--cancelled';
      case 'no_show':    return 'acc-book__status-badge acc-book__status--no-show';
      default:           return 'acc-book__status-badge acc-book__status--pending';
    }
  }

  statusLabel(status: BookingItem['status']): string {
    const map: Record<string, string> = {
      pending:   'account.booking_status_pending',
      confirmed: 'account.booking_status_confirmed',
      completed: 'account.booking_status_completed',
      cancelled: 'account.booking_status_cancelled',
      no_show:   'account.booking_status_no_show',
    };
    return map[status] ?? 'account.booking_status_pending';
  }
}
