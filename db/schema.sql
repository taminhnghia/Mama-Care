-- MAMA CARE 360 V1.0 — Relational Database Schema (PostgreSQL / Supabase Compatible)
-- Hierarchy: Platform -> Tenant -> Group -> Company -> Brand -> Branch -> Warehouse
-- Note: NEXO ERP is the source of truth for synced product master, inventory batches,
--       synced orders, customer master, receivables, and financial ledger.
--       Personal health & journal tables are strictly isolated from marketing CRM.

CREATE TABLE tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(64) UNIQUE NOT NULL,
  name VARCHAR(200) NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  group_name VARCHAR(160),
  code VARCHAR(64) NOT NULL,
  legal_name VARCHAR(250) NOT NULL,
  tax_code VARCHAR(32),
  timezone VARCHAR(64) NOT NULL DEFAULT 'Asia/Ho_Chi_Minh',
  currency VARCHAR(8) NOT NULL DEFAULT 'VND',
  UNIQUE(tenant_id, code)
);

CREATE TABLE brands (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  company_id UUID NOT NULL REFERENCES companies(id),
  code VARCHAR(64) NOT NULL,
  name VARCHAR(160) NOT NULL,
  domain VARCHAR(255),
  tagline_vi VARCHAR(255),
  tagline_en VARCHAR(255),
  palette_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  logo_horizontal_url TEXT,
  logo_vertical_url TEXT,
  UNIQUE(tenant_id, code)
);

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  company_id UUID REFERENCES companies(id),
  email VARCHAR(255) NOT NULL,
  password_hash TEXT NOT NULL,
  display_name VARCHAR(160) NOT NULL,
  phone VARCHAR(32),
  status VARCHAR(32) NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(tenant_id, email)
);

CREATE TABLE permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(100) UNIQUE NOT NULL,
  module VARCHAR(64) NOT NULL,
  description TEXT
);

CREATE TABLE user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role_code VARCHAR(64) NOT NULL,
  granted_by UUID REFERENCES users(id),
  granted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(tenant_id, user_id, role_code)
);

CREATE TABLE customer_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  user_id UUID REFERENCES users(id),
  nexo_customer_id VARCHAR(100),
  full_name VARCHAR(160) NOT NULL,
  phone VARCHAR(32),
  email VARCHAR(255),
  lifecycle_stage VARCHAR(32) NOT NULL DEFAULT 'prospect',
  lead_source VARCHAR(64),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE consent_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  user_id UUID REFERENCES users(id),
  purpose VARCHAR(64) NOT NULL, -- marketing_email, zalo_oa, journey_personalization, family_sharing, notifications
  granted BOOLEAN NOT NULL DEFAULT false,
  policy_version VARCHAR(32) NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Catalog & NEXO Projection Tables
CREATE TABLE product_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  slug VARCHAR(120) NOT NULL,
  name_vi VARCHAR(180) NOT NULL,
  name_en VARCHAR(180),
  sort_order INT NOT NULL DEFAULT 0,
  UNIQUE(tenant_id, slug)
);

CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  brand_id UUID REFERENCES brands(id),
  category_id UUID REFERENCES product_categories(id),
  nexo_item_id VARCHAR(100),
  slug VARCHAR(160) NOT NULL,
  name_vi VARCHAR(255) NOT NULL,
  name_en VARCHAR(255),
  compliance_status VARCHAR(32) NOT NULL DEFAULT 'pending_verification',
  ingredients_note TEXT,
  nutrition_note TEXT,
  usage_instructions TEXT,
  storage_instructions TEXT,
  warnings TEXT,
  manufacturer TEXT,
  source_of_truth VARCHAR(32) NOT NULL DEFAULT 'nexo_erp',
  published BOOLEAN NOT NULL DEFAULT false,
  UNIQUE(tenant_id, slug)
);

CREATE TABLE product_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  sku VARCHAR(80) NOT NULL,
  barcode VARCHAR(80),
  label VARCHAR(120) NOT NULL,
  price_vnd BIGINT NOT NULL CHECK (price_vnd >= 0),
  promo_price_vnd BIGINT CHECK (promo_price_vnd >= 0),
  wholesale_price_vnd BIGINT CHECK (wholesale_price_vnd >= 0),
  moq INT NOT NULL DEFAULT 1,
  UNIQUE(tenant_id, sku)
);

CREATE TABLE product_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  doc_type VARCHAR(64) NOT NULL,
  title VARCHAR(200) NOT NULL,
  file_url TEXT NOT NULL,
  verified_at TIMESTAMPTZ
);

CREATE TABLE product_batches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  variant_id UUID NOT NULL REFERENCES product_variants(id),
  warehouse_code VARCHAR(64) NOT NULL,
  lot_code VARCHAR(80) NOT NULL,
  mfg_date DATE NOT NULL,
  expiry_date DATE NOT NULL,
  qty_available INT NOT NULL DEFAULT 0 CHECK (qty_available >= 0),
  recalled BOOLEAN NOT NULL DEFAULT false,
  synced_from_nexo_at TIMESTAMPTZ,
  UNIQUE(tenant_id, warehouse_code, lot_code)
);

CREATE TABLE price_lists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  code VARCHAR(64) NOT NULL,
  customer_group VARCHAR(64) NOT NULL,
  currency VARCHAR(8) NOT NULL DEFAULT 'VND',
  effective_from TIMESTAMPTZ NOT NULL,
  effective_to TIMESTAMPTZ,
  UNIQUE(tenant_id, code)
);

-- Commerce & Orders
CREATE TABLE carts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  user_id UUID REFERENCES users(id),
  session_token_hash TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE cart_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cart_id UUID NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
  variant_id UUID NOT NULL REFERENCES product_variants(id),
  quantity INT NOT NULL CHECK (quantity > 0),
  UNIQUE(cart_id, variant_id)
);

CREATE TABLE promotions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  name VARCHAR(200) NOT NULL,
  channel VARCHAR(32) NOT NULL DEFAULT 'D2C',
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  active BOOLEAN NOT NULL DEFAULT false
);

CREATE TABLE vouchers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  code VARCHAR(64) NOT NULL,
  discount_type VARCHAR(16) NOT NULL CHECK (discount_type IN ('percent', 'fixed')),
  value BIGINT NOT NULL CHECK (value > 0),
  min_order_vnd BIGINT NOT NULL DEFAULT 0,
  max_discount_vnd BIGINT NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT true,
  UNIQUE(tenant_id, code)
);

CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  company_id UUID NOT NULL REFERENCES companies(id),
  order_number VARCHAR(64) NOT NULL,
  user_id UUID REFERENCES users(id),
  nexo_order_id VARCHAR(100),
  channel VARCHAR(24) NOT NULL DEFAULT 'D2C',
  payment_method VARCHAR(32) NOT NULL,
  payment_status VARCHAR(32) NOT NULL DEFAULT 'unpaid',
  order_status VARCHAR(32) NOT NULL DEFAULT 'pending',
  subtotal_vnd BIGINT NOT NULL,
  discount_vnd BIGINT NOT NULL DEFAULT 0,
  shipping_fee_vnd BIGINT NOT NULL DEFAULT 0,
  total_vnd BIGINT NOT NULL,
  idempotency_key VARCHAR(128) NOT NULL,
  is_demo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(tenant_id, idempotency_key),
  UNIQUE(tenant_id, order_number)
);

CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id),
  variant_id UUID NOT NULL REFERENCES product_variants(id),
  lot_code VARCHAR(80),
  sku VARCHAR(80) NOT NULL,
  unit_price_vnd BIGINT NOT NULL,
  quantity INT NOT NULL CHECK (quantity > 0),
  line_total_vnd BIGINT NOT NULL
);

CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  order_id UUID NOT NULL REFERENCES orders(id),
  provider VARCHAR(64) NOT NULL,
  transaction_ref VARCHAR(128),
  amount_vnd BIGINT NOT NULL,
  status VARCHAR(32) NOT NULL,
  confirmed_at TIMESTAMPTZ
);

CREATE TABLE shipments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  order_id UUID NOT NULL REFERENCES orders(id),
  carrier VARCHAR(64),
  tracking_code VARCHAR(100),
  status VARCHAR(32) NOT NULL DEFAULT 'pending',
  shipped_at TIMESTAMPTZ
);

CREATE TABLE returns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  order_id UUID NOT NULL REFERENCES orders(id),
  reason TEXT NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'requested',
  refund_amount_vnd BIGINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Loyalty & Subscriptions
CREATE TABLE loyalty_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  user_id UUID NOT NULL REFERENCES users(id),
  tier VARCHAR(32) NOT NULL DEFAULT 'Mama Bronze',
  points_balance INT NOT NULL DEFAULT 0 CHECK (points_balance >= 0),
  UNIQUE(tenant_id, user_id)
);

CREATE TABLE loyalty_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  account_id UUID NOT NULL REFERENCES loyalty_accounts(id),
  order_id UUID REFERENCES orders(id),
  tx_type VARCHAR(32) NOT NULL, -- earn, redeem, reverse, expire
  points INT NOT NULL,
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  user_id UUID NOT NULL REFERENCES users(id),
  variant_id UUID NOT NULL REFERENCES product_variants(id),
  frequency_days INT NOT NULL DEFAULT 30,
  status VARCHAR(24) NOT NULL DEFAULT 'active', -- active, paused, cancelled
  next_delivery_date DATE,
  consent_verified BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Affiliate & B2B
CREATE TABLE affiliate_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  user_id UUID NOT NULL REFERENCES users(id),
  code VARCHAR(40) NOT NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'pending',
  UNIQUE(tenant_id, code)
);

CREATE TABLE referral_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  affiliate_id UUID NOT NULL REFERENCES affiliate_profiles(id),
  campaign VARCHAR(100),
  target_path VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE commissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  affiliate_id UUID NOT NULL REFERENCES affiliate_profiles(id),
  order_id UUID NOT NULL REFERENCES orders(id),
  amount_vnd BIGINT NOT NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'pending', -- pending, approved, reversed
  UNIQUE(tenant_id, affiliate_id, order_id)
);

CREATE TABLE payout_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  affiliate_id UUID NOT NULL REFERENCES affiliate_profiles(id),
  amount_vnd BIGINT NOT NULL CHECK (amount_vnd > 0),
  status VARCHAR(24) NOT NULL DEFAULT 'requested',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE b2b_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  nexo_distributor_id VARCHAR(100),
  business_name VARCHAR(250) NOT NULL,
  tax_code VARCHAR(32),
  account_type VARCHAR(64) NOT NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'pending',
  credit_limit_vnd BIGINT NOT NULL DEFAULT 0,
  receivables_vnd BIGINT NOT NULL DEFAULT 0
);

CREATE TABLE b2b_contracts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  b2b_account_id UUID NOT NULL REFERENCES b2b_accounts(id),
  contract_code VARCHAR(64) NOT NULL,
  vina_doc_ref VARCHAR(128),
  valid_from DATE,
  valid_to DATE
);

-- Content, Journey (Privacy-isolated), Community, AI
CREATE TABLE articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  slug VARCHAR(180) NOT NULL,
  title VARCHAR(255) NOT NULL,
  category_slug VARCHAR(100) NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'Draft',
  author_name VARCHAR(120),
  reviewer_name VARCHAR(120),
  source_note TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(tenant_id, slug)
);

CREATE TABLE article_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id UUID NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
  version_no INT NOT NULL,
  body_md TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE content_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id UUID NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
  reviewer_id UUID REFERENCES users(id),
  stage VARCHAR(48) NOT NULL,
  decision VARCHAR(24) NOT NULL,
  notes TEXT,
  reviewed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Isolated personal maternal data: never join directly with marketing CRM
CREATE TABLE journey_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  stage VARCHAR(32) NOT NULL, -- pre-pregnancy, pregnancy, postpartum
  estimated_due_date DATE,
  family_sharing_enabled BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(tenant_id, user_id)
);

CREATE TABLE personal_journals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  entry_type VARCHAR(32) NOT NULL, -- mom_journal, nutrition, water, sleep, doctor_questions
  encrypted_payload TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE personal_reminders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(180) NOT NULL,
  due_at TIMESTAMPTZ NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT false
);

CREATE TABLE community_groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  slug VARCHAR(120) NOT NULL,
  name VARCHAR(180) NOT NULL,
  UNIQUE(tenant_id, slug)
);

CREATE TABLE community_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  group_id UUID REFERENCES community_groups(id),
  author_user_id UUID REFERENCES users(id),
  author_alias VARCHAR(80) NOT NULL,
  title VARCHAR(255) NOT NULL,
  body TEXT NOT NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'published',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE community_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
  author_user_id UUID REFERENCES users(id),
  author_alias VARCHAR(80) NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE moderation_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  target_type VARCHAR(24) NOT NULL,
  target_id UUID NOT NULL,
  reason VARCHAR(120) NOT NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'open',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE ai_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  user_id UUID REFERENCES users(id),
  mode VARCHAR(48) NOT NULL,
  token_usage INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE knowledge_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  doc_type VARCHAR(48) NOT NULL,
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  approved BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Marketing, Planning, Integrations & Governance
CREATE TABLE marketing_campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  name VARCHAR(200) NOT NULL,
  utm_campaign VARCHAR(120),
  budget_vnd BIGINT NOT NULL DEFAULT 0,
  status VARCHAR(24) NOT NULL DEFAULT 'draft'
);

CREATE TABLE content_calendar (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  title VARCHAR(200) NOT NULL,
  channel VARCHAR(64) NOT NULL,
  socivi_ref VARCHAR(128),
  scheduled_at TIMESTAMPTZ,
  approval_status VARCHAR(32) NOT NULL DEFAULT 'Draft'
);

CREATE TABLE business_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  name VARCHAR(200) NOT NULL,
  data_tag VARCHAR(32) NOT NULL DEFAULT 'PLAN_ASSUMPTION',
  target_revenue_vnd BIGINT NOT NULL,
  marketing_budget_vnd BIGINT NOT NULL,
  contribution_before_mkt_vnd BIGINT NOT NULL,
  contribution_after_mkt_vnd BIGINT NOT NULL
);

CREATE TABLE budget_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id UUID NOT NULL REFERENCES business_plans(id) ON DELETE CASCADE,
  category VARCHAR(120) NOT NULL,
  planned_vnd BIGINT NOT NULL,
  actual_vnd BIGINT
);

CREATE TABLE kpi_targets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id UUID NOT NULL REFERENCES business_plans(id) ON DELETE CASCADE,
  month_no INT NOT NULL CHECK (month_no BETWEEN 1 AND 12),
  target_revenue_vnd BIGINT NOT NULL,
  actual_revenue_vnd BIGINT
);

CREATE TABLE integration_connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  system_code VARCHAR(64) NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'Not Connected',
  config_meta JSONB NOT NULL DEFAULT '{}'::jsonb,
  last_sync_at TIMESTAMPTZ,
  UNIQUE(tenant_id, system_code)
);

CREATE TABLE integration_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  connection_id UUID REFERENCES integration_connections(id),
  direction VARCHAR(16) NOT NULL,
  idempotency_key VARCHAR(128),
  status VARCHAR(24) NOT NULL,
  payload_meta JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE sync_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  system_code VARCHAR(64) NOT NULL,
  entity_type VARCHAR(64) NOT NULL,
  retry_count INT NOT NULL DEFAULT 0,
  dead_letter BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(24) NOT NULL DEFAULT 'queued',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  actor_user_id UUID REFERENCES users(id),
  action VARCHAR(120) NOT NULL,
  resource VARCHAR(160) NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE feature_flags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  flag_key VARCHAR(80) NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT false,
  UNIQUE(tenant_id, flag_key)
);

-- Indexes for multi-tenant performance
CREATE INDEX idx_orders_tenant_created ON orders (tenant_id, created_at DESC);
CREATE INDEX idx_batches_expiry ON product_batches (tenant_id, expiry_date);
CREATE INDEX idx_audit_tenant_created ON audit_logs (tenant_id, created_at DESC);
CREATE INDEX idx_articles_tenant_status ON articles (tenant_id, status);
