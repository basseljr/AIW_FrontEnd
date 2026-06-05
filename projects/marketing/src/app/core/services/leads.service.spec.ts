import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { LeadsService, CreateLeadRequest, CreateLeadResponse } from './leads.service';

describe('LeadsService', () => {
  let service: LeadsService;
  let httpController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [LeadsService],
    });
    service = TestBed.inject(LeadsService);
    httpController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should POST to /api/v1/public/leads', () => {
    const request: CreateLeadRequest = {
      businessOwnerName: 'Ahmad Al-Khalid',
      email: 'ahmad@test.com',
      phone: '+96512345678',
      businessName: 'Ahmad Restaurant',
      businessType: 'restaurant',
      languagePreference: 'ar',
      gdprConsent: true,
    };

    const mockResponse: CreateLeadResponse = {
      leadId: 'lead-uuid-123',
      referenceNumber: 'NM-2024-001',
    };

    service.create(request).subscribe(res => {
      expect(res.leadId).toBe('lead-uuid-123');
      expect(res.referenceNumber).toBe('NM-2024-001');
    });

    const req = httpController.expectOne('/api/v1/public/leads');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(request);
    req.flush(mockResponse);
  });

  it('should include all optional fields in request', () => {
    const request: CreateLeadRequest = {
      businessOwnerName: 'Sara Hassan',
      email: 'sara@test.com',
      phone: '+96587654321',
      businessName: 'Sara Beauty',
      businessType: 'service',
      preferredWebsiteName: 'sarabeauty',
      languagePreference: 'both',
      notes: 'Looking for a service template',
      utmSource: 'google',
      utmMedium: 'cpc',
      utmCampaign: 'spring2024',
      gdprConsent: true,
    };

    service.create(request).subscribe();

    const req = httpController.expectOne('/api/v1/public/leads');
    expect(req.request.body.utmSource).toBe('google');
    expect(req.request.body.preferredWebsiteName).toBe('sarabeauty');
    req.flush({ leadId: 'x', referenceNumber: 'NM-001' });
  });
});
