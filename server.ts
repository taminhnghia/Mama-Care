import 'dotenv/config';
import express from 'express';
import crypto from 'crypto';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { z } from 'zod';
import { GoogleGenAI } from '@google/genai';
import {
  APPROVED_POLICIES_KNOWLEDGE,
  DEFAULT_BRAND_SETTINGS,
  DEFAULT_FEATURE_FLAGS,
  DEMO_ARTICLES,
  DEMO_PRODUCTS,
  DEMO_VOUCHERS,
  DEMO_WMS_BATCHES,
  INITIAL_AFFILIATES,
  INITIAL_B2B_ACCOUNTS,
  INITIAL_COMMUNITY_POSTS,
  INITIAL_INTEGRATIONS,
  SEEDED_BUSINESS_PLAN,
} from './src/data/seedData.ts';
import type {
  AcademyArticle,
  AffiliateRecord,
  AuditLogEntry,
  AuthUser,
  B2BAccountRecord,
  BrandSettings,
  BusinessPlanScenario,
  CommunityPost,
  FeatureFlags,
  IntegrationConnection,
  OrderRecord,
  Product,
  UserRole,
} from './src/types/domain.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);

// Server-side secret: read env var or generate ephemeral CSPRNG secret in memory
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const ADMIN_PASSCODE = process.env.ADMIN_PASSCODE || '';
let claimedAdminHash: string | null = null;

// Shared Gemini client (server-side only, never exposed to browser)
const geminiClient = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

// In-memory store for Demo Mode (reset on restart; PostgreSQL migration provided in db/schema.sql)
const state = {
  brandSettings: structuredClone(DEFAULT_BRAND_SETTINGS) as BrandSettings,
  featureFlags: structuredClone(DEFAULT_FEATURE_FLAGS) as FeatureFlags,
  products: structuredClone(DEMO_PRODUCTS) as Product[],
  articles: structuredClone(DEMO_ARTICLES) as AcademyArticle[],
  posts: structuredClone(INITIAL_COMMUNITY_POSTS) as CommunityPost[],
  orders: [] as OrderRecord[],
  idempotencyMap: new Map<string, string>(),
  affiliates: structuredClone(INITIAL_AFFILIATES) as AffiliateRecord[],
  b2bAccounts: structuredClone(INITIAL_B2B_ACCOUNTS) as B2BAccountRecord[],
  integrations: structuredClone(INITIAL_INTEGRATIONS) as IntegrationConnection[],
  businessPlan: structuredClone(SEEDED_BUSINESS_PLAN) as BusinessPlanScenario,
  auditLogs: [
    {
      id: 'aud-1',
      at: new Date().toISOString(),
      actor: 'System',
      role: 'platform',
      action: 'BOOT_DEMO_MODE',
      resource: 'mama-care-360',
      tenantId: DEFAULT_BRAND_SETTINGS.tenantId,
      detail: 'Khởi tạo môi trường Demo V1.0 — chưa kết nối NEXO ERP, VinaOffice hoặc Socivi.',
    },
  ] as AuditLogEntry[],
  newsletterSubscribers: [] as string[],
  contactMessages: [] as Array<{ id: string; name: string; email: string; message: string; at: string }>,
};

// Reflect real server env connection state (never fabricate Connected status)
if (process.env.NEXO_ERP_BASE_URL && process.env.NEXO_ERP_API_KEY) {
  const nexo = state.integrations.find((i) => i.id === 'nexo_erp');
  if (nexo) nexo.status = 'Pending Configuration';
}
if (process.env.SOCIVI_API_BASE_URL && process.env.SOCIVI_API_TOKEN) {
  const socivi = state.integrations.find((i) => i.id === 'socivi');
  if (socivi) socivi.status = 'Pending Configuration';
}
if (process.env.N8N_WEBHOOK_URL) {
  const n8n = state.integrations.find((i) => i.id === 'n8n');
  if (n8n) n8n.status = 'Pending Configuration';
}

// Registered demo users (password hashes stored in memory via scrypt)
interface StoredUser extends AuthUser {
  passwordHash: string;
}
const usersByEmail = new Map<string, StoredUser>();

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derived = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuf, derived);
}

function signToken(user: AuthUser): string {
  const payload = Buffer.from(
    JSON.stringify({
      sub: user.id,
      email: user.email,
      displayName: user.displayName,
      roles: user.roles,
      tenantId: user.tenantId,
      companyId: user.companyId,
      membershipTier: user.membershipTier,
      pointsBalance: user.pointsBalance,
      b2bApproved: user.b2bApproved,
      affiliateCode: user.affiliateCode,
      exp: Date.now() + 1000 * 60 * 60 * 12,
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token: string | undefined): AuthUser | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!parsed.exp || parsed.exp < Date.now()) return null;
    return {
      id: parsed.sub,
      tenantId: parsed.tenantId,
      companyId: parsed.companyId,
      displayName: parsed.displayName,
      email: parsed.email,
      roles: parsed.roles,
      membershipTier: parsed.membershipTier,
      pointsBalance: parsed.pointsBalance,
      b2bApproved: parsed.b2bApproved,
      affiliateCode: parsed.affiliateCode,
    };
  } catch {
    return null;
  }
}

function getRequestUser(req: express.Request): AuthUser | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return verifyToken(header.slice(7));
}

function isAdminUser(user: AuthUser | null): boolean {
  if (!user) return false;
  return user.roles.some((r) =>
    ['platform_super_admin', 'company_admin', 'company_manager', 'marketing_staff', 'content_reviewer', 'warehouse_staff', 'finance_staff'].includes(r)
  );
}

function addAudit(actor: string, role: string, action: string, resource: string, detail: string) {
  state.auditLogs.unshift({
    id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    at: new Date().toISOString(),
    actor,
    role,
    action,
    resource,
    tenantId: state.brandSettings.tenantId,
    detail,
  });
  if (state.auditLogs.length > 200) state.auditLogs.length = 200;
}

const app = express();
app.use(express.json({ limit: '1mb' }));

// Basic security headers
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Simple per-IP in-memory rate limit for AI & auth mutations
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(key);
  if (!bucket || bucket.resetAt < now) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= max) return false;
  bucket.count += 1;
  return true;
}

// ---------- Public Bootstrap & Catalog ----------
app.get('/api/bootstrap', (_req, res) => {
  res.json({
    environment: state.brandSettings.environment,
    brandSettings: state.brandSettings,
    featureFlags: state.featureFlags,
    adminClaimed: Boolean(ADMIN_PASSCODE) || Boolean(claimedAdminHash),
    aiConfigured: Boolean(geminiClient),
  });
});

app.get('/api/products', (req, res) => {
  const q = String(req.query.q || '').trim().toLowerCase();
  const category = String(req.query.category || '').trim();
  const collection = String(req.query.collection || '').trim();
  const filtered = state.products.filter((p) => {
    if (category && p.categorySlug !== category) return false;
    if (collection && p.collectionSlug !== collection) return false;
    if (q) {
      const hay = `${p.name} ${p.nameEn} ${p.shortDesc} ${p.categoryName}`.toLowerCase();
      return hay.includes(q);
    }
    return true;
  });
  res.json({ items: filtered, isDemo: true });
});

app.get('/api/products/:slug', (req, res) => {
  const product = state.products.find((p) => p.slug === req.params.slug);
  if (!product) return res.status(404).json({ error: 'Không tìm thấy sản phẩm' });
  res.json({ product, isDemo: true });
});

app.get('/api/articles', (_req, res) => {
  res.json({ items: state.articles });
});

app.get('/api/community', (_req, res) => {
  res.json({ items: state.posts.filter((p) => p.status === 'published') });
});

app.post('/api/community/posts', (req, res) => {
  const schema = z.object({
    groupSlug: z.string().min(1).max(80),
    authorAlias: z.string().trim().min(2).max(60),
    title: z.string().trim().min(4).max(160),
    body: z.string().trim().min(8).max(1500),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Vui lòng nhập đầy đủ thông tin bài viết hợp lệ.' });
  const post: CommunityPost = {
    id: `post-${Date.now()}`,
    groupSlug: parsed.data.groupSlug,
    authorAlias: parsed.data.authorAlias,
    title: parsed.data.title,
    body: parsed.data.body,
    createdAt: new Date().toISOString().slice(0, 10),
    status: 'published',
    reactions: 0,
    comments: [],
  };
  state.posts.unshift(post);
  addAudit(parsed.data.authorAlias, 'community', 'CREATE_POST', post.id, post.title);
  res.status(201).json({ post });
});

app.post('/api/community/posts/:id/comments', (req, res) => {
  const schema = z.object({
    authorAlias: z.string().trim().min(2).max(60),
    body: z.string().trim().min(2).max(600),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Nội dung bình luận chưa hợp lệ.' });
  const post = state.posts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: 'Không tìm thấy bài viết.' });
  const comment = {
    id: `cmt-${Date.now()}`,
    authorAlias: parsed.data.authorAlias,
    body: parsed.data.body,
    createdAt: new Date().toISOString().slice(0, 10),
  };
  post.comments.push(comment);
  res.status(201).json({ comment });
});

app.post('/api/community/posts/:id/report', (req, res) => {
  const schema = z.object({ reason: z.string().trim().min(3).max(200) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Vui lòng chọn lý do báo cáo.' });
  const post = state.posts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: 'Không tìm thấy bài viết.' });
  post.status = 'flagged';
  addAudit('member', 'community', 'REPORT_POST', post.id, parsed.data.reason);
  res.json({ ok: true, message: 'Đã ghi nhận báo cáo để ban quản trị xem xét.' });
});

// ---------- Authentication & RBAC ----------
app.post('/api/auth/register', (req, res) => {
  if (!checkRateLimit(`reg:${req.ip}`, 20, 60_000)) {
    return res.status(429).json({ error: 'Quá nhiều yêu cầu, vui lòng thử lại sau.' });
  }
  const schema = z.object({
    displayName: z.string().trim().min(2).max(80),
    email: z.string().trim().email(),
    password: z.string().min(6).max(128),
    requestedRole: z.enum(['registered_customer', 'affiliate', 'retailer', 'pharmacy', 'distributor']).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Thông tin đăng ký chưa hợp lệ.' });
  const email = parsed.data.email.toLowerCase();
  if (usersByEmail.has(email)) return res.status(409).json({ error: 'Email này đã tồn tại trong phiên Demo.' });

  const roles: UserRole[] = ['registered_customer'];
  if (parsed.data.requestedRole && parsed.data.requestedRole !== 'registered_customer') {
    roles.push(parsed.data.requestedRole);
  }
  const user: StoredUser = {
    id: `usr-${Date.now()}`,
    tenantId: state.brandSettings.tenantId,
    companyId: 'comp-quochung',
    displayName: parsed.data.displayName,
    email,
    roles,
    membershipTier: 'Mama Bronze',
    pointsBalance: 0,
    b2bApproved: false,
    passwordHash: hashPassword(parsed.data.password),
  };
  usersByEmail.set(email, user);
  const { passwordHash: _omit, ...publicUser } = user;
  addAudit(publicUser.email, roles.join(','), 'REGISTER', publicUser.id, 'Đăng ký tài khoản Demo');
  res.status(201).json({ token: signToken(publicUser), user: publicUser });
});

app.post('/api/auth/login', (req, res) => {
  if (!checkRateLimit(`login:${req.ip}`, 30, 60_000)) {
    return res.status(429).json({ error: 'Quá nhiều yêu cầu đăng nhập.' });
  }
  const schema = z.object({
    email: z.string().trim().email(),
    password: z.string().min(1),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Email hoặc mật khẩu chưa hợp lệ.' });
  const user = usersByEmail.get(parsed.data.email.toLowerCase());
  if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
    return res.status(401).json({ error: 'Email hoặc mật khẩu không đúng (lưu ý: phiên Demo lưu tài khoản trong bộ nhớ).' });
  }
  const { passwordHash: _omit, ...publicUser } = user;
  res.json({ token: signToken(publicUser), user: publicUser });
});

// First-run admin setup/claim flow (follows securecoder guidelines for preview mode before env passcode is set)
app.post('/api/auth/admin-claim', (req, res) => {
  const schema = z.object({
    passcode: z.string().min(6).max(128),
    displayName: z.string().trim().min(2).max(80).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Mật khẩu quản trị cần tối thiểu 6 ký tự.' });

  if (ADMIN_PASSCODE) {
    const a = Buffer.from(parsed.data.passcode);
    const b = Buffer.from(ADMIN_PASSCODE);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return res.status(401).json({ error: 'Mã quản trị không đúng.' });
    }
  } else if (!claimedAdminHash) {
    claimedAdminHash = hashPassword(parsed.data.passcode);
  } else if (!verifyPassword(parsed.data.passcode, claimedAdminHash)) {
    return res.status(401).json({ error: 'Mật khẩu quản trị không đúng.' });
  }

  const adminUser: AuthUser = {
    id: 'usr-admin-root',
    tenantId: state.brandSettings.tenantId,
    companyId: 'comp-quochung',
    displayName: parsed.data.displayName || 'Quản trị viên Quốc Hưng',
    email: 'admin@mamacare360.local',
    roles: ['platform_super_admin', 'company_admin'],
    membershipTier: 'Mama Platinum',
    pointsBalance: 0,
    b2bApproved: true,
  };
  addAudit(adminUser.displayName, 'platform_super_admin', 'ADMIN_SESSION_OPEN', 'admin-portal', 'Xác thực phiên quản trị');
  res.json({ token: signToken(adminUser), user: adminUser });
});

app.get('/api/auth/me', (req, res) => {
  const user = getRequestUser(req);
  if (!user) return res.status(401).json({ error: 'Chưa đăng nhập' });
  res.json({ user });
});

// ---------- Orders & Server-side Price / Voucher / Stock / Idempotency Verification ----------
app.post('/api/orders/quote', (req, res) => {
  const schema = z.object({
    items: z.array(z.object({ productId: z.string(), variantId: z.string(), quantity: z.number().int().min(1).max(500) })).min(1),
    voucherCode: z.string().trim().max(40).optional(),
    deliveryOption: z.enum(['standard', 'express', 'pickup']).default('standard'),
    channel: z.enum(['D2C', 'B2B', 'Affiliate', 'Gift']).default('D2C'),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Giỏ hàng chưa hợp lệ.' });

  let subtotalVnd = 0;
  const resolvedItems: OrderRecord['items'] = [];
  for (const line of parsed.data.items) {
    const product = state.products.find((p) => p.id === line.productId);
    const variant = product?.variants.find((v) => v.id === line.variantId);
    if (!product || !variant) return res.status(400).json({ error: 'Có sản phẩm không tồn tại trong catalog.' });
    if (variant.expiryStatus === 'expired' || variant.expiryStatus === 'recalled') {
      return res.status(400).json({ error: `Lô sản phẩm ${variant.sku} đã hết hạn hoặc bị thu hồi.` });
    }
    const unitPriceVnd =
      parsed.data.channel === 'B2B'
        ? variant.wholesalePriceVnd
        : variant.promoPriceVnd ?? variant.priceVnd;
    const lineTotalVnd = unitPriceVnd * line.quantity;
    subtotalVnd += lineTotalVnd;
    resolvedItems.push({
      productId: product.id,
      variantId: variant.id,
      sku: variant.sku,
      name: product.name,
      label: variant.label,
      unitPriceVnd,
      quantity: line.quantity,
      lineTotalVnd,
    });
  }

  let discountVnd = 0;
  let appliedVoucher: string | undefined;
  if (parsed.data.voucherCode) {
    const v = DEMO_VOUCHERS.find((x) => x.code.toUpperCase() === parsed.data.voucherCode!.toUpperCase() && x.active);
    if (v && subtotalVnd >= v.minOrderVnd) {
      discountVnd =
        v.discountType === 'percent'
          ? Math.min(Math.round((subtotalVnd * v.value) / 100), v.maxDiscountVnd)
          : Math.min(v.value, v.maxDiscountVnd);
      appliedVoucher = v.code;
    }
  }

  const shippingFeeVnd =
    parsed.data.deliveryOption === 'pickup'
      ? 0
      : parsed.data.deliveryOption === 'express'
      ? 45000
      : subtotalVnd >= 500000
      ? 0
      : 30000;
  const totalVnd = Math.max(0, subtotalVnd - discountVnd + shippingFeeVnd);
  res.json({ items: resolvedItems, subtotalVnd, discountVnd, shippingFeeVnd, totalVnd, appliedVoucher });
});

app.post('/api/orders', (req, res) => {
  const schema = z.object({
    items: z.array(z.object({ productId: z.string(), variantId: z.string(), quantity: z.number().int().min(1).max(500) })).min(1),
    customerName: z.string().trim().min(2).max(120),
    customerPhone: z.string().trim().min(8).max(20),
    customerEmail: z.string().trim().email().optional().or(z.literal('')),
    shippingAddress: z.string().trim().min(5).max(300),
    deliveryOption: z.enum(['standard', 'express', 'pickup']).default('standard'),
    paymentMethod: z.enum(['cod', 'bank_transfer', 'vietqr']).default('cod'),
    channel: z.enum(['D2C', 'B2B', 'Affiliate', 'Gift']).default('D2C'),
    voucherCode: z.string().trim().max(40).optional(),
    affiliateRef: z.string().trim().max(40).optional(),
    giftMessage: z.string().trim().max(300).optional(),
    invoiceRequested: z.boolean().optional(),
    idempotencyKey: z.string().trim().min(8).max(128),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Vui lòng kiểm tra thông tin đặt hàng.' });

  // Idempotency guard to prevent duplicate orders
  const existingOrderId = state.idempotencyMap.get(parsed.data.idempotencyKey);
  if (existingOrderId) {
    const existing = state.orders.find((o) => o.id === existingOrderId);
    if (existing) return res.json({ order: existing, deduplicated: true });
  }

  let subtotalVnd = 0;
  const items: OrderRecord['items'] = [];
  for (const line of parsed.data.items) {
    const product = state.products.find((p) => p.id === line.productId);
    const variant = product?.variants.find((v) => v.id === line.variantId);
    if (!product || !variant) return res.status(400).json({ error: 'Sản phẩm không hợp lệ.' });
    if (variant.expiryStatus === 'expired' || variant.expiryStatus === 'recalled') {
      return res.status(400).json({ error: `Chặn bán lô hết hạn / thu hồi: ${variant.sku}` });
    }
    if (variant.stockAvailable < line.quantity) {
      return res.status(400).json({ error: `Tồn kho minh họa không đủ cho ${variant.sku} (còn ${variant.stockAvailable}).` });
    }
    const unitPriceVnd =
      parsed.data.channel === 'B2B'
        ? variant.wholesalePriceVnd
        : variant.promoPriceVnd ?? variant.priceVnd;
    const lineTotalVnd = unitPriceVnd * line.quantity;
    subtotalVnd += lineTotalVnd;
    items.push({
      productId: product.id,
      variantId: variant.id,
      sku: variant.sku,
      name: product.name,
      label: variant.label,
      unitPriceVnd,
      quantity: line.quantity,
      lineTotalVnd,
    });
  }

  let discountVnd = 0;
  let appliedVoucher: string | undefined;
  if (parsed.data.voucherCode) {
    const v = DEMO_VOUCHERS.find((x) => x.code.toUpperCase() === parsed.data.voucherCode!.toUpperCase() && x.active);
    if (v && subtotalVnd >= v.minOrderVnd) {
      discountVnd =
        v.discountType === 'percent'
          ? Math.min(Math.round((subtotalVnd * v.value) / 100), v.maxDiscountVnd)
          : Math.min(v.value, v.maxDiscountVnd);
      appliedVoucher = v.code;
    }
  }

  const shippingFeeVnd =
    parsed.data.deliveryOption === 'pickup'
      ? 0
      : parsed.data.deliveryOption === 'express'
      ? 45000
      : subtotalVnd >= 500000
      ? 0
      : 30000;
  const totalVnd = Math.max(0, subtotalVnd - discountVnd + shippingFeeVnd);

  const now = new Date().toISOString();
  const orderNumber = `MC-DEMO-${String(1001 + state.orders.length)}`;
  const order: OrderRecord = {
    id: `ord-${Date.now()}`,
    orderNumber,
    tenantId: state.brandSettings.tenantId,
    companyId: 'comp-quochung',
    channel: parsed.data.channel,
    customerName: parsed.data.customerName,
    customerPhone: parsed.data.customerPhone,
    customerEmail: parsed.data.customerEmail || undefined,
    shippingAddress: parsed.data.shippingAddress,
    deliveryOption: parsed.data.deliveryOption,
    paymentMethod: parsed.data.paymentMethod,
    // Never falsely mark online payments as paid without gateway confirmation
    paymentStatus: parsed.data.paymentMethod === 'cod' ? 'unpaid' : 'pending_verification',
    orderStatus: 'pending',
    items,
    subtotalVnd,
    discountVnd,
    shippingFeeVnd,
    totalVnd,
    voucherCode: appliedVoucher,
    loyaltyPointsEarned: Math.floor(totalVnd / 10000),
    loyaltyPointsRedeemed: 0,
    affiliateRef: parsed.data.affiliateRef || undefined,
    giftMessage: parsed.data.giftMessage || undefined,
    invoiceRequested: Boolean(parsed.data.invoiceRequested),
    idempotencyKey: parsed.data.idempotencyKey,
    isDemo: true,
    createdAt: now,
    statusHistory: [
      {
        status: 'pending',
        note: 'Đơn hàng Demo được tạo thành công — chưa đồng bộ sang NEXO ERP và chưa thu tiền thật.',
        at: now,
      },
    ],
  };

  // Reserve demo stock
  for (const line of items) {
    const prod = state.products.find((p) => p.id === line.productId);
    const v = prod?.variants.find((x) => x.id === line.variantId);
    if (v) v.stockAvailable = Math.max(0, v.stockAvailable - line.quantity);
  }

  state.orders.unshift(order);
  state.idempotencyMap.set(order.idempotencyKey, order.id);
  addAudit(order.customerName, parsed.data.channel, 'CREATE_DEMO_ORDER', order.orderNumber, `Tổng tiền backend: ${totalVnd.toLocaleString('vi-VN')} VND`);
  res.status(201).json({ order });
});

app.get('/api/orders/track/:orderNumber', (req, res) => {
  const num = req.params.orderNumber.trim().toUpperCase();
  const order = state.orders.find((o) => o.orderNumber.toUpperCase() === num);
  if (!order) return res.status(404).json({ error: 'Không tìm thấy mã đơn hàng Demo này.' });
  res.json({
    order: {
      orderNumber: order.orderNumber,
      orderStatus: order.orderStatus,
      paymentStatus: order.paymentStatus,
      paymentMethod: order.paymentMethod,
      totalVnd: order.totalVnd,
      items: order.items,
      createdAt: order.createdAt,
      statusHistory: order.statusHistory,
      isDemo: true,
    },
  });
});

// ---------- Partner: Affiliate & B2B Onboarding ----------
app.post('/api/affiliates/apply', (req, res) => {
  const schema = z.object({
    name: z.string().trim().min(2).max(120),
    email: z.string().trim().email(),
    channel: z.string().trim().min(2).max(120),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Thông tin đăng ký cộng tác viên chưa hợp lệ.' });
  const record: AffiliateRecord = {
    id: `aff-${Date.now()}`,
    name: parsed.data.name,
    email: parsed.data.email,
    code: `MAMA-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
    status: 'pending',
    channel: parsed.data.channel,
    pendingCommissionVnd: 0,
    approvedCommissionVnd: 0,
    reversedCommissionVnd: 0,
    totalOrders: 0,
    joinedAt: new Date().toISOString().slice(0, 10),
  };
  state.affiliates.unshift(record);
  addAudit(record.email, 'affiliate_applicant', 'APPLY_AFFILIATE', record.id, 'Đăng ký CTV chờ duyệt');
  res.status(201).json({ affiliate: record });
});

app.post('/api/b2b/apply', (req, res) => {
  const schema = z.object({
    businessName: z.string().trim().min(2).max(200),
    accountType: z.enum(['Nhà thuốc', 'Cửa hàng mẹ và bé', 'Đại lý', 'Nhà phân phối', 'Đối tác bán lẻ', 'Đối tác tổ chức']),
    taxCode: z.string().trim().min(5).max(32),
    contactName: z.string().trim().min(2).max(120),
    phone: z.string().trim().min(8).max(20),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Thông tin đăng ký đối tác B2B chưa hợp lệ.' });
  const record: B2BAccountRecord = {
    id: `b2b-${Date.now()}`,
    businessName: parsed.data.businessName,
    accountType: parsed.data.accountType,
    taxCode: parsed.data.taxCode,
    contactName: parsed.data.contactName,
    phone: parsed.data.phone,
    status: 'pending',
    tier: 'Standard',
    creditLimitVnd: 0,
    receivablesVnd: 0,
    assignedSalesRep: 'Chờ phân công',
    tenantId: state.brandSettings.tenantId,
  };
  state.b2bAccounts.unshift(record);
  addAudit(record.businessName, 'b2b_applicant', 'APPLY_B2B', record.id, 'Đăng ký B2B chờ xác minh');
  res.status(201).json({ account: record });
});

app.post('/api/newsletter', (req, res) => {
  const schema = z.object({ email: z.string().trim().email() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Email chưa hợp lệ.' });
  if (!state.newsletterSubscribers.includes(parsed.data.email.toLowerCase())) {
    state.newsletterSubscribers.push(parsed.data.email.toLowerCase());
  }
  res.json({ ok: true, message: 'Đã ghi nhận đăng ký nhận bản tin (chế độ Demo, không gửi email thật).' });
});

app.post('/api/contact', (req, res) => {
  const schema = z.object({
    name: z.string().trim().min(2).max(120),
    email: z.string().trim().email(),
    message: z.string().trim().min(8).max(1200),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Vui lòng nhập đầy đủ họ tên, email và nội dung.' });
  state.contactMessages.unshift({
    id: `msg-${Date.now()}`,
    ...parsed.data,
    at: new Date().toISOString(),
  });
  res.status(201).json({ ok: true, message: 'Đã ghi nhận yêu cầu hỗ trợ trong phiên Demo.' });
});

// ---------- Mama AI Assistant (Server-side Gemini API + RAG over Approved Sources) ----------
app.post('/api/ai/chat', async (req, res) => {
  if (!checkRateLimit(`ai:${req.ip}`, 20, 60_000)) {
    return res.status(429).json({ error: 'Bạn đã gửi quá nhiều câu hỏi liên tiếp. Vui lòng thử lại sau ít phút.' });
  }
  const schema = z.object({
    message: z.string().trim().min(2).max(1500),
    mode: z
      .enum(['product', 'shopping', 'order', 'knowledge', 'cskh', 'partner', 'escalation'])
      .default('knowledge'),
    history: z
      .array(z.object({ role: z.enum(['user', 'assistant']), text: z.string().max(1500) }))
      .max(10)
      .optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Nội dung câu hỏi chưa hợp lệ.' });

  if (!geminiClient) {
    return res.status(503).json({
      error: 'Chưa cấu hình GEMINI_API_KEY ở máy chủ. Vui lòng kiểm tra mục Settings > Secrets.',
    });
  }

  // Build grounded context exclusively from approved/demo catalog & public policies (no private user health data)
  const approvedArticles = state.articles.filter((a) => a.reviewStatus === 'Approved' || a.reviewStatus === 'Published');
  const knowledgeContext = [
    '=== CHÍNH SÁCH ĐƯỢC DUYỆT (DEMO) ===',
    ...APPROVED_POLICIES_KNOWLEDGE.map((p) => `[${p.title}]: ${p.content}`),
    '',
    '=== SẢN PHẨM TRONG CATALOG (LƯU Ý: TẤT CẢ ĐANG LÀ DỮ LIỆU DEMO CHỜ XÁC MINH NEXO ERP) ===',
    ...state.products.map(
      (p) =>
        `[${p.name}] (${p.categoryName}) - Quy cách: ${p.spec} - Giá minh họa: ${p.variants
          .map((v) => `${v.label}: ${v.priceVnd.toLocaleString('vi-VN')}đ${v.promoPriceVnd ? ` (KM: ${v.promoPriceVnd.toLocaleString('vi-VN')}đ)` : ''}, tồn demo: ${v.stockAvailable}`)
          .join(' | ')} - Lưu ý: ${p.warnings}`
    ),
    '',
    '=== BÀI VIẾT MAMA ACADEMY ĐÃ DUYỆT ===',
    ...approvedArticles.map((a) => `[${a.title}]: ${a.excerpt} ${a.content.join(' ')} (Nguồn: ${a.sourceNote})`),
  ].join('\n');

  const systemInstruction = `Bạn là Trợ lý AI của Mama Care 360 (Quốc Hưng – Mama Care).
Chế độ hiện tại: ${parsed.data.mode}.

QUY TẮC AN TOÀN & TUÂN THỦ BẮT BUỘC:
1. Chỉ trả lời dựa trên NGUỒN DỮ LIỆU ĐƯỢC DUYỆT bên dưới. Nếu thiếu thông tin, nói rõ "Hiện chưa có dữ liệu chính thức được duyệt cho nội dung này".
2. Không tự bịa thành phần, công dụng chữa bệnh, giá bán hoặc chứng nhận sản phẩm. Khi nhắc tới sản phẩm Demo, nêu rõ đây là giá/tồn kho minh họa.
3. Không chẩn đoán bệnh, không kê đơn, không thay thế bác sĩ hoặc chuyên gia y tế.
4. Nếu người dùng mô tả triệu chứng khẩn cấp (ra máu nhiều, đau bụng dữ dội, sốt cao, khó thở, chóng mặt ngất xỉu, giảm cử động thai...), hướng dẫn ngay đến cơ sở y tế / cấp cứu 115 gần nhất.
5. Trả lời bằng tiếng Việt (hoặc tiếng Anh nếu người dùng hỏi tiếng Anh), giọng văn dịu dàng, rõ ràng, súc tích. Luôn ghi chú tên nguồn tham khảo ở cuối nếu có sử dụng.

NGUỒN DỮ LIỆU ĐƯỢC DUYỆT:
${knowledgeContext}`;

  const conversationInput = parsed.data.history?.length
    ? [
        ...parsed.data.history.map((h) => ({
          type: h.role === 'user' ? ('user_input' as const) : ('model_output' as const),
          content: [{ type: 'text' as const, text: h.text }],
        })),
        { type: 'user_input' as const, content: [{ type: 'text' as const, text: parsed.data.message }] },
      ]
    : parsed.data.message;

  try {
    const interaction = await geminiClient.interactions.create({
      model: 'gemini-helium',
      input: conversationInput,
      system_instruction: systemInstruction,
      generation_config: { thinking_level: 'low' },
      store: false,
    });
    const text = interaction.output_text || 'Xin lỗi, hiện chưa thể tạo câu trả lời. Vui lòng thử lại.';
    const sources = [
      ...APPROVED_POLICIES_KNOWLEDGE.map((p) => p.title),
      ...approvedArticles.map((a) => a.title),
    ].filter((title) => text.toLowerCase().includes(title.toLowerCase().slice(0, 14)));

    res.json({ reply: text, sources, isDemoCatalog: true });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Lỗi kết nối Gemini API';
    res.status(502).json({ error: msg });
  }
});

// ---------- Admin Protected Endpoints ----------
app.get('/api/admin/overview', (req, res) => {
  const user = getRequestUser(req);
  if (!isAdminUser(user)) return res.status(401).json({ error: 'Yêu cầu quyền quản trị viên.' });
  const demoOrdersRevenue = state.orders.reduce((acc, o) => acc + o.totalVnd, 0);
  res.json({
    businessPlan: state.businessPlan,
    demoOrderCount: state.orders.length,
    demoOrdersRevenueVnd: demoOrdersRevenue,
    productCount: state.products.length,
    batchAlerts: DEMO_WMS_BATCHES.filter((b) => b.status === 'near_expiry' || b.status === 'expired' || b.status === 'recalled'),
    wmsBatches: DEMO_WMS_BATCHES,
    orders: state.orders,
    affiliates: state.affiliates,
    b2bAccounts: state.b2bAccounts,
    articles: state.articles,
    communityPosts: state.posts,
    integrations: state.integrations,
    auditLogs: state.auditLogs,
    newsletterCount: state.newsletterSubscribers.length,
    contactMessages: state.contactMessages,
    dataNotice: 'Số liệu kế hoạch 6 tháng là giả định kế hoạch (PLAN_ASSUMPTION). Đơn hàng hiển thị là đơn Demo trong phiên hiện tại.',
  });
});

app.patch('/api/admin/settings', (req, res) => {
  const user = getRequestUser(req);
  if (!isAdminUser(user)) return res.status(401).json({ error: 'Yêu cầu quyền quản trị viên.' });
  const schema = z.object({
    brandSettings: z.record(z.string(), z.unknown()).optional(),
    featureFlags: z.record(z.string(), z.boolean()).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Dữ liệu cấu hình không hợp lệ.' });
  if (parsed.data.brandSettings) {
    const allowedKeys: Array<keyof BrandSettings> = [
      'companyName', 'brandName', 'domain', 'taglineVi', 'taglineEn',
      'announcementText', 'supportEmail', 'supportPhone', 'homepageSections',
    ];
    for (const k of allowedKeys) {
      if (k in parsed.data.brandSettings) {
        (state.brandSettings as unknown as Record<string, unknown>)[k] = parsed.data.brandSettings[k];
      }
    }
  }
  if (parsed.data.featureFlags) {
    Object.assign(state.featureFlags, parsed.data.featureFlags);
  }
  addAudit(user!.displayName, user!.roles[0], 'UPDATE_SETTINGS', 'brand-settings', 'Cập nhật cấu hình & feature flags');
  res.json({ brandSettings: state.brandSettings, featureFlags: state.featureFlags });
});

app.patch('/api/admin/orders/:id/status', (req, res) => {
  const user = getRequestUser(req);
  if (!isAdminUser(user)) return res.status(401).json({ error: 'Yêu cầu quyền quản trị viên.' });
  const schema = z.object({
    orderStatus: z.enum(['pending', 'confirmed', 'preparing', 'shipping', 'delivered', 'cancelled', 'returned']),
    note: z.string().max(240).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Trạng thái không hợp lệ.' });
  const order = state.orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Không tìm thấy đơn hàng.' });
  order.orderStatus = parsed.data.orderStatus;
  order.statusHistory.push({
    status: parsed.data.orderStatus,
    note: parsed.data.note || `Cập nhật bởi ${user!.displayName}`,
    at: new Date().toISOString(),
  });
  addAudit(user!.displayName, user!.roles[0], 'UPDATE_ORDER_STATUS', order.orderNumber, parsed.data.orderStatus);
  res.json({ order });
});

app.patch('/api/admin/affiliates/:id', (req, res) => {
  const user = getRequestUser(req);
  if (!isAdminUser(user)) return res.status(401).json({ error: 'Yêu cầu quyền quản trị viên.' });
  const schema = z.object({ status: z.enum(['pending', 'approved', 'rejected']) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Trạng thái không hợp lệ.' });
  const aff = state.affiliates.find((a) => a.id === req.params.id);
  if (!aff) return res.status(404).json({ error: 'Không tìm thấy CTV.' });
  aff.status = parsed.data.status;
  addAudit(user!.displayName, user!.roles[0], 'REVIEW_AFFILIATE', aff.id, parsed.data.status);
  res.json({ affiliate: aff });
});

app.patch('/api/admin/b2b/:id', (req, res) => {
  const user = getRequestUser(req);
  if (!isAdminUser(user)) return res.status(401).json({ error: 'Yêu cầu quyền quản trị viên.' });
  const schema = z.object({
    status: z.enum(['pending', 'approved', 'suspended']),
    creditLimitVnd: z.number().int().min(0).max(5_000_000_000).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Dữ liệu B2B không hợp lệ.' });
  const acc = state.b2bAccounts.find((b) => b.id === req.params.id);
  if (!acc) return res.status(404).json({ error: 'Không tìm thấy tài khoản B2B.' });
  acc.status = parsed.data.status;
  if (typeof parsed.data.creditLimitVnd === 'number') acc.creditLimitVnd = parsed.data.creditLimitVnd;
  addAudit(user!.displayName, user!.roles[0], 'REVIEW_B2B', acc.id, `${parsed.data.status}`);
  res.json({ account: acc });
});

app.patch('/api/admin/articles/:id', (req, res) => {
  const user = getRequestUser(req);
  if (!isAdminUser(user)) return res.status(401).json({ error: 'Yêu cầu quyền quản trị viên.' });
  const schema = z.object({
    reviewStatus: z.enum(['Draft', 'Editorial Review', 'Medical/Compliance Review', 'Approved', 'Scheduled', 'Published', 'Archived']),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Trạng thái duyệt bài không hợp lệ.' });
  const art = state.articles.find((a) => a.id === req.params.id);
  if (!art) return res.status(404).json({ error: 'Không tìm thấy bài viết.' });
  art.reviewStatus = parsed.data.reviewStatus;
  art.reviewerName = user!.displayName;
  art.updatedAt = new Date().toISOString().slice(0, 10);
  addAudit(user!.displayName, user!.roles[0], 'REVIEW_ARTICLE', art.slug, parsed.data.reviewStatus);
  res.json({ article: art });
});

app.patch('/api/admin/business-plan', (req, res) => {
  const user = getRequestUser(req);
  if (!isAdminUser(user)) return res.status(401).json({ error: 'Yêu cầu quyền quản trị viên.' });
  const schema = z.object({
    monthlyTargets: z.array(
      z.object({
        month: z.number().int().min(1).max(6),
        targetRevenueVnd: z.number().min(0),
        marketingBudgetVnd: z.number().min(0),
        expectedContributionBeforeMktVnd: z.number(),
        actualRevenueVnd: z.number().min(0).nullable(),
      })
    ),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Kế hoạch tháng chưa hợp lệ.' });
  for (const row of parsed.data.monthlyTargets) {
    const existing = state.businessPlan.monthlyTargets.find((m) => m.month === row.month);
    if (existing) {
      existing.targetRevenueVnd = row.targetRevenueVnd;
      existing.marketingBudgetVnd = row.marketingBudgetVnd;
      existing.expectedContributionBeforeMktVnd = row.expectedContributionBeforeMktVnd;
      existing.expectedContributionAfterMktVnd = row.expectedContributionBeforeMktVnd - row.marketingBudgetVnd;
      existing.actualRevenueVnd = row.actualRevenueVnd;
    }
  }
  state.businessPlan.targetRevenueVnd = state.businessPlan.monthlyTargets.reduce((s, m) => s + m.targetRevenueVnd, 0);
  state.businessPlan.proposedMarketingBudgetVnd = state.businessPlan.monthlyTargets.reduce((s, m) => s + m.marketingBudgetVnd, 0);
  state.businessPlan.expectedContributionBeforeMktVnd = state.businessPlan.monthlyTargets.reduce((s, m) => s + m.expectedContributionBeforeMktVnd, 0);
  state.businessPlan.expectedContributionAfterMktVnd = state.businessPlan.monthlyTargets.reduce((s, m) => s + m.expectedContributionAfterMktVnd, 0);
  state.businessPlan.expectedMarketingRoiPct = state.businessPlan.proposedMarketingBudgetVnd > 0
    ? Number(((state.businessPlan.expectedContributionAfterMktVnd / state.businessPlan.proposedMarketingBudgetVnd) * 100).toFixed(2))
    : 0;
  addAudit(user!.displayName, user!.roles[0], 'UPDATE_BUSINESS_PLAN', state.businessPlan.id, 'Cập nhật kịch bản kế hoạch 6 tháng');
  res.json({ businessPlan: state.businessPlan });
});

app.get('/api/admin/integrations/:id/export', (req, res) => {
  const user = getRequestUser(req);
  if (!isAdminUser(user)) return res.status(401).json({ error: 'Yêu cầu quyền quản trị viên.' });
  const conn = state.integrations.find((i) => i.id === req.params.id);
  if (!conn) return res.status(404).json({ error: 'Không tìm thấy adapter tích hợp.' });
  res.json({
    integration: conn.id,
    status: conn.status,
    generatedAt: new Date().toISOString(),
    note: 'Gói xuất dữ liệu (Export Package) sử dụng khi API thực tế chưa kết nối.',
    payload: {
      tenantId: state.brandSettings.tenantId,
      ordersCount: state.orders.length,
      approvedArticlesCount: state.articles.filter((a) => a.reviewStatus === 'Approved' || a.reviewStatus === 'Published').length,
      businessPlanTargetVnd: state.businessPlan.targetRevenueVnd,
    },
  });
});

// ---------- Frontend Serving (Vite Dev Middleware or Production Dist) ----------
async function start() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Mama Care 360 server listening on http://localhost:${PORT}`);
  });
}

start();
