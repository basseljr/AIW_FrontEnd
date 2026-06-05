import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { BillingService } from '../../core/services/billing.service';
import { BillingInvoice } from '../../core/models/billing.model';

type StatusFilter = 'all' | 'paid' | 'pending' | 'overdue';

@Component({
  selector: 'db-invoices',
  standalone: true,
  imports: [TranslateModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="db-inv">
      <header class="db-inv__header">
        <h1 class="db-inv__title">{{ 'invoices_page.title' | translate }}</h1>
      </header>

      <!-- Summary Cards -->
      @if (loading()) {
        <div class="db-inv__summary-row">
          @for (_ of [1,2,3]; track $index) {
            <div class="db-inv__summary-card">
              <span class="db-inv__sk db-inv__sk--card-label"></span>
              <span class="db-inv__sk db-inv__sk--card-value"></span>
            </div>
          }
        </div>
      } @else if (!error()) {
        <div class="db-inv__summary-row">
          <div class="db-inv__summary-card">
            <span class="db-inv__summary-label">{{ 'invoices_page.summary_total_paid' | translate }}</span>
            <span class="db-inv__summary-value db-inv__summary-value--paid">
              {{ totalPaid().toFixed(3) }} {{ 'invoices_page.currency' | translate }}
            </span>
          </div>
          <div class="db-inv__summary-card">
            <span class="db-inv__summary-label">{{ 'invoices_page.summary_outstanding' | translate }}</span>
            <span class="db-inv__summary-value db-inv__summary-value--outstanding">
              {{ outstanding().toFixed(3) }} {{ 'invoices_page.currency' | translate }}
            </span>
          </div>
          <div class="db-inv__summary-card">
            <span class="db-inv__summary-label">{{ 'invoices_page.summary_next_due' | translate }}</span>
            <span class="db-inv__summary-value">{{ nextDueDate() }}</span>
          </div>
        </div>
      }

      <!-- Invoices Table Card -->
      <div class="db-inv__table-card">
        <div class="db-inv__table-card-header">
          <h2 class="db-inv__section-title">{{ 'invoices_page.table_heading' | translate }}</h2>

          @if (!loading() && !error()) {
            <!-- Filter Buttons -->
            <div class="db-inv__filters" role="group" [attr.aria-label]="'invoices_page.filter_label' | translate">
              @for (f of filters; track f.key) {
                <button
                  class="db-inv__filter-btn"
                  [class.db-inv__filter-btn--active]="activeFilter() === f.key"
                  type="button"
                  (click)="setFilter(f.key)"
                >
                  {{ f.labelKey | translate }}
                </button>
              }
            </div>
          }
        </div>

        @if (loading()) {
          <div class="db-inv__inv-sk">
            @for (_ of [1,2,3,4]; track $index) {
              <div class="db-inv__inv-sk-row">
                <span class="db-inv__sk db-inv__sk--invnum"></span>
                <span class="db-inv__sk db-inv__sk--invperiod"></span>
                <span class="db-inv__sk db-inv__sk--invamt"></span>
                <span class="db-inv__sk db-inv__sk--invstat"></span>
                <span class="db-inv__sk db-inv__sk--invdate"></span>
              </div>
            }
          </div>
        } @else if (error()) {
          <div class="db-inv__inline-error" role="alert">
            {{ 'invoices_page.load_error' | translate }}
            <button class="db-inv__retry-sm" type="button" (click)="loadInvoices()">
              {{ 'common.retry' | translate }}
            </button>
          </div>
        } @else if (filteredInvoices().length === 0) {
          <div class="db-inv__empty" role="status">
            @if (activeFilter() === 'all') {
              {{ 'invoices_page.empty_all' | translate }}
            } @else {
              {{ 'invoices_page.empty_filtered' | translate }}
            }
          </div>
        } @else {
          <div class="db-inv__table-wrap">
            <table class="db-inv__table" role="table">
              <thead class="db-inv__thead">
                <tr>
                  <th class="db-inv__th" scope="col">{{ 'invoices_page.col_invoice' | translate }}</th>
                  <th class="db-inv__th" scope="col">{{ 'invoices_page.col_period' | translate }}</th>
                  <th class="db-inv__th db-inv__th--num" scope="col">{{ 'invoices_page.col_amount' | translate }}</th>
                  <th class="db-inv__th" scope="col">{{ 'invoices_page.col_status' | translate }}</th>
                  <th class="db-inv__th" scope="col">{{ 'invoices_page.col_due_date' | translate }}</th>
                  <th class="db-inv__th db-inv__th--actions" scope="col">
                    <span class="db-inv__sr">{{ 'invoices_page.col_download' | translate }}</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                @for (inv of filteredInvoices(); track inv.id) {
                  <tr class="db-inv__row">
                    <td class="db-inv__td db-inv__td--code">{{ inv.invoiceNumber }}</td>
                    <td class="db-inv__td">{{ formatPeriod(inv.periodStart, inv.periodEnd) }}</td>
                    <td class="db-inv__td db-inv__td--num">{{ inv.total.toFixed(3) }} {{ inv.currency }}</td>
                    <td class="db-inv__td">
                      <span
                        class="db-inv__status-badge"
                        [class]="'db-inv__status-badge--' + inv.status"
                      >
                        {{ translateInvoiceStatus(inv.status) }}
                      </span>
                    </td>
                    <td class="db-inv__td db-inv__td--date">{{ formatDate(inv.dueDate) }}</td>
                    <td class="db-inv__td db-inv__td--actions">
                      @if (inv.pdfUrl) {
                        <a
                          class="db-inv__download"
                          [href]="inv.pdfUrl"
                          target="_blank"
                          rel="noopener noreferrer"
                        >{{ 'invoices_page.download_pdf' | translate }}</a>
                      } @else {
                        <span class="db-inv__no-pdf">—</span>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .db-inv {
      padding-block: var(--space-xl, 2rem);
      padding-inline: var(--space-xl, 2rem);
      max-inline-size: 960px;
    }

    .db-inv__header { margin-block-end: 1.5rem; }

    .db-inv__title {
      font-size: 1.375rem;
      font-weight: 700;
      color: var(--text);
      margin: 0;
    }

    /* ── Summary Cards ── */
    .db-inv__summary-row {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1rem;
      margin-block-end: 1.5rem;
    }

    .db-inv__summary-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-card);
      padding-block: 1.125rem;
      padding-inline: 1.25rem;
      display: flex;
      flex-direction: column;
      gap: 0.375rem;
    }

    .db-inv__summary-label {
      font-size: 0.6875rem;
      font-weight: 700;
      color: var(--text-subtle);
      text-transform: uppercase;
      letter-spacing: 0.06em;
    }

    .db-inv__summary-value {
      font-size: 1.375rem;
      font-weight: 700;
      color: var(--text);
      font-variant-numeric: tabular-nums;
    }

    .db-inv__summary-value--paid { color: var(--success); }
    .db-inv__summary-value--outstanding { color: var(--warning); }

    /* ── Table Card ── */
    .db-inv__table-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-card);
      padding: 1.375rem;
    }

    .db-inv__table-card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 0.75rem;
      margin-block-end: 1.125rem;
    }

    .db-inv__section-title {
      font-size: 0.9375rem;
      font-weight: 600;
      color: var(--text);
      margin: 0;
    }

    /* ── Filter Buttons ── */
    .db-inv__filters {
      display: flex;
      gap: 0.375rem;
      flex-wrap: wrap;
    }

    .db-inv__filter-btn {
      padding-block: 0.3125rem;
      padding-inline: 0.75rem;
      font-size: 0.8125rem;
      font-family: inherit;
      font-weight: 500;
      background: transparent;
      color: var(--text-muted);
      border: 1px solid var(--border);
      border-radius: var(--radius-control);
      cursor: pointer;
      transition: background var(--motion-fast, 120ms) ease,
                  color var(--motion-fast, 120ms) ease,
                  border-color var(--motion-fast, 120ms) ease;
    }

    .db-inv__filter-btn:hover {
      background: var(--surface-alt);
      color: var(--text);
    }

    .db-inv__filter-btn--active {
      background: color-mix(in srgb, var(--accent) 12%, transparent);
      color: var(--accent);
      border-color: color-mix(in srgb, var(--accent) 30%, transparent);
      font-weight: 600;
    }

    /* ── Skeletons ── */
    .db-inv__sk {
      display: block;
      border-radius: 4px;
      background: linear-gradient(90deg, var(--border) 25%, var(--surface-alt) 50%, var(--border) 75%);
      background-size: 200% 100%;
      animation: db-inv-shimmer 1.4s infinite;
    }

    .db-inv__sk--card-label { block-size: 11px; inline-size: 80px; border-radius: 2px; }
    .db-inv__sk--card-value { block-size: 28px; inline-size: 120px; margin-block-start: 0.25rem; }
    .db-inv__sk--invnum    { block-size: 14px; inline-size: 100px; }
    .db-inv__sk--invperiod { block-size: 14px; inline-size: 140px; }
    .db-inv__sk--invamt    { block-size: 14px; inline-size: 80px; }
    .db-inv__sk--invstat   { block-size: 20px; inline-size: 60px; border-radius: 999px; }
    .db-inv__sk--invdate   { block-size: 14px; inline-size: 90px; }

    @keyframes db-inv-shimmer {
      0%   { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }

    .db-inv__inv-sk { display: flex; flex-direction: column; gap: 0.75rem; }
    .db-inv__inv-sk-row { display: flex; align-items: center; gap: 1.25rem; padding-block: 0.375rem; }

    /* ── Error / Empty ── */
    .db-inv__inline-error {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.75rem 1rem;
      background: color-mix(in srgb, var(--error) 8%, transparent);
      border-radius: var(--radius-control);
      color: var(--error);
      font-size: 0.875rem;
    }

    .db-inv__retry-sm {
      padding-block: 0.25rem;
      padding-inline: 0.5rem;
      font-size: 0.75rem;
      font-family: inherit;
      font-weight: 600;
      background: var(--accent);
      color: var(--on-accent);
      border: none;
      border-radius: var(--radius-control);
      cursor: pointer;
    }

    .db-inv__empty {
      padding-block: 3rem;
      text-align: center;
      color: var(--text-muted);
      font-size: 0.9375rem;
    }

    /* ── Table ── */
    .db-inv__table-wrap {
      overflow-x: auto;
      border-radius: var(--radius-card);
      border: 1px solid var(--border);
    }

    .db-inv__table {
      inline-size: 100%;
      min-inline-size: 600px;
      border-collapse: collapse;
      font-size: 0.875rem;
    }

    .db-inv__thead { background: var(--surface-alt); border-block-end: 1px solid var(--border); }

    .db-inv__th {
      padding-block: 0.625rem;
      padding-inline: 0.875rem;
      text-align: start;
      font-size: 0.6875rem;
      font-weight: 700;
      color: var(--text-subtle);
      text-transform: uppercase;
      letter-spacing: 0.06em;
      white-space: nowrap;
    }

    .db-inv__th--num { text-align: end; }
    .db-inv__th--actions { inline-size: 80px; }

    .db-inv__row { border-block-end: 1px solid var(--border); }
    .db-inv__row:last-child { border-block-end: none; }
    .db-inv__row:hover { background: var(--surface-alt); }

    .db-inv__td {
      padding-block: 0.75rem;
      padding-inline: 0.875rem;
      color: var(--text);
      vertical-align: middle;
    }

    .db-inv__td--code {
      font-family: monospace;
      font-size: 0.8125rem;
      color: var(--text-muted);
    }

    .db-inv__td--num { text-align: end; font-variant-numeric: tabular-nums; }
    .db-inv__td--date { color: var(--text-muted); font-size: 0.8125rem; font-variant-numeric: tabular-nums; }
    .db-inv__td--actions { text-align: end; }

    /* ── Status Badges ── */
    .db-inv__status-badge {
      display: inline-flex;
      align-items: center;
      padding-block: 0.1875rem;
      padding-inline: 0.5rem;
      border-radius: 999px;
      font-size: 0.6875rem;
      font-weight: 700;
      text-transform: capitalize;
      white-space: nowrap;
    }

    .db-inv__status-badge--paid {
      background: color-mix(in srgb, var(--success) 12%, transparent);
      color: var(--success);
    }

    .db-inv__status-badge--pending {
      background: color-mix(in srgb, var(--warning) 12%, transparent);
      color: var(--warning);
    }

    .db-inv__status-badge--overdue {
      background: color-mix(in srgb, var(--error) 10%, transparent);
      color: var(--error);
    }

    .db-inv__status-badge--void,
    .db-inv__status-badge--written_off {
      background: color-mix(in srgb, var(--text-subtle) 12%, transparent);
      color: var(--text-subtle);
    }

    /* ── Download Link ── */
    .db-inv__download {
      font-size: 0.8125rem;
      font-weight: 600;
      color: var(--accent);
      text-decoration: none;
    }

    .db-inv__download:hover { text-decoration: underline; }

    .db-inv__no-pdf { color: var(--text-muted); font-size: 0.875rem; }

    /* ── SR-only ── */
    .db-inv__sr {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      overflow: hidden;
      clip: rect(0,0,0,0);
      white-space: nowrap;
    }

    /* ── Responsive ── */
    @media (max-width: 640px) {
      .db-inv__summary-row { grid-template-columns: 1fr; }
      .db-inv__table-card-header { flex-direction: column; align-items: flex-start; }
    }
  `],
})
export class InvoicesComponent implements OnInit {
  private readonly billingService = inject(BillingService);
  private readonly translate = inject(TranslateService);

  readonly allInvoices = signal<BillingInvoice[]>([]);
  readonly loading = signal(true);
  readonly error = signal(false);
  readonly activeFilter = signal<StatusFilter>('all');

  readonly filters: { key: StatusFilter; labelKey: string }[] = [
    { key: 'all',     labelKey: 'invoices_page.filter_all' },
    { key: 'paid',    labelKey: 'invoices_page.filter_paid' },
    { key: 'pending', labelKey: 'invoices_page.filter_pending' },
    { key: 'overdue', labelKey: 'invoices_page.filter_overdue' },
  ];

  readonly filteredInvoices = computed<BillingInvoice[]>(() => {
    const filter = this.activeFilter();
    const all = this.allInvoices();
    if (filter === 'all') return all;
    return all.filter(inv => inv.status === filter);
  });

  readonly totalPaid = computed<number>(() =>
    this.allInvoices()
      .filter(inv => inv.status === 'paid')
      .reduce((sum, inv) => sum + inv.total, 0)
  );

  readonly outstanding = computed<number>(() =>
    this.allInvoices()
      .filter(inv => inv.status === 'pending' || inv.status === 'overdue')
      .reduce((sum, inv) => sum + inv.total, 0)
  );

  readonly nextDueDate = computed<string>(() => {
    const pending = this.allInvoices()
      .filter(inv => inv.status === 'pending')
      .map(inv => ({ inv, date: new Date(inv.dueDate).getTime() }))
      .sort((a, b) => a.date - b.date);
    if (pending.length === 0) return '—';
    return this.formatDate(pending[0].inv.dueDate);
  });

  ngOnInit(): void {
    this.loadInvoices();
  }

  loadInvoices(): void {
    this.loading.set(true);
    this.error.set(false);
    this.billingService.getInvoices().subscribe({
      next: (data) => {
        this.allInvoices.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(true);
        this.loading.set(false);
      },
    });
  }

  setFilter(filter: StatusFilter): void {
    this.activeFilter.set(filter);
  }

  translateInvoiceStatus(status: string): string {
    const key = `invoices_page.inv_status_${status.toLowerCase().replace(/-/g, '_')}`;
    const translated = this.translate.instant(key);
    return translated === key ? status : translated;
  }

  formatDate(value: string | null | undefined): string {
    if (!value) return '—';
    try { return new Date(value).toLocaleDateString(); } catch { return '—'; }
  }

  formatPeriod(start: string | null, end: string | null): string {
    if (!start) return '—';
    try {
      const s = new Date(start);
      return s.toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
    } catch { return '—'; }
  }
}
