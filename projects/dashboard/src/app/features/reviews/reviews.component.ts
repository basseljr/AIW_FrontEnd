import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

import { LanguageToggleService } from '@shared/i18n';
import { ReviewsService } from '../../core/services/reviews.service';
import {
  Review,
  ReviewListQuery,
  ReviewListResult,
  ReviewStatus,
  ReviewSummary,
} from '../../core/models/review.model';

const PAGE_SIZE = 20;
const STARS = [1, 2, 3, 4, 5];
const STATUSES: ReviewStatus[] = ['pending', 'approved', 'hidden', 'flagged'];

@Component({
  selector: 'db-reviews',
  standalone: true,
  imports: [FormsModule, TranslateModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="db-rev">
      <header class="db-rev__header">
        <h1 class="db-rev__title">{{ 'reviews_page.title' | translate }}</h1>
        <p class="db-rev__subtitle">{{ 'reviews_page.subtitle' | translate }}</p>
      </header>

      <!-- Summary Cards -->
      <div class="db-rev__cards">
        <div class="db-rev__card">
          <p class="db-rev__card-label">{{ 'reviews_page.avg_rating' | translate }}</p>
          <div class="db-rev__card-value-row">
            <p class="db-rev__card-value">{{ formatRating(summary().averageRating) }}</p>
            <div class="db-rev__stars" aria-hidden="true">
              @for (n of stars; track n) {
                <span
                  class="db-rev__star"
                  [class.db-rev__star--filled]="n <= roundedAvg()"
                >&#9733;</span>
              }
            </div>
          </div>
        </div>
        <div class="db-rev__card">
          <p class="db-rev__card-label">{{ 'reviews_page.total_reviews' | translate }}</p>
          <p class="db-rev__card-value">{{ summary().totalReviews }}</p>
        </div>
        <div class="db-rev__card">
          <p class="db-rev__card-label">{{ 'reviews_page.five_star_count' | translate }}</p>
          <p class="db-rev__card-value">{{ summary().fiveStarCount }}</p>
        </div>
        <div class="db-rev__card">
          <p class="db-rev__card-label">{{ 'reviews_page.one_star_count' | translate }}</p>
          <p class="db-rev__card-value">{{ summary().oneStarCount }}</p>
        </div>
      </div>

      <!-- Filters -->
      <div class="db-rev__filters">
        <div class="db-rev__filter">
          <label class="db-rev__filter-label" for="rev-rating">
            {{ 'reviews_page.filter_rating' | translate }}
          </label>
          <select
            id="rev-rating"
            class="db-rev__select"
            [ngModel]="ratingFilter()"
            (ngModelChange)="onRatingChange($event)"
          >
            <option [ngValue]="null">{{ 'reviews_page.filter_all' | translate }}</option>
            @for (n of stars; track n) {
              <option [ngValue]="n">{{ n }}</option>
            }
          </select>
        </div>
        <div class="db-rev__filter">
          <label class="db-rev__filter-label" for="rev-status">
            {{ 'reviews_page.filter_status' | translate }}
          </label>
          <select
            id="rev-status"
            class="db-rev__select"
            [ngModel]="statusFilter()"
            (ngModelChange)="onStatusChange($event)"
          >
            <option value="">{{ 'reviews_page.filter_all' | translate }}</option>
            @for (s of statuses; track s) {
              <option [value]="s">{{ ('reviews_page.status_' + s) | translate }}</option>
            }
          </select>
        </div>
        <div class="db-rev__filter">
          <label class="db-rev__filter-label" for="rev-from">
            {{ 'reviews_page.filter_from' | translate }}
          </label>
          <input
            id="rev-from"
            class="db-rev__input"
            type="date"
            [ngModel]="fromDate()"
            (ngModelChange)="onFromChange($event)"
          />
        </div>
        <div class="db-rev__filter">
          <label class="db-rev__filter-label" for="rev-to">
            {{ 'reviews_page.filter_to' | translate }}
          </label>
          <input
            id="rev-to"
            class="db-rev__input"
            type="date"
            [ngModel]="toDate()"
            (ngModelChange)="onToChange($event)"
          />
        </div>
      </div>

      <!-- Table -->
      <div class="db-rev__table-wrap">
        <table class="db-rev__table" role="table">
          <thead class="db-rev__thead">
            <tr>
              <th class="db-rev__th" scope="col">{{ 'reviews_page.col_customer' | translate }}</th>
              <th class="db-rev__th" scope="col">{{ 'reviews_page.col_product' | translate }}</th>
              <th class="db-rev__th" scope="col">{{ 'reviews_page.col_rating' | translate }}</th>
              <th class="db-rev__th db-rev__th--wide" scope="col">{{ 'reviews_page.col_comment' | translate }}</th>
              <th class="db-rev__th" scope="col">{{ 'reviews_page.col_date' | translate }}</th>
              <th class="db-rev__th" scope="col">{{ 'reviews_page.col_status' | translate }}</th>
              <th class="db-rev__th db-rev__th--actions" scope="col">
                <span class="db-rev__sr">{{ 'reviews_page.col_actions' | translate }}</span>
              </th>
            </tr>
          </thead>
          <tbody class="db-rev__tbody">
            @if (!loading() && items().length === 0) {
              <tr>
                <td class="db-rev__td db-rev__td--empty" colspan="7">
                  {{ 'reviews_page.empty_state' | translate }}
                </td>
              </tr>
            }
            @for (review of items(); track review.id) {
              <tr class="db-rev__row">
                <td class="db-rev__td">
                  <span class="db-rev__customer">{{ review.customerName || '—' }}</span>
                </td>
                <td class="db-rev__td">
                  <span class="db-rev__product">{{ productName(review) }}</span>
                </td>
                <td class="db-rev__td">
                  <div class="db-rev__stars" aria-hidden="true">
                    @for (n of stars; track n) {
                      <span
                        class="db-rev__star db-rev__star--sm"
                        [class.db-rev__star--filled]="n <= review.rating"
                      >&#9733;</span>
                    }
                  </div>
                  <span class="db-rev__sr">{{ review.rating }} / 5</span>
                </td>
                <td class="db-rev__td">
                  <div class="db-rev__comment">
                    @if (expanded().has(review.id)) {
                      <p class="db-rev__comment-text">{{ review.text }}</p>
                      <button
                        type="button"
                        class="db-rev__toggle-btn"
                        (click)="toggleExpand(review.id)"
                      >
                        {{ 'reviews_page.show_less' | translate }}
                      </button>
                    } @else {
                      <p class="db-rev__comment-text">{{ truncate(review.text) }}</p>
                      @if (needsTruncation(review.text)) {
                        <button
                          type="button"
                          class="db-rev__toggle-btn"
                          (click)="toggleExpand(review.id)"
                        >
                          {{ 'reviews_page.show_more' | translate }}
                        </button>
                      }
                    }
                  </div>
                </td>
                <td class="db-rev__td">
                  <span class="db-rev__date">{{ formatDate(review.createdAt) }}</span>
                </td>
                <td class="db-rev__td">
                  <span class="db-rev__badge" [attr.data-status]="review.status">
                    {{ ('reviews_page.status_' + review.status) | translate }}
                  </span>
                </td>
                <td class="db-rev__td db-rev__td--actions">
                  <div class="db-rev__actions">
                    <button
                      type="button"
                      class="db-rev__action db-rev__action--publish"
                      (click)="updateStatus(review, 'approved')"
                      [disabled]="busyId() === review.id"
                    >
                      {{ 'reviews_page.action_publish' | translate }}
                    </button>
                    <button
                      type="button"
                      class="db-rev__action db-rev__action--hide"
                      (click)="updateStatus(review, 'hidden')"
                      [disabled]="busyId() === review.id"
                    >
                      {{ 'reviews_page.action_hide' | translate }}
                    </button>
                    <button
                      type="button"
                      class="db-rev__action db-rev__action--flag"
                      (click)="updateStatus(review, 'flagged')"
                      [disabled]="busyId() === review.id"
                    >
                      {{ 'reviews_page.action_flag' | translate }}
                    </button>
                    <button
                      type="button"
                      class="db-rev__action db-rev__action--reply"
                      (click)="openReply(review)"
                    >
                      {{ 'reviews_page.action_reply' | translate }}
                    </button>
                  </div>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="db-rev__pagination">
        <button
          type="button"
          class="db-rev__page-btn"
          [disabled]="page() <= 1 || loading()"
          (click)="changePage(page() - 1)"
        >
          {{ 'reviews_page.prev_page' | translate }}
        </button>
        <span class="db-rev__page-info">
          {{ 'reviews_page.page_indicator' | translate: { current: page(), total: totalPages() } }}
        </span>
        <button
          type="button"
          class="db-rev__page-btn"
          [disabled]="page() >= totalPages() || loading()"
          (click)="changePage(page() + 1)"
        >
          {{ 'reviews_page.next_page' | translate }}
        </button>
      </div>

      <!-- Reply Dialog -->
      @if (replyTarget()) {
        <div class="db-rev__dialog-scrim" (click)="closeReply()" aria-hidden="true"></div>
        <div
          class="db-rev__dialog"
          role="dialog"
          [attr.aria-label]="'reviews_page.reply_title' | translate"
        >
          <h2 class="db-rev__dialog-title">{{ 'reviews_page.reply_title' | translate }}</h2>
          <textarea
            class="db-rev__dialog-text"
            rows="5"
            maxlength="1000"
            [ngModel]="replyText()"
            (ngModelChange)="replyText.set($event)"
            [placeholder]="'reviews_page.reply_placeholder' | translate"
          ></textarea>
          <div class="db-rev__dialog-actions">
            <button
              type="button"
              class="db-rev__dialog-cancel"
              (click)="closeReply()"
              [disabled]="replySaving()"
            >
              {{ 'reviews_page.cancel_btn' | translate }}
            </button>
            <button
              type="button"
              class="db-rev__dialog-save"
              (click)="submitReply()"
              [disabled]="!replyText().trim() || replySaving()"
            >
              {{ 'reviews_page.reply_save' | translate }}
            </button>
          </div>
        </div>
      }
    </div>
  `,
  styles: [
    `
      :host { display: block; padding: 1.5rem; }

      .db-rev__header { margin-block-end: 1.5rem; }
      .db-rev__title {
        font-size: 1.5rem;
        font-weight: 700;
        color: var(--text);
        margin: 0 0 0.25rem 0;
      }
      .db-rev__subtitle {
        font-size: 0.875rem;
        color: var(--text-muted);
        margin: 0;
      }

      .db-rev__cards {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
        gap: 1rem;
        margin-block-end: 1.5rem;
      }
      .db-rev__card {
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: var(--radius-card);
        padding: 1rem;
      }
      .db-rev__card-label {
        font-size: 0.75rem;
        font-weight: 600;
        color: var(--text-subtle);
        text-transform: uppercase;
        letter-spacing: 0.06em;
        margin: 0 0 0.5rem 0;
      }
      .db-rev__card-value {
        font-size: 1.5rem;
        font-weight: 700;
        color: var(--text);
        margin: 0;
        line-height: 1.1;
      }
      .db-rev__card-value-row {
        display: flex;
        align-items: center;
        gap: 0.625rem;
        flex-wrap: wrap;
      }

      .db-rev__stars { display: inline-flex; gap: 0.125rem; }
      .db-rev__star {
        color: var(--border);
        font-size: 1rem;
        line-height: 1;
      }
      .db-rev__star--sm { font-size: 0.875rem; }
      .db-rev__star--filled { color: var(--accent); }

      .db-rev__filters {
        display: flex;
        gap: 0.75rem;
        flex-wrap: wrap;
        margin-block-end: 1rem;
      }
      .db-rev__filter {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
      }
      .db-rev__filter-label {
        font-size: 0.75rem;
        font-weight: 600;
        color: var(--text-subtle);
        text-transform: uppercase;
        letter-spacing: 0.05em;
      }
      .db-rev__select,
      .db-rev__input {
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
        min-inline-size: 160px;
        transition: border-color var(--motion-base) ease;
      }
      .db-rev__select:focus,
      .db-rev__input:focus {
        border-color: var(--accent);
        box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 15%, transparent);
      }

      .db-rev__table-wrap {
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: var(--radius-card);
        overflow-x: auto;
      }
      .db-rev__table {
        inline-size: 100%;
        border-collapse: collapse;
        font-size: 0.875rem;
      }
      .db-rev__thead { background: var(--surface-alt); }
      .db-rev__th {
        text-align: start;
        padding-block: 0.625rem;
        padding-inline: 0.875rem;
        font-size: 0.75rem;
        font-weight: 600;
        color: var(--text-subtle);
        text-transform: uppercase;
        letter-spacing: 0.05em;
        border-block-end: 1px solid var(--border);
        white-space: nowrap;
      }
      .db-rev__th--wide { min-inline-size: 260px; }
      .db-rev__th--actions { text-align: end; }

      .db-rev__row { border-block-end: 1px solid var(--border); }
      .db-rev__row:last-child { border-block-end: none; }
      .db-rev__td {
        padding-block: 0.75rem;
        padding-inline: 0.875rem;
        color: var(--text);
        vertical-align: top;
      }
      .db-rev__td--empty {
        text-align: center;
        color: var(--text-muted);
        padding-block: 2rem;
      }
      .db-rev__td--actions { text-align: end; }

      .db-rev__customer { font-weight: 500; color: var(--text); }
      .db-rev__product { color: var(--text-muted); }
      .db-rev__date { color: var(--text-muted); white-space: nowrap; }

      .db-rev__comment-text {
        margin: 0;
        color: var(--text);
        line-height: 1.5;
        white-space: pre-wrap;
      }
      .db-rev__toggle-btn {
        margin-block-start: 0.25rem;
        background: none;
        border: none;
        color: var(--accent);
        cursor: pointer;
        font-size: 0.8125rem;
        font-weight: 600;
        padding: 0;
      }
      .db-rev__toggle-btn:hover { text-decoration: underline; }

      .db-rev__badge {
        display: inline-block;
        padding-block: 0.125rem;
        padding-inline: 0.5rem;
        border-radius: var(--radius-control);
        font-size: 0.75rem;
        font-weight: 600;
        text-transform: capitalize;
      }
      .db-rev__badge[data-status='approved'] {
        background: color-mix(in srgb, var(--success) 18%, transparent);
        color: var(--success);
      }
      .db-rev__badge[data-status='pending'] {
        background: color-mix(in srgb, var(--warning) 18%, transparent);
        color: var(--warning);
      }
      .db-rev__badge[data-status='hidden'] {
        background: color-mix(in srgb, var(--text-muted) 15%, transparent);
        color: var(--text-muted);
      }
      .db-rev__badge[data-status='flagged'],
      .db-rev__badge[data-status='rejected'] {
        background: color-mix(in srgb, var(--danger) 18%, transparent);
        color: var(--danger);
      }

      .db-rev__actions {
        display: inline-flex;
        gap: 0.375rem;
        flex-wrap: wrap;
        justify-content: flex-end;
      }
      .db-rev__action {
        font-family: inherit;
        font-size: 0.75rem;
        font-weight: 600;
        padding-block: 0.375rem;
        padding-inline: 0.625rem;
        border-radius: var(--radius-control);
        border: 1px solid var(--border);
        background: var(--surface);
        color: var(--text-muted);
        cursor: pointer;
        transition: background-color var(--motion-base) ease, color var(--motion-base) ease;
      }
      .db-rev__action:disabled { opacity: 0.5; cursor: not-allowed; }
      .db-rev__action--publish:hover:not(:disabled) {
        background: color-mix(in srgb, var(--success) 12%, transparent);
        color: var(--success);
        border-color: color-mix(in srgb, var(--success) 35%, transparent);
      }
      .db-rev__action--hide:hover:not(:disabled) {
        background: var(--surface-alt);
        color: var(--text);
      }
      .db-rev__action--flag:hover:not(:disabled) {
        background: color-mix(in srgb, var(--danger) 12%, transparent);
        color: var(--danger);
        border-color: color-mix(in srgb, var(--danger) 35%, transparent);
      }
      .db-rev__action--reply {
        background: var(--accent);
        color: var(--on-accent);
        border-color: var(--accent);
      }
      .db-rev__action--reply:hover:not(:disabled) { background: var(--accent-hover); }

      .db-rev__pagination {
        display: flex;
        gap: 0.75rem;
        align-items: center;
        justify-content: flex-end;
        margin-block-start: 1rem;
      }
      .db-rev__page-info {
        font-size: 0.8125rem;
        color: var(--text-muted);
      }
      .db-rev__page-btn {
        font-family: inherit;
        font-size: 0.8125rem;
        font-weight: 600;
        padding-block: 0.4375rem;
        padding-inline: 0.875rem;
        border-radius: var(--radius-control);
        border: 1px solid var(--border);
        background: var(--surface);
        color: var(--text);
        cursor: pointer;
      }
      .db-rev__page-btn:hover:not(:disabled) { background: var(--surface-alt); }
      .db-rev__page-btn:disabled { opacity: 0.5; cursor: not-allowed; }

      .db-rev__dialog-scrim {
        position: fixed;
        inset: 0;
        background: var(--overlay-scrim);
        z-index: 200;
      }
      .db-rev__dialog {
        position: fixed;
        inset-block-start: 50%;
        inset-inline-start: 50%;
        transform: translate(-50%, -50%);
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: var(--radius-card);
        padding: 1.25rem;
        inline-size: min(560px, 92vw);
        z-index: 201;
        box-shadow: 0 24px 60px rgba(15, 23, 42, 0.25);
      }
      [dir='rtl'] .db-rev__dialog { transform: translate(50%, -50%); }
      .db-rev__dialog-title {
        margin: 0 0 0.875rem 0;
        font-size: 1.0625rem;
        font-weight: 700;
        color: var(--text);
      }
      .db-rev__dialog-text {
        inline-size: 100%;
        min-block-size: 7.5rem;
        font-family: inherit;
        font-size: 0.875rem;
        padding: 0.75rem;
        border: 1px solid var(--border);
        border-radius: var(--radius-control);
        background: var(--surface);
        color: var(--text);
        outline: none;
        resize: vertical;
        box-sizing: border-box;
      }
      .db-rev__dialog-text:focus { border-color: var(--accent); }

      .db-rev__dialog-actions {
        display: flex;
        gap: 0.5rem;
        justify-content: flex-end;
        margin-block-start: 1rem;
      }
      .db-rev__dialog-cancel,
      .db-rev__dialog-save {
        font-family: inherit;
        font-size: 0.875rem;
        font-weight: 600;
        padding-block: 0.5rem;
        padding-inline: 1rem;
        border-radius: var(--radius-control);
        cursor: pointer;
        border: 1px solid var(--border);
      }
      .db-rev__dialog-cancel { background: var(--surface); color: var(--text); }
      .db-rev__dialog-cancel:hover:not(:disabled) { background: var(--surface-alt); }
      .db-rev__dialog-save {
        background: var(--accent);
        color: var(--on-accent);
        border-color: var(--accent);
      }
      .db-rev__dialog-save:hover:not(:disabled) { background: var(--accent-hover); }
      .db-rev__dialog-cancel:disabled,
      .db-rev__dialog-save:disabled { opacity: 0.5; cursor: not-allowed; }

      .db-rev__sr {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
      }
    `,
  ],
})
export class ReviewsComponent implements OnInit {
  private readonly reviewsService = inject(ReviewsService);
  private readonly langToggle = inject(LanguageToggleService);

  readonly stars = STARS;
  readonly statuses = STATUSES;

  readonly loading = signal(false);
  readonly items = signal<Review[]>([]);
  readonly totalCount = signal(0);
  readonly page = signal(1);
  readonly summary = signal<ReviewSummary>({
    averageRating: 0,
    totalReviews: 0,
    fiveStarCount: 0,
    oneStarCount: 0,
  });

  readonly ratingFilter = signal<number | null>(null);
  readonly statusFilter = signal<ReviewStatus | ''>('');
  readonly fromDate = signal<string | null>(null);
  readonly toDate = signal<string | null>(null);

  readonly expanded = signal<Set<string>>(new Set<string>());
  readonly busyId = signal<string | null>(null);

  readonly replyTarget = signal<Review | null>(null);
  readonly replyText = signal('');
  readonly replySaving = signal(false);

  readonly roundedAvg = () => Math.round(this.summary().averageRating);
  readonly totalPages = () => Math.max(1, Math.ceil(this.totalCount() / PAGE_SIZE));

  ngOnInit(): void {
    this.loadReviews();
    this.loadSummary();
  }

  loadReviews(): void {
    this.loading.set(true);
    const query: ReviewListQuery = {
      status: this.statusFilter() || undefined,
      rating: this.ratingFilter(),
      fromDate: this.fromDate() ? new Date(this.fromDate()!).toISOString() : null,
      toDate: this.toDate() ? this.toEndOfDayIso(this.toDate()!) : null,
      page: this.page(),
      pageSize: PAGE_SIZE,
    };

    this.reviewsService.getReviews(query).subscribe({
      next: (result: ReviewListResult) => {
        this.items.set(result.items ?? []);
        this.totalCount.set(result.totalCount ?? 0);
        this.loading.set(false);
      },
      error: () => {
        this.items.set([]);
        this.totalCount.set(0);
        this.loading.set(false);
      },
    });
  }

  loadSummary(): void {
    this.reviewsService.getSummary().subscribe({
      next: (summary) => this.summary.set(summary),
      error: () => {
        // keep defaults on error
      },
    });
  }

  onRatingChange(rating: number | null): void {
    this.ratingFilter.set(rating);
    this.page.set(1);
    this.loadReviews();
  }

  onStatusChange(status: ReviewStatus | ''): void {
    this.statusFilter.set(status);
    this.page.set(1);
    this.loadReviews();
  }

  onFromChange(value: string | null): void {
    this.fromDate.set(value || null);
    this.page.set(1);
    this.loadReviews();
  }

  onToChange(value: string | null): void {
    this.toDate.set(value || null);
    this.page.set(1);
    this.loadReviews();
  }

  changePage(next: number): void {
    if (next < 1 || next > this.totalPages()) return;
    this.page.set(next);
    this.loadReviews();
  }

  updateStatus(review: Review, status: ReviewStatus): void {
    this.busyId.set(review.id);
    this.reviewsService.updateStatus(review.id, status).subscribe({
      next: (updated) => {
        this.applyReviewUpdate(updated);
        this.busyId.set(null);
        this.loadSummary();
      },
      error: () => {
        this.busyId.set(null);
      },
    });
  }

  openReply(review: Review): void {
    this.replyTarget.set(review);
    this.replyText.set(review.tenantResponse ?? '');
  }

  closeReply(): void {
    if (this.replySaving()) return;
    this.replyTarget.set(null);
    this.replyText.set('');
  }

  submitReply(): void {
    const target = this.replyTarget();
    const text = this.replyText().trim();
    if (!target || !text) return;

    this.replySaving.set(true);
    this.reviewsService.reply(target.id, text).subscribe({
      next: (updated) => {
        this.applyReviewUpdate(updated);
        this.replySaving.set(false);
        this.replyTarget.set(null);
        this.replyText.set('');
      },
      error: () => {
        this.replySaving.set(false);
      },
    });
  }

  toggleExpand(reviewId: string): void {
    const next = new Set(this.expanded());
    if (next.has(reviewId)) {
      next.delete(reviewId);
    } else {
      next.add(reviewId);
    }
    this.expanded.set(next);
  }

  productName(review: Review): string {
    const lang = this.langToggle.current();
    if (lang === 'ar') {
      return review.productNameAr || review.productNameEn || '';
    }
    return review.productNameEn || review.productNameAr || '';
  }

  truncate(text: string | null): string {
    if (!text) return '';
    return text.length > 140 ? text.substring(0, 140) + '…' : text;
  }

  needsTruncation(text: string | null): boolean {
    return !!text && text.length > 140;
  }

  formatRating(value: number): string {
    return (Math.round(value * 10) / 10).toFixed(1);
  }

  formatDate(iso: string): string {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleDateString(this.langToggle.current() === 'ar' ? 'ar' : 'en', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  private applyReviewUpdate(updated: Review): void {
    this.items.set(this.items().map((r) => (r.id === updated.id ? updated : r)));
  }

  private toEndOfDayIso(date: string): string {
    const d = new Date(date);
    d.setHours(23, 59, 59, 999);
    return d.toISOString();
  }
}
