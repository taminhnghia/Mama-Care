export type Language = 'vi' | 'en';
export type EnvironmentMode = 'demo' | 'staging' | 'production';

export type UserRole =
  | 'guest'
  | 'registered_customer'
  | 'expecting_mother'
  | 'postpartum_mother'
  | 'family_member'
  | 'affiliate'
  | 'retailer'
  | 'pharmacy'
  | 'distributor'
  | 'sales_rep'
  | 'customer_service'
  | 'marketing_staff'
  | 'content_reviewer'
  | 'qualified_expert'
  | 'warehouse_staff'
  | 'finance_staff'
  | 'company_manager'
  | 'company_admin'
  | 'platform_super_admin';

export interface AuthUser {
  id: string;
  tenantId: string;
  companyId: string;
  displayName: string;
  email: string;
  roles: UserRole[];
  membershipTier: 'Mama Bronze' | 'Mama Silver' | 'Mama Gold' | 'Mama Platinum';
  pointsBalance: number;
  b2bApproved?: boolean;
  affiliateCode?: string;
  uid?: string;
  photoURL?: string;
  authProvider?: 'google' | 'demo';
  marketingConsent?: boolean;
}

export interface ProductVariant {
  id: string;
  sku: string;
  barcode: string;
  label: string;
  priceVnd: number;
  promoPriceVnd?: number;
  wholesalePriceVnd: number;
  moq: number;
  stockAvailable: number;
  lotCode: string;
  mfgDate: string;
  expiryDate: string;
  expiryStatus: 'normal' | 'near_expiry' | 'expired' | 'recalled';
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  nameEn: string;
  categorySlug: string;
  categoryName: string;
  collectionSlug: string;
  shortDesc: string;
  description: string;
  spec: string;
  images: string[];
  badgeText?: string;
  audience: string;
  ingredientsNote: string;
  nutritionNote: string;
  usageInstructions: string;
  storageInstructions: string;
  warnings: string;
  manufacturer: string;
  complianceStatus: 'demo_placeholder' | 'pending_verification' | 'approved';
  variants: ProductVariant[];
  faq: { q: string; a: string }[];
  isCombo?: boolean;
  isGiftSet?: boolean;
}

export interface ProductCategory {
  slug: string;
  name: string;
  nameEn: string;
  description: string;
  image: string;
}

export interface ProductCollection {
  slug: string;
  name: string;
  nameEn: string;
  description: string;
  image: string;
  productSlugs: string[];
}

export interface AcademyArticle {
  id: string;
  slug: string;
  title: string;
  categorySlug: string;
  categoryName: string;
  excerpt: string;
  content: string[];
  authorName: string;
  reviewerName: string;
  reviewStatus: 'Draft' | 'Editorial Review' | 'Medical/Compliance Review' | 'Approved' | 'Scheduled' | 'Published' | 'Archived';
  updatedAt: string;
  readTimeMin: number;
  sourceNote: string;
  image: string;
  stage?: 'pre-pregnancy' | 'pregnancy' | 'postpartum';
  weekRange?: [number, number];
}

export interface CommunityGroup {
  slug: string;
  name: string;
  description: string;
  topic: string;
  privacyNote: string;
}

export interface CommunityPost {
  id: string;
  groupSlug: string;
  authorAlias: string;
  title: string;
  body: string;
  createdAt: string;
  status: 'published' | 'flagged' | 'hidden';
  reactions: number;
  comments: { id: string; authorAlias: string; body: string; createdAt: string }[];
  isDemoTemplate?: boolean;
}

export interface OrderItemInput {
  productId: string;
  variantId: string;
  quantity: number;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  tenantId: string;
  companyId: string;
  channel: 'D2C' | 'B2B' | 'Affiliate' | 'Gift';
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  shippingAddress: string;
  deliveryOption: 'standard' | 'express' | 'pickup';
  paymentMethod: 'cod' | 'bank_transfer' | 'vietqr';
  paymentStatus: 'unpaid' | 'pending_verification' | 'demo_confirmed' | 'paid';
  orderStatus: 'pending' | 'confirmed' | 'preparing' | 'shipping' | 'delivered' | 'cancelled' | 'returned';
  items: Array<{
    productId: string;
    variantId: string;
    sku: string;
    name: string;
    label: string;
    unitPriceVnd: number;
    quantity: number;
    lineTotalVnd: number;
  }>;
  subtotalVnd: number;
  discountVnd: number;
  shippingFeeVnd: number;
  totalVnd: number;
  voucherCode?: string;
  loyaltyPointsEarned: number;
  loyaltyPointsRedeemed: number;
  affiliateRef?: string;
  giftMessage?: string;
  invoiceRequested?: boolean;
  idempotencyKey: string;
  isDemo: boolean;
  createdAt: string;
  statusHistory: { status: string; note: string; at: string }[];
}

export interface IntegrationConnection {
  id: 'nexo_erp' | 'vinaoffice' | 'socivi' | 'n8n' | 'payment_gateway' | 'shipping_carrier';
  name: string;
  category: string;
  url: string;
  status: 'Not Connected' | 'Demo Mode' | 'Pending Configuration' | 'Connected';
  lastSyncAt?: string;
  description: string;
  capabilities: string[];
}

export interface FeatureFlags {
  commerce: boolean;
  b2b: boolean;
  affiliate: boolean;
  loyalty: boolean;
  subscription: boolean;
  community: boolean;
  mamaJourney: boolean;
  mamaTools: boolean;
  aiAssistant: boolean;
  nexoIntegration: boolean;
  vinaOfficeIntegration: boolean;
  sociviIntegration: boolean;
  onlinePayment: boolean;
  shippingIntegration: boolean;
  notifications: boolean;
  marketingAutomation: boolean;
}

export interface HomepageSectionConfig {
  id: string;
  label: string;
  enabled: boolean;
  order: number;
}

export interface BrandSettings {
  tenantId: string;
  companyName: string;
  brandName: string;
  domain: string;
  taglineVi: string;
  taglineEn: string;
  currency: string;
  timezone: string;
  environment: EnvironmentMode;
  announcementText: string;
  supportEmail: string;
  supportPhone: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  homepageSections: HomepageSectionConfig[];
}

export interface MonthlyPlanRow {
  month: number;
  label: string;
  targetRevenueVnd: number;
  marketingBudgetVnd: number;
  expectedContributionBeforeMktVnd: number;
  expectedContributionAfterMktVnd: number;
  actualRevenueVnd: number | null;
  dataTag: 'PLAN_ASSUMPTION' | 'DEMO_RECORD';
}

export interface BusinessPlanScenario {
  id: string;
  name: string;
  isPlanningAssumption: true;
  disclaimer: string;
  targetRevenueVnd: number;
  proposedMarketingBudgetVnd: number;
  expectedContributionBeforeMktVnd: number;
  expectedContributionAfterMktVnd: number;
  expectedMarketingRoiPct: number;
  monthlyTargets: MonthlyPlanRow[];
}

export interface AuditLogEntry {
  id: string;
  at: string;
  actor: string;
  role: string;
  action: string;
  resource: string;
  tenantId: string;
  detail: string;
}

export interface VoucherRecord {
  code: string;
  label: string;
  discountType: 'percent' | 'fixed';
  value: number;
  minOrderVnd: number;
  maxDiscountVnd: number;
  active: boolean;
}

export interface AffiliateRecord {
  id: string;
  name: string;
  email: string;
  code: string;
  status: 'pending' | 'approved' | 'rejected';
  channel: string;
  pendingCommissionVnd: number;
  approvedCommissionVnd: number;
  reversedCommissionVnd: number;
  totalOrders: number;
  joinedAt: string;
}

export interface B2BAccountRecord {
  id: string;
  businessName: string;
  accountType: 'Nhà thuốc' | 'Cửa hàng mẹ và bé' | 'Đại lý' | 'Nhà phân phối' | 'Đối tác bán lẻ' | 'Đối tác tổ chức';
  taxCode: string;
  contactName: string;
  phone: string;
  status: 'pending' | 'approved' | 'suspended';
  tier: 'Tier A' | 'Tier B' | 'Standard';
  creditLimitVnd: number;
  receivablesVnd: number;
  assignedSalesRep: string;
  tenantId: string;
}
