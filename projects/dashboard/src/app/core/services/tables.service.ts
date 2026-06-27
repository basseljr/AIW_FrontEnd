import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { API_BASE_URL } from '@shared/api';
import {
  CreateTablePayload,
  RestaurantTable,
  RestaurantTableDetail,
  RestaurantTableListResult,
  UpdateTablePayload,
} from '../models/table.model';

/**
 * Thin HTTP wrapper around `/api/v1/tables/*`.
 *
 * Backend controller: `Aiw.API/Controllers/TablesController.cs`.
 * All requests include cookies (refresh token + tenant context).
 */
@Injectable({ providedIn: 'root' })
export class TablesService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  /** GET /api/v1/tables?branchId={branchId} */
  getTables(branchId: string): Observable<RestaurantTableListResult> {
    const params = new HttpParams().set('branchId', branchId);
    return this.http.get<RestaurantTableListResult>(`${this.baseUrl}/tables`, {
      params,
      withCredentials: true,
    });
  }

  /** GET /api/v1/tables/{id} */
  getTableById(id: string): Observable<RestaurantTableDetail> {
    return this.http.get<RestaurantTableDetail>(`${this.baseUrl}/tables/${id}`, {
      withCredentials: true,
    });
  }

  /** POST /api/v1/tables */
  createTable(payload: CreateTablePayload): Observable<RestaurantTableDetail> {
    return this.http.post<RestaurantTableDetail>(`${this.baseUrl}/tables`, payload, {
      withCredentials: true,
    });
  }

  /** PUT /api/v1/tables/{id} */
  updateTable(id: string, payload: UpdateTablePayload): Observable<RestaurantTableDetail> {
    return this.http.put<RestaurantTableDetail>(`${this.baseUrl}/tables/${id}`, payload, {
      withCredentials: true,
    });
  }

  /** DELETE /api/v1/tables/{id} — soft delete on the backend. */
  deleteTable(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/tables/${id}`, {
      withCredentials: true,
    });
  }

  /** POST /api/v1/tables/{id}/qr-code — regenerates and returns new URL. */
  regenerateQrCode(id: string): Observable<RestaurantTableDetail> {
    return this.http.post<RestaurantTableDetail>(
      `${this.baseUrl}/tables/${id}/qr-code`,
      {},
      { withCredentials: true },
    );
  }

  /** Convenience: get just the array of tables for a branch. */
  getTablesForBranch(branchId: string): Observable<RestaurantTable[]> {
    return new Observable<RestaurantTable[]>((subscriber) => {
      const sub = this.getTables(branchId).subscribe({
        next: (result) => subscriber.next(result.items ?? []),
        error: (err) => subscriber.error(err),
        complete: () => subscriber.complete(),
      });
      return () => sub.unsubscribe();
    });
  }
}
