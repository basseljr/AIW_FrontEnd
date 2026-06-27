import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { forkJoin } from 'rxjs';

import { CategoriesService } from '../../../core/services/categories.service';
import { MenuService } from '../../../core/services/menu.service';
import { MenuSchedulesService } from '../../../core/services/menu-schedules.service';
import {
  CreateScheduleRequest,
  MenuSchedule,
  ScheduleEntityType,
  ScheduleableEntity,
} from '../../../core/models/menu-schedule.model';

interface RuleForm {
  entityType: ScheduleEntityType;
  entityId: string;
  daysOfWeek: number[];
  startTime: string;
  endTime: string;
  isActive: boolean;
}

interface GridBlock {
  schedule: MenuSchedule;
  dayIndex: number;
  startCol: number;
  endCol: number;
}

const DAY_KEYS = [
  'menu_schedule_page.day_sun',
  'menu_schedule_page.day_mon',
  'menu_schedule_page.day_tue',
  'menu_schedule_page.day_wed',
  'menu_schedule_page.day_thu',
  'menu_schedule_page.day_fri',
  'menu_schedule_page.day_sat',
] as const;

function emptyForm(): RuleForm {
  return {
    entityType: 'item',
    entityId: '',
    daysOfWeek: [],
    startTime: '09:00',
    endTime: '17:00',
    isActive: true,
  };
}

function timeToHourFraction(time: string): number {
  if (!time) return 0;
  const parts = time.split(':');
  const h = Number(parts[0] ?? 0);
  const m = Number(parts[1] ?? 0);
  return h + m / 60;
}

@Component({
  selector: 'db-menu-schedule',
  standalone: true,
  imports: [FormsModule, TranslateModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="db-sched">
      <!-- Header -->
      <header class="db-sched__header">
        <div>
          <h1 class="db-sched__title">{{ 'menu_schedule_page.title' | translate }}</h1>
          <p class="db-sched__subtitle">{{ 'menu_schedule_page.subtitle' | translate }}</p>
        </div>
        <button class="db-sched__btn-primary" type="button" (click)="openAdd()">
          + {{ 'menu_schedule_page.add_rule_btn' | translate }}
        </button>
      </header>

      <!-- Weekly grid -->
      <section class="db-sched__panel" aria-labelledby="weekly-grid-title">
        <h2 id="weekly-grid-title" class="db-sched__panel-title">
          {{ 'menu_schedule_page.weekly_grid_title' | translate }}
        </h2>

        <div class="db-sched__grid-wrap">
          <div class="db-sched__grid" role="table" [attr.aria-label]="'menu_schedule_page.weekly_grid_title' | translate">
            <!-- Header row: hours -->
            <div class="db-sched__grid-corner" aria-hidden="true"></div>
            @for (h of hourMarks; track h) {
              <div class="db-sched__grid-hour" role="columnheader">{{ h }}</div>
            }

            <!-- Day rows -->
            @for (day of dayLabels; track $index; let dayIndex = $index) {
              <div class="db-sched__grid-day-label" role="rowheader">
                {{ day | translate }}
              </div>
              <div class="db-sched__grid-row" role="row">
                <!-- Hour grid lines -->
                @for (h of hourMarks; track h; let hi = $index) {
                  <div
                    class="db-sched__grid-cell"
                    [class.db-sched__grid-cell--hour]="hi % 6 === 0"
                  ></div>
                }
                <!-- Blocks overlayed -->
                @for (block of blocksForDay(dayIndex); track $index) {
                  <button
                    type="button"
                    class="db-sched__block"
                    [class.db-sched__block--category]="block.schedule.entityType === 'category'"
                    [class.db-sched__block--item]="block.schedule.entityType === 'item'"
                    [class.db-sched__block--inactive]="!block.schedule.isActive"
                    [style.inset-inline-start.%]="(block.startCol / 24) * 100"
                    [style.inline-size.%]="((block.endCol - block.startCol) / 24) * 100"
                    [attr.aria-label]="block.schedule.entityNameEn || ''"
                    (click)="scrollToRule(block.schedule.id)"
                  >
                    <span class="db-sched__block-label">
                      {{ block.schedule.entityNameEn || ('menu_schedule_page.entity_item' | translate) }}
                    </span>
                  </button>
                }
              </div>
            }
          </div>

          @if (rules().length === 0 && !loading()) {
            <p class="db-sched__grid-empty">{{ 'menu_schedule_page.empty_rules' | translate }}</p>
          }
        </div>
      </section>

      <!-- Rules table -->
      <section class="db-sched__panel" aria-labelledby="rules-list-title">
        <h2 id="rules-list-title" class="db-sched__panel-title">
          {{ 'menu_schedule_page.rules_list_title' | translate }}
        </h2>

        <div class="db-sched__table-wrap">
          <table class="db-sched__table">
            <thead>
              <tr>
                <th scope="col">{{ 'menu_schedule_page.col_entity' | translate }}</th>
                <th scope="col">{{ 'menu_schedule_page.col_days' | translate }}</th>
                <th scope="col">{{ 'menu_schedule_page.col_time' | translate }}</th>
                <th scope="col">{{ 'menu_schedule_page.col_active' | translate }}</th>
                <th scope="col" class="db-sched__th-actions">
                  <span class="db-sched__sr">{{ 'menu_schedule_page.col_delete' | translate }}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              @if (loading()) {
                @for (_ of [1, 2, 3]; track $index) {
                  <tr aria-hidden="true">
                    <td><span class="db-sched__sk db-sched__sk--name"></span></td>
                    <td><span class="db-sched__sk db-sched__sk--days"></span></td>
                    <td><span class="db-sched__sk db-sched__sk--time"></span></td>
                    <td><span class="db-sched__sk db-sched__sk--toggle"></span></td>
                    <td></td>
                  </tr>
                }
              }

              @if (!loading()) {
                @for (rule of rules(); track rule.id) {
                  <tr [id]="'rule-' + rule.id" class="db-sched__row">
                    <td>
                      <div class="db-sched__entity-cell">
                        <span
                          class="db-sched__type-badge"
                          [class.db-sched__type-badge--category]="rule.entityType === 'category'"
                          [class.db-sched__type-badge--item]="rule.entityType === 'item'"
                        >
                          {{
                            (rule.entityType === 'category'
                              ? 'menu_schedule_page.entity_category'
                              : 'menu_schedule_page.entity_item') | translate
                          }}
                        </span>
                        <span class="db-sched__entity-name">
                          {{ rule.entityNameEn || '—' }}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div class="db-sched__day-row">
                        @for (key of dayLabels; track $index; let i = $index) {
                          <span
                            class="db-sched__day-dot"
                            [class.db-sched__day-dot--on]="rule.daysOfWeek.includes(i)"
                            [attr.title]="key | translate"
                          >
                            {{ (key | translate).charAt(0) }}
                          </span>
                        }
                      </div>
                    </td>
                    <td class="db-sched__time-cell">
                      {{ formatTime(rule.startTime) }} – {{ formatTime(rule.endTime) }}
                    </td>
                    <td>
                      <label class="db-sched__toggle">
                        <input
                          type="checkbox"
                          class="db-sched__toggle-input"
                          [checked]="rule.isActive"
                          (change)="toggleActive(rule, $event)"
                        />
                        <span class="db-sched__toggle-track"><span class="db-sched__toggle-thumb"></span></span>
                      </label>
                    </td>
                    <td class="db-sched__cell-actions">
                      <button
                        type="button"
                        class="db-sched__btn-danger"
                        (click)="confirmDelete(rule)"
                      >
                        {{ 'menu_schedule_page.col_delete' | translate }}
                      </button>
                    </td>
                  </tr>
                }
                @if (rules().length === 0) {
                  <tr>
                    <td colspan="5" class="db-sched__empty">
                      {{ 'menu_schedule_page.empty_rules' | translate }}
                    </td>
                  </tr>
                }
              }
            </tbody>
          </table>
        </div>
      </section>

      <!-- Add rule dialog -->
      @if (showForm()) {
        <div class="db-sched__overlay" role="dialog" aria-modal="true" (click)="closeForm()">
          <div class="db-sched__dialog" (click)="$event.stopPropagation()">
            <header class="db-sched__dialog-header">
              <h3 class="db-sched__dialog-title">
                {{ 'menu_schedule_page.add_rule_btn' | translate }}
              </h3>
              <button type="button" class="db-sched__close" (click)="closeForm()" aria-label="Close">✕</button>
            </header>

            <div class="db-sched__dialog-body">
              <fieldset class="db-sched__fieldset">
                <legend class="db-sched__legend">{{ 'menu_schedule_page.entity_type' | translate }}</legend>
                <div class="db-sched__radio-row">
                  <label class="db-sched__radio">
                    <input
                      type="radio"
                      name="entityType"
                      value="category"
                      [checked]="form().entityType === 'category'"
                      (change)="setEntityType('category')"
                    />
                    <span>{{ 'menu_schedule_page.entity_category' | translate }}</span>
                  </label>
                  <label class="db-sched__radio">
                    <input
                      type="radio"
                      name="entityType"
                      value="item"
                      [checked]="form().entityType === 'item'"
                      (change)="setEntityType('item')"
                    />
                    <span>{{ 'menu_schedule_page.entity_item' | translate }}</span>
                  </label>
                </div>
              </fieldset>

              <label class="db-sched__label">
                <span>{{
                  (form().entityType === 'category'
                    ? 'menu_schedule_page.entity_category'
                    : 'menu_schedule_page.entity_item') | translate
                }}</span>
                <select
                  class="db-sched__input db-sched__select"
                  [(ngModel)]="form().entityId"
                >
                  <option value="">{{ 'menu_schedule_page.select_entity' | translate }}</option>
                  @for (entity of pickerOptions(); track entity.id) {
                    <option [value]="entity.id">{{ entity.nameEn }}</option>
                  }
                </select>
              </label>

              <fieldset class="db-sched__fieldset">
                <legend class="db-sched__legend">{{ 'menu_schedule_page.days' | translate }}</legend>
                <div class="db-sched__days">
                  @for (day of dayLabels; track $index; let i = $index) {
                    <label class="db-sched__day-chip">
                      <input
                        type="checkbox"
                        class="db-sched__day-chip-input"
                        [checked]="form().daysOfWeek.includes(i)"
                        (change)="toggleDay(i, $event)"
                      />
                      <span>{{ day | translate }}</span>
                    </label>
                  }
                </div>
              </fieldset>

              <div class="db-sched__row-2">
                <label class="db-sched__label">
                  <span>{{ 'menu_schedule_page.start_time' | translate }}</span>
                  <input
                    type="time"
                    class="db-sched__input"
                    [(ngModel)]="form().startTime"
                  />
                </label>
                <label class="db-sched__label">
                  <span>{{ 'menu_schedule_page.end_time' | translate }}</span>
                  <input
                    type="time"
                    class="db-sched__input"
                    [(ngModel)]="form().endTime"
                  />
                </label>
              </div>

              <label class="db-sched__toggle-row">
                <input
                  type="checkbox"
                  class="db-sched__toggle-input"
                  [(ngModel)]="form().isActive"
                />
                <span class="db-sched__toggle-track"><span class="db-sched__toggle-thumb"></span></span>
                <span class="db-sched__toggle-label">{{ 'menu_schedule_page.active' | translate }}</span>
              </label>

              @if (formError()) {
                <div class="db-sched__form-error" role="alert">{{ formError() }}</div>
              }
            </div>

            <footer class="db-sched__dialog-footer">
              <button type="button" class="db-sched__btn-secondary" (click)="closeForm()">
                {{ 'menu_schedule_page.cancel_btn' | translate }}
              </button>
              <button
                type="button"
                class="db-sched__btn-primary"
                [disabled]="saving()"
                (click)="saveForm()"
              >
                @if (saving()) { <span class="db-sched__spinner" aria-hidden="true"></span> }
                {{ 'menu_schedule_page.save_btn' | translate }}
              </button>
            </footer>
          </div>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .db-sched {
        padding-block: 2rem;
        padding-inline: 2rem;
        container-type: inline-size;
        container-name: sched-page;
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
      }

      .db-sched__header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 1rem;
        flex-wrap: wrap;
      }

      .db-sched__title {
        font-size: 1.375rem;
        font-weight: 700;
        color: var(--text);
        margin: 0;
        letter-spacing: -0.025em;
      }

      .db-sched__subtitle {
        font-size: 0.875rem;
        color: var(--text-muted);
        margin: 0.25rem 0 0;
      }

      .db-sched__btn-primary {
        display: inline-flex;
        align-items: center;
        gap: 0.375rem;
        padding-block: 0.5rem;
        padding-inline: 1rem;
        font-size: 0.875rem;
        font-weight: 600;
        font-family: inherit;
        color: var(--accent-text);
        background: var(--accent);
        border: none;
        border-radius: var(--radius-control);
        cursor: pointer;
        transition: background-color var(--motion-fast) ease;
      }

      .db-sched__btn-primary:hover:not(:disabled) { background: var(--accent-hover); }
      .db-sched__btn-primary:disabled { opacity: 0.65; cursor: not-allowed; }

      .db-sched__btn-secondary {
        padding-block: 0.4375rem;
        padding-inline: 0.875rem;
        font-size: 0.8125rem;
        font-weight: 600;
        font-family: inherit;
        color: var(--text);
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: var(--radius-control);
        cursor: pointer;
      }

      .db-sched__btn-secondary:hover { background: var(--surface-alt); }

      .db-sched__btn-danger {
        padding-block: 0.25rem;
        padding-inline: 0.625rem;
        font-size: 0.8125rem;
        font-weight: 600;
        font-family: inherit;
        color: var(--error);
        background: color-mix(in srgb, var(--error) 8%, transparent);
        border: 1px solid color-mix(in srgb, var(--error) 20%, transparent);
        border-radius: var(--radius-control);
        cursor: pointer;
      }

      .db-sched__btn-danger:hover { background: color-mix(in srgb, var(--error) 14%, transparent); }

      .db-sched__panel {
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: var(--radius-card);
        padding: 1.25rem;
        display: flex;
        flex-direction: column;
        gap: 1rem;
      }

      .db-sched__panel-title {
        font-size: 0.9375rem;
        font-weight: 700;
        color: var(--text);
        margin: 0;
        letter-spacing: -0.01em;
      }

      .db-sched__grid-wrap {
        overflow-x: auto;
        position: relative;
      }

      .db-sched__grid {
        display: grid;
        grid-template-columns: 64px repeat(24, minmax(28px, 1fr));
        align-items: stretch;
        min-inline-size: 720px;
      }

      .db-sched__grid-corner {
        border-block-end: 1px solid var(--border);
      }

      .db-sched__grid-hour {
        font-size: 0.6875rem;
        font-weight: 600;
        color: var(--text-subtle);
        text-align: start;
        padding-block: 0.5rem 0.375rem;
        padding-inline-start: 0.25rem;
        border-block-end: 1px solid var(--border);
        font-variant-numeric: tabular-nums;
      }

      .db-sched__grid-day-label {
        font-size: 0.8125rem;
        font-weight: 600;
        color: var(--text-muted);
        padding-block: 0.625rem;
        padding-inline-end: 0.75rem;
        text-align: end;
        border-block-end: 1px dashed var(--border);
        display: flex;
        align-items: center;
        justify-content: flex-end;
      }

      .db-sched__grid-row {
        grid-column: 2 / -1;
        display: grid;
        grid-template-columns: repeat(24, 1fr);
        position: relative;
        block-size: 44px;
        border-block-end: 1px dashed var(--border);
      }

      .db-sched__grid-cell {
        border-inline-end: 1px solid color-mix(in srgb, var(--border) 50%, transparent);
      }

      .db-sched__grid-cell--hour {
        border-inline-end-color: var(--border);
      }

      .db-sched__grid-cell:last-child {
        border-inline-end: none;
      }

      .db-sched__block {
        position: absolute;
        inset-block: 4px;
        border: 1px solid color-mix(in srgb, var(--accent) 35%, transparent);
        border-radius: var(--radius-control);
        font-family: inherit;
        font-size: 0.75rem;
        font-weight: 600;
        color: var(--accent-text);
        background: var(--accent);
        cursor: pointer;
        padding-inline: 0.5rem;
        padding-block: 0.25rem;
        display: flex;
        align-items: center;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
        box-shadow: 0 1px 2px color-mix(in srgb, #000 10%, transparent);
        transition: transform var(--motion-fast) ease, box-shadow var(--motion-fast) ease;
      }

      .db-sched__block:hover {
        transform: translateY(-1px);
        box-shadow: 0 4px 8px color-mix(in srgb, #000 18%, transparent);
      }

      .db-sched__block--category {
        background: var(--info, #3b82f6);
        color: #fff;
      }

      .db-sched__block--item {
        background: var(--accent);
        color: var(--accent-text);
      }

      .db-sched__block--inactive {
        opacity: 0.5;
      }

      .db-sched__block-label {
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .db-sched__grid-empty {
        text-align: center;
        padding-block: 1rem;
        color: var(--text-muted);
        font-size: 0.875rem;
        margin: 0;
      }

      .db-sched__table-wrap {
        overflow-x: auto;
      }

      .db-sched__table {
        inline-size: 100%;
        border-collapse: collapse;
        font-size: 0.875rem;
        min-inline-size: 600px;
      }

      .db-sched__table thead {
        background: var(--surface-alt);
        border-block-end: 1px solid var(--border);
      }

      .db-sched__table th {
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

      .db-sched__th-actions { inline-size: 100px; text-align: end; }

      .db-sched__table tbody td {
        padding-block: 0.75rem;
        padding-inline: 0.875rem 0.5rem;
        border-block-end: 1px solid var(--border);
        color: var(--text);
        vertical-align: middle;
      }

      .db-sched__row:hover { background: var(--surface-alt); }

      .db-sched__cell-actions { text-align: end; padding-inline-end: 0.875rem; }

      .db-sched__empty {
        text-align: center;
        padding-block: 3rem;
        color: var(--text-muted);
      }

      .db-sched__entity-cell {
        display: flex;
        align-items: center;
        gap: 0.625rem;
        min-inline-size: 0;
      }

      .db-sched__entity-name {
        font-weight: 600;
        color: var(--text);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .db-sched__type-badge {
        display: inline-flex;
        align-items: center;
        padding-block: 0.2rem;
        padding-inline: 0.5rem;
        border-radius: var(--radius-pill);
        font-size: 0.6875rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        white-space: nowrap;
      }

      .db-sched__type-badge--category {
        background: color-mix(in srgb, var(--info, #3b82f6) 12%, transparent);
        color: var(--info, #3b82f6);
        outline: 1px solid color-mix(in srgb, var(--info, #3b82f6) 28%, transparent);
      }

      .db-sched__type-badge--item {
        background: color-mix(in srgb, var(--accent) 10%, transparent);
        color: var(--accent);
        outline: 1px solid color-mix(in srgb, var(--accent) 28%, transparent);
      }

      .db-sched__day-row {
        display: flex;
        gap: 0.25rem;
      }

      .db-sched__day-dot {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        inline-size: 22px;
        block-size: 22px;
        border-radius: 50%;
        font-size: 0.6875rem;
        font-weight: 700;
        color: var(--text-subtle);
        background: var(--surface-alt);
        border: 1px solid var(--border);
      }

      .db-sched__day-dot--on {
        background: var(--accent);
        color: var(--accent-text);
        border-color: var(--accent);
      }

      .db-sched__time-cell {
        font-variant-numeric: tabular-nums;
        color: var(--text-muted);
      }

      .db-sched__toggle {
        display: inline-flex;
        align-items: center;
        cursor: pointer;
      }

      .db-sched__toggle-input { display: none; }

      .db-sched__toggle-track {
        inline-size: 36px;
        block-size: 20px;
        background: var(--border);
        border-radius: 999px;
        position: relative;
        transition: background-color var(--motion-base) ease;
        flex-shrink: 0;
      }

      .db-sched__toggle-input:checked ~ .db-sched__toggle-track { background: var(--accent); }

      .db-sched__toggle-thumb {
        position: absolute;
        inset-block-start: 2px;
        inset-inline-start: 2px;
        inline-size: 16px;
        block-size: 16px;
        background: #fff;
        border-radius: 50%;
        transition: inset-inline-start var(--motion-base) ease;
      }

      .db-sched__toggle-input:checked ~ .db-sched__toggle-track .db-sched__toggle-thumb {
        inset-inline-start: 18px;
      }

      .db-sched__toggle-row {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        cursor: pointer;
      }

      .db-sched__toggle-label {
        font-size: 0.875rem;
        font-weight: 600;
        color: var(--text);
      }

      .db-sched__sk {
        display: inline-block;
        block-size: 14px;
        border-radius: 4px;
        background: linear-gradient(90deg, var(--border) 25%, var(--surface-alt) 50%, var(--border) 75%);
        background-size: 200% 100%;
        animation: db-shimmer 1.4s infinite;
      }

      .db-sched__sk--name   { inline-size: 140px; }
      .db-sched__sk--days   { inline-size: 168px; block-size: 20px; }
      .db-sched__sk--time   { inline-size: 110px; }
      .db-sched__sk--toggle { inline-size: 36px;  block-size: 20px; border-radius: 999px; }

      @keyframes db-shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }

      .db-sched__sr {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip: rect(0,0,0,0);
        white-space: nowrap;
      }

      .db-sched__spinner {
        display: inline-block;
        inline-size: 14px;
        block-size: 14px;
        border: 2px solid color-mix(in srgb, var(--accent-text) 40%, transparent);
        border-block-start-color: var(--accent-text);
        border-radius: 50%;
        animation: db-spin 0.7s linear infinite;
      }

      @keyframes db-spin { to { transform: rotate(360deg); } }

      /* Dialog */
      .db-sched__overlay {
        position: fixed;
        inset: 0;
        background: color-mix(in srgb, #000 55%, transparent);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 200;
        padding-inline: 1rem;
      }

      .db-sched__dialog {
        background: var(--card);
        border: 1px solid var(--border);
        border-radius: var(--radius-card);
        inline-size: 100%;
        max-inline-size: 560px;
        max-block-size: 90vh;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        box-shadow: 0 24px 48px color-mix(in srgb, #000 30%, transparent);
      }

      .db-sched__dialog-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding-block: 1.25rem;
        padding-inline: 1.5rem;
        border-block-end: 1px solid var(--border);
        flex-shrink: 0;
      }

      .db-sched__dialog-title {
        font-size: 1rem;
        font-weight: 700;
        color: var(--text);
        margin: 0;
      }

      .db-sched__close {
        padding: 0.25rem 0.5rem;
        font-family: inherit;
        color: var(--text-muted);
        background: transparent;
        border: none;
        border-radius: var(--radius-control);
        cursor: pointer;
      }

      .db-sched__close:hover { background: var(--surface-alt); color: var(--text); }

      .db-sched__dialog-body {
        flex: 1;
        overflow-y: auto;
        padding-block: 1.25rem;
        padding-inline: 1.5rem;
        display: flex;
        flex-direction: column;
        gap: 1rem;
      }

      .db-sched__dialog-footer {
        display: flex;
        gap: 0.75rem;
        justify-content: flex-end;
        padding-block: 1rem 1.25rem;
        padding-inline: 1.5rem;
        border-block-start: 1px solid var(--border);
        flex-shrink: 0;
      }

      .db-sched__fieldset {
        border: 1px solid var(--border);
        border-radius: var(--radius-control);
        padding: 0.75rem 0.875rem;
        margin: 0;
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }

      .db-sched__legend {
        font-size: 0.75rem;
        font-weight: 700;
        color: var(--text-subtle);
        text-transform: uppercase;
        letter-spacing: 0.05em;
        padding-inline: 0.375rem;
      }

      .db-sched__radio-row {
        display: flex;
        gap: 1rem;
      }

      .db-sched__radio {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 0.875rem;
        color: var(--text);
        cursor: pointer;
      }

      .db-sched__days {
        display: grid;
        grid-template-columns: repeat(7, 1fr);
        gap: 0.375rem;
      }

      .db-sched__day-chip {
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        padding-block: 0.4375rem;
        font-size: 0.75rem;
        font-weight: 600;
        color: var(--text-muted);
        background: var(--surface-alt);
        border: 1px solid var(--border);
        border-radius: var(--radius-control);
        cursor: pointer;
        transition: background-color var(--motion-fast) ease;
      }

      .db-sched__day-chip-input {
        position: absolute;
        opacity: 0;
        inset: 0;
        cursor: pointer;
      }

      .db-sched__day-chip:has(.db-sched__day-chip-input:checked) {
        background: var(--accent);
        color: var(--accent-text);
        border-color: var(--accent);
      }

      .db-sched__label {
        display: flex;
        flex-direction: column;
        gap: 0.375rem;
        font-size: 0.8125rem;
        font-weight: 600;
        color: var(--text-muted);
      }

      .db-sched__input {
        font-family: inherit;
        font-size: 0.875rem;
        color: var(--text);
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: var(--radius-control);
        padding-block: 0.5rem;
        padding-inline: 0.75rem;
        outline: none;
        transition: border-color var(--motion-base) ease, box-shadow var(--motion-base) ease;
      }

      .db-sched__input:focus {
        border-color: var(--accent);
        box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 15%, transparent);
      }

      .db-sched__select {
        appearance: none;
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%2364748b' stroke-width='1.5' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
        background-repeat: no-repeat;
        background-position: calc(100% - 0.625rem) 50%;
        padding-inline-end: 2rem;
        cursor: pointer;
      }

      .db-sched__row-2 {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 0.75rem;
      }

      .db-sched__form-error {
        padding-block: 0.625rem;
        padding-inline: 0.875rem;
        background: color-mix(in srgb, var(--error) 10%, transparent);
        border: 1px solid color-mix(in srgb, var(--error) 30%, transparent);
        border-radius: var(--radius-control);
        font-size: 0.8125rem;
        color: var(--error);
        line-height: 1.5;
      }

      @container sched-page (max-width: 768px) {
        .db-sched { padding-inline: 1rem; padding-block: 1.25rem; }
        .db-sched__title { font-size: 1.125rem; }
      }
    `,
  ],
})
export class MenuScheduleComponent implements OnInit {
  private readonly schedulesSvc = inject(MenuSchedulesService);
  private readonly categoriesSvc = inject(CategoriesService);
  private readonly menuSvc = inject(MenuService);

  readonly rules = signal<MenuSchedule[]>([]);
  readonly categories = signal<ScheduleableEntity[]>([]);
  readonly items = signal<ScheduleableEntity[]>([]);
  readonly loading = signal(false);
  readonly showForm = signal(false);
  readonly saving = signal(false);
  readonly formError = signal<string | null>(null);
  readonly form = signal<RuleForm>(emptyForm());

  readonly dayLabels = DAY_KEYS;
  readonly hourMarks = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, '0')}:00`);

  readonly pickerOptions = computed<ScheduleableEntity[]>(() =>
    this.form().entityType === 'category' ? this.categories() : this.items(),
  );

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    forkJoin({
      rules: this.schedulesSvc.getAll(),
      categories: this.categoriesSvc.getAll(),
      menuItems: this.menuSvc.getAll({ pageSize: 100 }),
    }).subscribe({
      next: (result) => {
        this.rules.set(result.rules);
        this.categories.set(
          result.categories.map((c) => ({
            id: c.id,
            type: 'category' as const,
            nameEn: c.nameEn,
            nameAr: c.nameAr,
          })),
        );
        this.items.set(
          result.menuItems.items.map((mi) => ({
            id: mi.id,
            type: 'item' as const,
            nameEn: mi.nameEn,
            nameAr: mi.nameAr,
          })),
        );
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      },
    });
  }

  openAdd(): void {
    this.form.set(emptyForm());
    this.formError.set(null);
    this.showForm.set(true);
  }

  closeForm(): void {
    this.showForm.set(false);
    this.formError.set(null);
  }

  setEntityType(type: ScheduleEntityType): void {
    this.form.update((f) => ({ ...f, entityType: type, entityId: '' }));
  }

  toggleDay(day: number, ev: Event): void {
    const checked = (ev.target as HTMLInputElement).checked;
    this.form.update((f) => {
      const set = new Set(f.daysOfWeek);
      if (checked) set.add(day);
      else set.delete(day);
      return { ...f, daysOfWeek: Array.from(set).sort((a, b) => a - b) };
    });
  }

  saveForm(): void {
    const f = this.form();
    this.formError.set(null);

    if (!f.entityId) {
      this.formError.set('VALIDATION_ENTITY_REQUIRED');
      return;
    }
    if (f.daysOfWeek.length === 0) {
      this.formError.set('VALIDATION_DAYS_REQUIRED');
      return;
    }
    if (!this.isEndAfterStart(f.startTime, f.endTime)) {
      this.formError.set('VALIDATION_END_AFTER_START');
      return;
    }

    const body: CreateScheduleRequest = {
      entityType: f.entityType,
      entityId: f.entityId,
      daysOfWeek: f.daysOfWeek,
      startTime: f.startTime,
      endTime: f.endTime,
      isActive: f.isActive,
    };

    this.saving.set(true);
    this.schedulesSvc.create(body).subscribe({
      next: () => {
        this.saving.set(false);
        this.showForm.set(false);
        this.load();
      },
      error: (err) => {
        this.saving.set(false);
        this.formError.set(err?.error?.message || err?.message || 'Failed to save schedule rule.');
      },
    });
  }

  confirmDelete(rule: MenuSchedule): void {
    if (typeof window !== 'undefined' && !window.confirm('Delete this schedule rule?')) {
      return;
    }
    this.schedulesSvc.delete(rule.id).subscribe({ next: () => this.load() });
  }

  toggleActive(rule: MenuSchedule, ev: Event): void {
    const checked = (ev.target as HTMLInputElement).checked;
    this.schedulesSvc
      .update(rule.id, {
        daysOfWeek: rule.daysOfWeek,
        startTime: rule.startTime,
        endTime: rule.endTime,
        isActive: checked,
      })
      .subscribe({ next: () => this.load() });
  }

  scrollToRule(id: string): void {
    if (typeof document === 'undefined') return;
    const el = document.getElementById('rule-' + id);
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  blocksForDay(dayIndex: number): GridBlock[] {
    const blocks: GridBlock[] = [];
    for (const r of this.rules()) {
      if (!r.daysOfWeek.includes(dayIndex)) continue;
      const start = timeToHourFraction(r.startTime);
      const end = timeToHourFraction(r.endTime);
      if (end > start) {
        blocks.push({ schedule: r, dayIndex, startCol: start, endCol: end });
      } else {
        // Wrap past midnight
        blocks.push({ schedule: r, dayIndex, startCol: start, endCol: 24 });
        blocks.push({ schedule: r, dayIndex, startCol: 0, endCol: end });
      }
    }
    return blocks;
  }

  formatTime(time: string): string {
    if (!time) return '';
    const parts = time.split(':');
    return `${parts[0] ?? '00'}:${parts[1] ?? '00'}`;
  }

  isEndAfterStart(start: string, end: string): boolean {
    return timeToHourFraction(end) > timeToHourFraction(start);
  }
}
