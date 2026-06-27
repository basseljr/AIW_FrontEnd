import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';

import { API_BASE_URL } from '@shared/api';
import { LeadDetailComponent } from './lead-detail.component';
import { LeadDetail, LeadStage } from '../../../core/models/super-admin-api.models';
import { TestTranslateLoader } from '../../../testing/test-translate-loader';

function makeRoute(id = 'lead-1'): Partial<ActivatedRoute> {
  return {
    snapshot: {
      paramMap: { get: (k: string) => (k === 'id' ? id : null) } as unknown as any,
    } as any,
  };
}

const makeLeadDetail = (overrides: Partial<LeadDetail> = {}): LeadDetail => ({
  id: 'lead-1',
  name: 'Ahmed',
  email: 'a@b.com',
  phone: '+96599999999',
  businessName: 'Pizza Palace',
  businessType: 'restaurant',
  notes: null,
  status: 'new',
  source: 'website',
  assignedTo: null,
  assignedToName: 'Jane',
  daysInStage: 2,
  lostReason: null,
  createdAt: '2026-05-01T10:00:00Z',
  updatedAt: '2026-05-02T10:00:00Z',
  notesList: [],
  stageHistory: [],
  ...overrides,
});

function setup(status: LeadStage = 'new') {
  const fixture = TestBed.createComponent(LeadDetailComponent);
  fixture.detectChanges();
  TestBed.inject(HttpTestingController).expectOne('/api/v1/admin/leads/lead-1').flush(makeLeadDetail({ status }));
  fixture.detectChanges();
  return fixture;
}

describe('LeadDetailComponent', () => {
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        LeadDetailComponent,
        HttpClientTestingModule,
        TranslateModule.forRoot({ loader: { provide: TranslateLoader, useClass: TestTranslateLoader } }),
      ],
      providers: [
        provideRouter([]),
        { provide: API_BASE_URL, useValue: '/api/v1' },
        { provide: ActivatedRoute, useValue: makeRoute() },
      ],
    });
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('creates the component and loads lead', () => {
    const fixture = setup();
    expect(fixture.componentInstance).toBeTruthy();
    expect(fixture.componentInstance.lead()?.id).toBe('lead-1');
    expect(fixture.componentInstance.loading()).toBeFalse();
  });

  it('shows error state when API fails', () => {
    const fixture = TestBed.createComponent(LeadDetailComponent);
    fixture.detectChanges();
    httpMock.expectOne('/api/v1/admin/leads/lead-1').flush(
      { message: 'Not found' },
      { status: 404, statusText: 'Not Found' },
    );
    fixture.detectChanges();
    expect(fixture.componentInstance.error()).toBe('lead.load_error');
  });

  // Notes JSON parsing
  it('parses JSON notes array into notesList and clears notes field', () => {
    const fixture = TestBed.createComponent(LeadDetailComponent);
    fixture.detectChanges();
    const jsonNotes = JSON.stringify([
      { Id: 'n1', Text: 'First note', AuthorName: 'Admin', CreatedAt: '2026-05-01T10:00:00Z' },
      { Id: 'n2', Text: 'Second note', AuthorName: '', CreatedAt: '2026-05-02T10:00:00Z' },
    ]);
    httpMock.expectOne('/api/v1/admin/leads/lead-1').flush(makeLeadDetail({ notes: jsonNotes }));
    fixture.detectChanges();
    const comp = fixture.componentInstance;
    expect(comp.lead()?.notes).toBeNull();
    const notesList = comp.lead()?.notesList ?? [];
    expect(notesList.length).toBe(2);
    expect(notesList[0].text).toBe('First note');
    expect(notesList[1].text).toBe('Second note');
  });

  it('merges JSON notes from notes field with existing notesList', () => {
    const fixture = TestBed.createComponent(LeadDetailComponent);
    fixture.detectChanges();
    const jsonNotes = JSON.stringify([{ Id: 'n1', Text: 'From notes field', AuthorName: '', CreatedAt: '' }]);
    httpMock.expectOne('/api/v1/admin/leads/lead-1').flush(
      makeLeadDetail({
        notes: jsonNotes,
        notesList: [{ id: 'n2', text: 'Existing note', authorName: 'Jane', createdAt: '2026-05-03T10:00:00Z' }],
      }),
    );
    fixture.detectChanges();
    const notesList = fixture.componentInstance.lead()?.notesList ?? [];
    expect(notesList.length).toBe(2);
    expect(notesList[0].text).toBe('From notes field');
    expect(notesList[1].text).toBe('Existing note');
  });

  it('preserves plain text notes without parsing', () => {
    const fixture = TestBed.createComponent(LeadDetailComponent);
    fixture.detectChanges();
    httpMock.expectOne('/api/v1/admin/leads/lead-1').flush(makeLeadDetail({ notes: 'Interested in restaurant tier' }));
    fixture.detectChanges();
    expect(fixture.componentInstance.lead()?.notes).toBe('Interested in restaurant tier');
    expect(fixture.componentInstance.lead()?.notesList.length).toBe(0);
  });

  // BUG 2: next-stage computed signals
  it('nextStage returns contacted when status is new', () => {
    const fixture = setup('new');
    expect(fixture.componentInstance.nextStage()).toBe('contacted');
  });

  it('nextStage returns meeting_scheduled when status is contacted', () => {
    const fixture = setup('contacted');
    expect(fixture.componentInstance.nextStage()).toBe('meeting_scheduled');
  });

  it('nextStage returns building when status is meeting_scheduled', () => {
    const fixture = setup('meeting_scheduled');
    expect(fixture.componentInstance.nextStage()).toBe('building');
  });

  it('nextStage returns preview_sent when status is building', () => {
    const fixture = setup('building');
    expect(fixture.componentInstance.nextStage()).toBe('preview_sent');
  });

  it('nextStage returns approved when status is preview_sent', () => {
    const fixture = setup('preview_sent');
    expect(fixture.componentInstance.nextStage()).toBe('approved');
  });

  it('nextStage returns null for terminal stages', () => {
    const fixture = setup('approved');
    expect(fixture.componentInstance.nextStage()).toBeNull();
    fixture.componentInstance.lead.update((l) => l ? { ...l, status: 'live' } : l);
    expect(fixture.componentInstance.nextStage()).toBeNull();
    fixture.componentInstance.lead.update((l) => l ? { ...l, status: 'lost' } : l);
    expect(fixture.componentInstance.nextStage()).toBeNull();
  });

  it('header shows Mark as Contacted button when status is new', () => {
    const fixture = setup('new');
    const btn = fixture.nativeElement.querySelector('.sa-lead-detail__actions .sa-btn--secondary') as HTMLElement;
    expect(btn).toBeTruthy();
    expect(btn.textContent).toContain('lead.action.mark_contacted');
  });

  it('header shows Schedule Demo button when status is contacted', () => {
    const fixture = setup('contacted');
    const btn = fixture.nativeElement.querySelector('.sa-lead-detail__actions .sa-btn--secondary') as HTMLElement;
    expect(btn).toBeTruthy();
    expect(btn.textContent).toContain('lead.action.schedule_demo');
  });

  it('next-stage button for contacted status transitions to meeting_scheduled', () => {
    const fixture = setup('contacted');
    const btn = fixture.nativeElement.querySelector('.sa-lead-detail__actions .sa-btn--secondary') as HTMLElement;
    btn.click();
    const stageReq = httpMock.expectOne('/api/v1/admin/leads/lead-1/status');
    expect(stageReq.request.body.status).toBe('meeting_scheduled');
    stageReq.flush(makeLeadDetail({ status: 'meeting_scheduled' }));
    httpMock.expectOne('/api/v1/admin/leads/lead-1').flush(makeLeadDetail({ status: 'meeting_scheduled' }));
  });

  it('next-stage button for new status transitions to contacted', () => {
    const fixture = setup('new');
    const btn = fixture.nativeElement.querySelector('.sa-lead-detail__actions .sa-btn--secondary') as HTMLElement;
    btn.click();
    const stageReq = httpMock.expectOne('/api/v1/admin/leads/lead-1/status');
    expect(stageReq.request.body.status).toBe('contacted');
    stageReq.flush(makeLeadDetail({ status: 'contacted' }));
    httpMock.expectOne('/api/v1/admin/leads/lead-1').flush(makeLeadDetail({ status: 'contacted' }));
  });

  it('Mark as Won button shows only when status is approved', () => {
    const fixture = setup('new');
    expect(fixture.nativeElement.querySelector('.sa-lead-detail__actions .sa-btn--primary')).toBeNull();

    fixture.componentInstance.lead.update((l) => l ? { ...l, status: 'approved' } : l);
    fixture.detectChanges();
    const wonBtn = fixture.nativeElement.querySelector('.sa-lead-detail__actions .sa-btn--primary') as HTMLElement;
    expect(wonBtn).toBeTruthy();
    expect(wonBtn.textContent).toContain('lead.mark_won');
  });

  it('no next-stage button shown for approved status (only Mark as Won)', () => {
    const fixture = setup('approved');
    const secBtn = fixture.nativeElement.querySelector('.sa-lead-detail__actions .sa-btn--secondary');
    expect(secBtn).toBeNull();
  });

  it('Mark as Lost button hidden for live and lost stages', () => {
    const fixture = setup('live');
    expect(fixture.nativeElement.querySelector('.sa-btn--danger')).toBeNull();

    fixture.componentInstance.lead.update((l) => l ? { ...l, status: 'lost' } : l);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.sa-btn--danger')).toBeNull();
  });

  // BUG 1: planId completely omitted when empty
  it('confirmConvert omits planId from body when no plan is selected', () => {
    const fixture = setup();
    const comp = fixture.componentInstance;
    comp.convertSubdomain.set('pizza-palace');
    comp.convertPlanId.set('');
    comp.confirmConvert();

    const req = httpMock.expectOne('/api/v1/admin/leads/lead-1/convert');
    expect(req.request.method).toBe('POST');
    expect(Object.keys(req.request.body)).not.toContain('planId');
    req.flush({ tenantId: 'tenant-abc' });
  });

  it('confirmConvert includes planId in body when a valid UUID plan is selected', () => {
    const fixture = setup();
    const comp = fixture.componentInstance;
    comp.convertSubdomain.set('pizza-palace');
    comp.convertPlanId.set('a1b2c3d4-e5f6-7890-abcd-ef1234567890');
    comp.confirmConvert();

    const req = httpMock.expectOne('/api/v1/admin/leads/lead-1/convert');
    expect(req.request.body['planId']).toBe('a1b2c3d4-e5f6-7890-abcd-ef1234567890');
    req.flush({ tenantId: 'tenant-abc' });
  });

  it('markWon loads plans from API and populates dialog options', () => {
    const fixture = setup();
    const comp = fixture.componentInstance;
    comp.lead.update((l) => l ? { ...l, status: 'approved' } : l);
    fixture.detectChanges();

    comp.markWon();
    const plansReq = httpMock.expectOne('/api/v1/admin/subscription-plans');
    plansReq.flush([
      { id: 'plan-uuid-1', name: 'Starter', description: null, isVisible: true, isHighlighted: false, billingModel: 'flat', monthlyPrice: 0, annualPrice: 0, commissionRate: 0, trialDays: 0, featureFlags: [] },
    ]);
    fixture.detectChanges();

    expect(comp.plans().length).toBe(1);
    expect(comp.plans()[0].id).toBe('plan-uuid-1');
  });

  it('convert button is enabled with only subdomain (planId optional)', () => {
    const fixture = setup();
    fixture.componentInstance.showConvertDialog.set(true);
    fixture.componentInstance.convertSubdomain.set('pizza-palace');
    fixture.componentInstance.convertPlanId.set('');
    fixture.detectChanges();

    const convertBtn = fixture.nativeElement.querySelector('.sa-modal .sa-btn--primary') as HTMLButtonElement;
    expect(convertBtn.disabled).toBeFalse();
  });

  it('addNote prepends note to notesList', () => {
    const fixture = setup();
    const comp = fixture.componentInstance;
    comp.newNote.set('Great lead');
    comp.addNote();

    const req = httpMock.expectOne('/api/v1/admin/leads/lead-1/notes');
    expect(req.request.body.text).toBe('Great lead');
    req.flush({ id: 'new-note', text: 'Great lead', authorName: 'Admin', createdAt: '2026-06-01T10:00:00Z' });

    expect(comp.lead()?.notesList[0].text).toBe('Great lead');
    expect(comp.newNote()).toBe('');
  });
});
