// ── General Settings ───────────────────────────────────────────────────────────

export interface BusinessHour {
  dayOfWeek: number;
  openTime: string;
  closeTime: string;
  isClosed: boolean;
}

export interface GeneralSettings {
  preparationTime: number;
  businessHours: BusinessHour[];
}

// ── Delivery Settings ──────────────────────────────────────────────────────────

export interface DeliveryDistanceTier {
  upToKm: number;
  fee: number;
}

export interface DeliverySettings {
  minOrderAmount: number;
  freeDeliveryThreshold: number | null;
  deliveryFeeType: 'flat' | 'distance' | 'free';
  flatDeliveryFee: number | null;
  maxDeliveryDistanceKm: number | null;
  estimatedDeliveryMinutes: number | null;
  distanceTiers: DeliveryDistanceTier[];
  deliveryNotes: string | null;
}

// ── SEO Settings ───────────────────────────────────────────────────────────────

export interface SeoSettings {
  metaTitleEn: string | null;
  metaTitleAr: string | null;
  metaDescriptionEn: string | null;
  metaDescriptionAr: string | null;
  keywords: string | null;
  googleAnalyticsId: string | null;
  facebookPixelId: string | null;
  canonicalUrl: string | null;
}

// ── Social Links ───────────────────────────────────────────────────────────────

export interface SocialLinks {
  instagram: string | null;
  twitter: string | null;
  facebook: string | null;
  whatsapp: string | null;
  tiktok: string | null;
}

// ── Branding ───────────────────────────────────────────────────────────────────

export interface BrandingSettings {
  logoUrl: string | null;
  faviconUrl: string | null;
  coverPhotoUrl: string | null;
  primaryColor: string | null;
  headerFooterColor: string | null;
}

// ── Order Settings ─────────────────────────────────────────────────────────────

export interface OrderSettings {
  autoConfirmOrders: boolean;
  allowDelivery: boolean;
  allowPickup: boolean;
  allowDineIn: boolean;
  orderNumberPrefix: string | null;
  schedulingEnabled: boolean;
}

// ── Loyalty ────────────────────────────────────────────────────────────────────

export interface LoyaltySettings {
  isEnabled: boolean;
  pointsName: string;
  earnRate: number;
  redeemRate: number;
  minRedeemPoints: number;
}

// ── Tax Settings ────────────────────────────────────────────────────────────────

export interface TaxSettings {
  isEnabled: boolean;
  taxNameEn: string | null;
  taxNameAr: string | null;
  taxRate: number;
  taxInclusive: boolean;
  registrationNumber: string | null;
}

// ── Notification Settings ──────────────────────────────────────────────────────

export interface NotificationChannelSettings {
  email: boolean;
  sms: boolean;
  push: boolean;
}

export interface NotificationSettings {
  newOrder: NotificationChannelSettings;
  orderStatusUpdate: NotificationChannelSettings;
  newCustomer: NotificationChannelSettings;
  lowStock: NotificationChannelSettings;
  paymentReceived: NotificationChannelSettings;
  orderCancelled: NotificationChannelSettings;
}

// ── Payment Settings ───────────────────────────────────────────────────────────

export interface PaymentMethod {
  key: string;
  isEnabled: boolean;
}

export interface PaymentSettings {
  methods: PaymentMethod[];
}

// ── Staff & Access Settings ────────────────────────────────────────────────────

export interface StaffAccessSettings {
  defaultInviteRole: string;
  requireEmailVerification: boolean;
  autoApproveStaff: boolean;
  sessionTimeoutMinutes: number;
  restrictByIp: boolean;
  allowedIpRanges: string[];
}

// ── Payment Gateway Configuration ─────────────────────────────────────────────

export interface PaymentGatewayConfig {
  id: string;
  providerKey: 'myfatoorah' | 'tap';
  isActive: boolean;
  isLiveMode: boolean;
  apiKeyMasked: string | null;
  webhookSecretMasked: string | null;
  merchantId: string | null;
  enabledMethods: string[];
  displayName: string | null;
  sortOrder: number;
}

export interface PaymentGatewayConfigInput {
  providerKey: 'myfatoorah' | 'tap';
  isActive: boolean;
  isLiveMode: boolean;
  apiKey: string;
  webhookSecret: string;
  merchantId: string | null;
  enabledMethods: string[];
  displayName: string | null;
}

export interface PaymentConfigTestResult {
  success: boolean;
  message: string;
}

// ── Danger Zone (M44) ──────────────────────────────────────────────────────────

export interface DangerZoneStatus {
  isStorefrontSuspended: boolean;
  deletionRequestedAt: string | null;
  deletionScheduledAt: string | null;
}

// ── Bank Details ──────────────────────────────────────────────────────────────

export interface BankDetails {
  accountHolderName: string;
  bankName: string;
  iban: string;
  accountNumber: string;
  swiftBic: string | null;
  bankEmail: string | null;
}

// ── Integration Settings ───────────────────────────────────────────────────────

export interface IntegrationSettings {
  googleAnalyticsId: string | null;
  facebookPixelId: string | null;
  whatsappBusinessNumber: string | null;
  customDomain: string | null;
  webhookUrl: string | null;
}
