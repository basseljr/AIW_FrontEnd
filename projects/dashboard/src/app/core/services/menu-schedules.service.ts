import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { API_BASE_URL } from '@shared/api';
import {
  CreateScheduleRequest,
  MenuSchedule,
  ScheduleEntityType,
  UpdateScheduleRequest,
} from '../models/menu-schedule.model';

interface ScheduleListItemPayload {
  id: string;
  entityType: ScheduleEntityType;
  entityId: string;
  entityNameEn: string | null;
  entityNameAr: string | null;
  daysOfWeek: string | null;
  startTime: string;
  endTime: string;
  isActive: boolean;
}

interface ScheduleItemPayload {
  id: string;
  menuItemId: string;
  daysOfWeek: string | null;
  startTime: string;
  endTime: string;
  isActive: boolean;
}

function parseDaysOfWeek(raw: string | null | undefined): number[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((d) => typeof d === 'number') : [];
  } catch {
    return [];
  }
}

function toHHmmss(time: string): string {
  // Time picker yields "HH:mm"; backend expects "HH:mm:ss"
  if (!time) return '00:00:00';
  return time.length === 5 ? `${time}:00` : time;
}

function normalizeListItem(p: ScheduleListItemPayload): MenuSchedule {
  return {
    id: p.id,
    entityType: p.entityType,
    entityId: p.entityId,
    entityNameEn: p.entityNameEn,
    entityNameAr: p.entityNameAr,
    daysOfWeek: parseDaysOfWeek(p.daysOfWeek),
    startTime: p.startTime,
    endTime: p.endTime,
    isActive: p.isActive,
  };
}

function normalizeItemSchedule(p: ScheduleItemPayload): MenuSchedule {
  return {
    id: p.id,
    entityType: 'item',
    entityId: p.menuItemId,
    entityNameEn: null,
    entityNameAr: null,
    daysOfWeek: parseDaysOfWeek(p.daysOfWeek),
    startTime: p.startTime,
    endTime: p.endTime,
    isActive: p.isActive,
  };
}

@Injectable({ providedIn: 'root' })
export class MenuSchedulesService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  getAll(): Observable<MenuSchedule[]> {
    return this.http
      .get<ScheduleListItemPayload[]>(`${this.baseUrl}/menu/schedules`, {
        withCredentials: true,
      })
      .pipe(map((items) => items.map(normalizeListItem)));
  }

  getByItem(menuItemId: string): Observable<MenuSchedule[]> {
    return this.http
      .get<ScheduleItemPayload[]>(`${this.baseUrl}/menu/schedules/item/${menuItemId}`, {
        withCredentials: true,
      })
      .pipe(map((items) => items.map(normalizeItemSchedule)));
  }

  create(body: CreateScheduleRequest): Observable<MenuSchedule> {
    const payload = {
      menuItemId: body.entityType === 'item' ? body.entityId : body.entityId,
      entityType: body.entityType,
      entityId: body.entityId,
      daysOfWeek: JSON.stringify(body.daysOfWeek),
      startTime: toHHmmss(body.startTime),
      endTime: toHHmmss(body.endTime),
      isActive: body.isActive,
    };
    return this.http
      .post<ScheduleItemPayload>(`${this.baseUrl}/menu/schedules`, payload, {
        withCredentials: true,
      })
      .pipe(map(normalizeItemSchedule));
  }

  update(id: string, body: UpdateScheduleRequest): Observable<MenuSchedule> {
    const payload = {
      daysOfWeek: JSON.stringify(body.daysOfWeek),
      startTime: toHHmmss(body.startTime),
      endTime: toHHmmss(body.endTime),
      isActive: body.isActive,
    };
    return this.http
      .put<ScheduleItemPayload>(`${this.baseUrl}/menu/schedules/${id}`, payload, {
        withCredentials: true,
      })
      .pipe(map(normalizeItemSchedule));
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/menu/schedules/${id}`, {
      withCredentials: true,
    });
  }
}
