import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { API_BASE_URL } from '@shared/api';
import {
  Review,
  ReviewListQuery,
  ReviewListResult,
  ReviewStatus,
  ReviewSummary,
} from '../models/review.model';

@Injectable({ providedIn: 'root' })
export class ReviewsService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  getReviews(opts: ReviewListQuery = {}): Observable<ReviewListResult> {
    let params = new HttpParams();
    if (opts.status) {
      params = params.set('status', opts.status);
    }
    if (opts.rating !== null && opts.rating !== undefined) {
      params = params.set('rating', String(opts.rating));
    }
    if (opts.fromDate) {
      params = params.set('fromDate', opts.fromDate);
    }
    if (opts.toDate) {
      params = params.set('toDate', opts.toDate);
    }
    params = params.set('page', String(opts.page ?? 1));
    params = params.set('pageSize', String(opts.pageSize ?? 20));

    return this.http.get<ReviewListResult>(`${this.baseUrl}/retail/reviews`, {
      params,
      withCredentials: true,
    });
  }

  getSummary(): Observable<ReviewSummary> {
    return this.http.get<ReviewSummary>(`${this.baseUrl}/retail/reviews/summary`, {
      withCredentials: true,
    });
  }

  updateStatus(reviewId: string, status: ReviewStatus): Observable<Review> {
    return this.http.put<Review>(
      `${this.baseUrl}/retail/reviews/${reviewId}/status`,
      { status },
      { withCredentials: true },
    );
  }

  reply(reviewId: string, tenantResponse: string): Observable<Review> {
    return this.http.put<Review>(
      `${this.baseUrl}/retail/reviews/${reviewId}/response`,
      { tenantResponse },
      { withCredentials: true },
    );
  }
}
