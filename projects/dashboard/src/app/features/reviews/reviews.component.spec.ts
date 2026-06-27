import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';

import { LanguageToggleService } from '@shared/i18n';
import { ReviewsService } from '../../core/services/reviews.service';
import { Review, ReviewListResult, ReviewSummary } from '../../core/models/review.model';
import { ReviewsComponent } from './reviews.component';

class MockLoader implements TranslateLoader {
  getTranslation() {
    return of({});
  }
}

const SUMMARY: ReviewSummary = {
  averageRating: 4.2,
  totalReviews: 12,
  fiveStarCount: 7,
  oneStarCount: 1,
};

function buildReview(overrides: Partial<Review> = {}): Review {
  return {
    id: 'rev-1',
    productId: 'prod-1',
    productNameEn: 'Test Product',
    productNameAr: 'منتج تجريبي',
    customerId: 'cust-1',
    customerName: 'Customer One',
    rating: 5,
    text: 'Great product',
    status: 'pending',
    tenantResponse: null,
    respondedAt: null,
    createdAt: '2026-06-01T10:00:00.000Z',
    updatedAt: '2026-06-01T10:00:00.000Z',
    isVerifiedPurchase: true,
    ...overrides,
  };
}

function buildList(items: Review[], totalCount = items.length): ReviewListResult {
  return { items, page: 1, pageSize: 20, totalCount };
}

function buildFixture() {
  const review1 = buildReview({ id: 'rev-1' });
  const review2 = buildReview({ id: 'rev-2', rating: 3, status: 'approved' });

  const mockService = {
    getReviews: jasmine.createSpy('getReviews').and.returnValue(of(buildList([review1, review2]))),
    getSummary: jasmine.createSpy('getSummary').and.returnValue(of(SUMMARY)),
    updateStatus: jasmine
      .createSpy('updateStatus')
      .and.callFake((id: string, status: string) =>
        of(buildReview({ id, status: status as Review['status'] })),
      ),
    reply: jasmine
      .createSpy('reply')
      .and.callFake((id: string, text: string) =>
        of(buildReview({ id, tenantResponse: text, respondedAt: '2026-06-02T10:00:00.000Z' })),
      ),
  };

  TestBed.configureTestingModule({
    imports: [
      ReviewsComponent,
      TranslateModule.forRoot({ loader: { provide: TranslateLoader, useClass: MockLoader } }),
    ],
    providers: [
      provideHttpClient(),
      provideHttpClientTesting(),
      { provide: ReviewsService, useValue: mockService },
      LanguageToggleService,
    ],
  });

  return { fixture: TestBed.createComponent(ReviewsComponent), mockService };
}

describe('ReviewsComponent', () => {
  it('renders without error', fakeAsync(() => {
    const { fixture } = buildFixture();
    fixture.detectChanges();
    tick();
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  }));

  it('fires getReviews on init', fakeAsync(() => {
    const { fixture, mockService } = buildFixture();
    fixture.detectChanges();
    tick();
    expect(mockService.getReviews).toHaveBeenCalled();
    expect(fixture.componentInstance.items().length).toBe(2);
  }));

  it('fires getSummary on init', fakeAsync(() => {
    const { fixture, mockService } = buildFixture();
    fixture.detectChanges();
    tick();
    expect(mockService.getSummary).toHaveBeenCalled();
    expect(fixture.componentInstance.summary().totalReviews).toBe(12);
  }));

  it('reloads when rating filter changes', fakeAsync(() => {
    const { fixture, mockService } = buildFixture();
    fixture.detectChanges();
    tick();
    mockService.getReviews.calls.reset();
    fixture.componentInstance.onRatingChange(4);
    tick();
    expect(mockService.getReviews).toHaveBeenCalled();
    const args = mockService.getReviews.calls.mostRecent().args[0];
    expect(args.rating).toBe(4);
    expect(fixture.componentInstance.page()).toBe(1);
  }));

  it('reloads when status filter changes', fakeAsync(() => {
    const { fixture, mockService } = buildFixture();
    fixture.detectChanges();
    tick();
    mockService.getReviews.calls.reset();
    fixture.componentInstance.onStatusChange('flagged');
    tick();
    const args = mockService.getReviews.calls.mostRecent().args[0];
    expect(args.status).toBe('flagged');
  }));

  it('calls updateStatus when publishing', fakeAsync(() => {
    const { fixture, mockService } = buildFixture();
    fixture.detectChanges();
    tick();
    const review = fixture.componentInstance.items()[0];
    fixture.componentInstance.updateStatus(review, 'approved');
    tick();
    expect(mockService.updateStatus).toHaveBeenCalledWith(review.id, 'approved');
  }));

  it('calls updateStatus when hiding', fakeAsync(() => {
    const { fixture, mockService } = buildFixture();
    fixture.detectChanges();
    tick();
    const review = fixture.componentInstance.items()[0];
    fixture.componentInstance.updateStatus(review, 'hidden');
    tick();
    expect(mockService.updateStatus).toHaveBeenCalledWith(review.id, 'hidden');
  }));

  it('calls updateStatus when flagging', fakeAsync(() => {
    const { fixture, mockService } = buildFixture();
    fixture.detectChanges();
    tick();
    const review = fixture.componentInstance.items()[0];
    fixture.componentInstance.updateStatus(review, 'flagged');
    tick();
    expect(mockService.updateStatus).toHaveBeenCalledWith(review.id, 'flagged');
  }));

  it('opens, submits, and closes the reply dialog', fakeAsync(() => {
    const { fixture, mockService } = buildFixture();
    fixture.detectChanges();
    tick();
    const review = fixture.componentInstance.items()[0];
    fixture.componentInstance.openReply(review);
    expect(fixture.componentInstance.replyTarget()).toEqual(review);

    fixture.componentInstance.replyText.set('Thank you!');
    fixture.componentInstance.submitReply();
    tick();
    expect(mockService.reply).toHaveBeenCalledWith(review.id, 'Thank you!');
    expect(fixture.componentInstance.replyTarget()).toBeNull();
  }));

  it('changes pages when changePage is invoked', fakeAsync(() => {
    const { fixture, mockService } = buildFixture();
    mockService.getReviews.and.returnValue(
      of({ items: [buildReview()], page: 1, pageSize: 20, totalCount: 50 } as ReviewListResult),
    );
    fixture.detectChanges();
    tick();
    mockService.getReviews.calls.reset();
    fixture.componentInstance.changePage(2);
    tick();
    expect(mockService.getReviews).toHaveBeenCalled();
    const args = mockService.getReviews.calls.mostRecent().args[0];
    expect(args.page).toBe(2);
    expect(fixture.componentInstance.page()).toBe(2);
  }));
});
