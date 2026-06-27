import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { API_BASE_URL } from '@shared/api';

export interface BulkUploadRowError {
  row: number;
  message: string;
}

export interface BulkUploadResult {
  processedRows: number;
  successCount: number;
  errorCount: number;
  errors: BulkUploadRowError[];
}

@Injectable({ providedIn: 'root' })
export class BulkUploadService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  uploadMenuItems(file: File): Observable<BulkUploadResult> {
    const form = new FormData();
    form.append('file', file, file.name);
    return this.http.post<BulkUploadResult>(
      `${this.baseUrl}/restaurant/menu/bulk-upload`,
      form,
      { withCredentials: true },
    );
  }

  uploadProducts(file: File): Observable<BulkUploadResult> {
    const form = new FormData();
    form.append('file', file, file.name);
    return this.http.post<BulkUploadResult>(
      `${this.baseUrl}/retail/products/bulk-upload`,
      form,
      { withCredentials: true },
    );
  }
}
