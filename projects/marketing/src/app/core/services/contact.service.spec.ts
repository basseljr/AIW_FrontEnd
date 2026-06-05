import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ContactService, ContactRequest } from './contact.service';

describe('ContactService', () => {
  let service: ContactService;
  let httpController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ContactService],
    });
    service = TestBed.inject(ContactService);
    httpController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should POST to /api/v1/public/contact', () => {
    const request: ContactRequest = {
      name: 'Ahmad Al-Khalid',
      email: 'ahmad@test.com',
      phone: '+96512345678',
      subject: 'Demo request',
      message: 'I would like a demo.',
    };

    service.send(request).subscribe();

    const req = httpController.expectOne('/api/v1/public/contact');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(request);
    req.flush(null);
  });
});
