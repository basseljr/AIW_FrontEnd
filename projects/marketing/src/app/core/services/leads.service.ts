import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface CreateLeadRequest {
  businessOwnerName: string;
  email: string;
  phone: string;
  businessName: string;
  businessType: 'restaurant' | 'retail' | 'service' | 'other';
  preferredWebsiteName?: string;
  languagePreference: 'en' | 'ar' | 'both';
  notes?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  gdprConsent: boolean;
}

export interface CreateLeadResponse {
  leadId: string;
  referenceNumber: string;
}

@Injectable({ providedIn: 'root' })
export class LeadsService {
  private readonly http = inject(HttpClient);

  create(data: CreateLeadRequest): Observable<CreateLeadResponse> {
    return this.http.post<CreateLeadResponse>('/api/v1/public/leads', data);
  }
}
