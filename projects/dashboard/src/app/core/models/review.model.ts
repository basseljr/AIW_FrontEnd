export type ReviewStatus = 'pending' | 'approved' | 'hidden' | 'flagged' | 'rejected';

export interface Review {
  id: string;
  productId: string;
  productNameEn: string | null;
  productNameAr: string | null;
  customerId: string;
  customerName: string | null;
  rating: number;
  text: string | null;
  status: ReviewStatus;
  tenantResponse: string | null;
  respondedAt: string | null;
  createdAt: string;
  updatedAt: string;
  isVerifiedPurchase: boolean;
}

export interface ReviewSummary {
  averageRating: number;
  totalReviews: number;
  fiveStarCount: number;
  oneStarCount: number;
}

export interface ReviewListResult {
  items: Review[];
  page: number;
  pageSize: number;
  totalCount: number;
}

export interface ReviewListQuery {
  status?: ReviewStatus | '';
  rating?: number | null;
  fromDate?: string | null;
  toDate?: string | null;
  page?: number;
  pageSize?: number;
}
