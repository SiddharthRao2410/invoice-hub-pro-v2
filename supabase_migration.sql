-- ============================================================
-- INVOICE HUB PRO — COMPLETE DATABASE SETUP
-- Run this in: Supabase Dashboard → SQL Editor → New Query
-- Safe to re-run (uses DROP IF EXISTS / IF NOT EXISTS)
-- ============================================================

-- ─────────────────────────────────────────────
-- 1. BUSINESSES TABLE
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS businesses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  legal_name TEXT,
  gstin TEXT,
  pan TEXT,
  cin TEXT,
  tan TEXT,
  msme_udyam TEXT,
  iec TEXT,
  email TEXT,
  phone TEXT,
  website TEXT,
  address_line1 TEXT,
  address_line2 TEXT,
  city TEXT,
  state TEXT,
  pincode TEXT,
  country TEXT DEFAULT 'India',
  bank_name TEXT,
  bank_account_number TEXT,
  bank_ifsc TEXT,
  bank_branch TEXT,
  bank_upi_id TEXT,
  logo_url TEXT,
  default_payment_terms TEXT DEFAULT 'Net 30',
  default_notes TEXT,
  terms_and_conditions TEXT,
  invoice_prefix TEXT DEFAULT 'INV',
  next_invoice_number INTEGER DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ─────────────────────────────────────────────
-- 2. USER ↔ BUSINESS JUNCTION TABLE
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS user_businesses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'owner' CHECK (role IN ('owner', 'admin', 'member')),
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, business_id)
);

-- ─────────────────────────────────────────────
-- 3. PRODUCTS TABLE (per-business item catalog)
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  default_price NUMERIC NOT NULL DEFAULT 0,
  hsn_sac_code TEXT,
  category TEXT,
  unit TEXT DEFAULT 'nos',
  tax_rate NUMERIC DEFAULT 18,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ─────────────────────────────────────────────
-- 4. CLIENTS TABLE (per-business saved customers)
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  gstin TEXT,
  pan TEXT,
  email TEXT,
  phone TEXT,
  address TEXT,
  city TEXT,
  state TEXT,
  pincode TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ─────────────────────────────────────────────
-- 5. ALTER INVOICES TABLE — Add new columns
-- ─────────────────────────────────────────────
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS business_id UUID REFERENCES businesses(id) ON DELETE SET NULL;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS due_date TEXT;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS invoice_time TEXT;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS payment_terms TEXT;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS notes TEXT;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS customer_gstin TEXT;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS customer_email TEXT;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS customer_phone TEXT;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS customer_address TEXT;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS subtotal NUMERIC;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS tax_amount NUMERIC;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS discount_amount NUMERIC DEFAULT 0;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS currency TEXT DEFAULT 'INR';
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS seller_state TEXT;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS customer_state TEXT;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS gst_rate NUMERIC DEFAULT 18;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT now();
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS client_id UUID REFERENCES clients(id) ON DELETE SET NULL;

-- ─────────────────────────────────────────────
-- 6. ALTER INVOICE_ITEMS TABLE — Add new columns
-- ─────────────────────────────────────────────
ALTER TABLE invoice_items ADD COLUMN IF NOT EXISTS hsn_sac_code TEXT;
ALTER TABLE invoice_items ADD COLUMN IF NOT EXISTS discount NUMERIC DEFAULT 0;
ALTER TABLE invoice_items ADD COLUMN IF NOT EXISTS tax_rate NUMERIC DEFAULT 18;
ALTER TABLE invoice_items ADD COLUMN IF NOT EXISTS description TEXT;

-- ─────────────────────────────────────────────
-- 7. DROP ALL OLD POLICIES
-- ─────────────────────────────────────────────
DROP POLICY IF EXISTS "Users can view their businesses" ON businesses;
DROP POLICY IF EXISTS "Users can insert businesses" ON businesses;
DROP POLICY IF EXISTS "Owners can update their businesses" ON businesses;
DROP POLICY IF EXISTS "Owners can delete their businesses" ON businesses;
DROP POLICY IF EXISTS "businesses_insert" ON businesses;
DROP POLICY IF EXISTS "businesses_select" ON businesses;
DROP POLICY IF EXISTS "businesses_update" ON businesses;
DROP POLICY IF EXISTS "businesses_delete" ON businesses;

DROP POLICY IF EXISTS "Users can view their memberships" ON user_businesses;
DROP POLICY IF EXISTS "Users can insert their own memberships" ON user_businesses;
DROP POLICY IF EXISTS "Users can delete their own memberships" ON user_businesses;
DROP POLICY IF EXISTS "user_businesses_select" ON user_businesses;
DROP POLICY IF EXISTS "user_businesses_insert" ON user_businesses;
DROP POLICY IF EXISTS "user_businesses_delete" ON user_businesses;

DROP POLICY IF EXISTS "Users can view own invoices" ON invoices;
DROP POLICY IF EXISTS "Users can insert own invoices" ON invoices;
DROP POLICY IF EXISTS "Users can update own invoices" ON invoices;
DROP POLICY IF EXISTS "Users can delete own invoices" ON invoices;
DROP POLICY IF EXISTS "invoices_select" ON invoices;
DROP POLICY IF EXISTS "invoices_insert" ON invoices;
DROP POLICY IF EXISTS "invoices_update" ON invoices;
DROP POLICY IF EXISTS "invoices_delete" ON invoices;

DROP POLICY IF EXISTS "Users can view own invoice items" ON invoice_items;
DROP POLICY IF EXISTS "Users can insert own invoice items" ON invoice_items;
DROP POLICY IF EXISTS "Users can update own invoice items" ON invoice_items;
DROP POLICY IF EXISTS "Users can delete own invoice items" ON invoice_items;
DROP POLICY IF EXISTS "invoice_items_select" ON invoice_items;
DROP POLICY IF EXISTS "invoice_items_insert" ON invoice_items;
DROP POLICY IF EXISTS "invoice_items_update" ON invoice_items;
DROP POLICY IF EXISTS "invoice_items_delete" ON invoice_items;

DROP POLICY IF EXISTS "products_select" ON products;
DROP POLICY IF EXISTS "products_insert" ON products;
DROP POLICY IF EXISTS "products_update" ON products;
DROP POLICY IF EXISTS "products_delete" ON products;

DROP POLICY IF EXISTS "clients_select" ON clients;
DROP POLICY IF EXISTS "clients_insert" ON clients;
DROP POLICY IF EXISTS "clients_update" ON clients;
DROP POLICY IF EXISTS "clients_delete" ON clients;

DROP POLICY IF EXISTS "Users can upload invoices" ON storage.objects;
DROP POLICY IF EXISTS "Users can view own invoices storage" ON storage.objects;
DROP POLICY IF EXISTS "storage_insert" ON storage.objects;
DROP POLICY IF EXISTS "storage_select" ON storage.objects;

-- ─────────────────────────────────────────────
-- 8. ENABLE RLS
-- ─────────────────────────────────────────────
ALTER TABLE businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;

-- ─────────────────────────────────────────────
-- 9. CREATE POLICIES
-- ─────────────────────────────────────────────

-- ── BUSINESSES ──
CREATE POLICY "businesses_insert" ON businesses
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "businesses_select" ON businesses
  FOR SELECT TO authenticated USING (
    id IN (SELECT business_id FROM user_businesses WHERE user_id = auth.uid())
  );

CREATE POLICY "businesses_update" ON businesses
  FOR UPDATE TO authenticated
  USING (id IN (SELECT business_id FROM user_businesses WHERE user_id = auth.uid() AND role IN ('owner', 'admin')))
  WITH CHECK (id IN (SELECT business_id FROM user_businesses WHERE user_id = auth.uid() AND role IN ('owner', 'admin')));

CREATE POLICY "businesses_delete" ON businesses
  FOR DELETE TO authenticated USING (
    id IN (SELECT business_id FROM user_businesses WHERE user_id = auth.uid() AND role = 'owner')
  );

-- ── USER_BUSINESSES ──
CREATE POLICY "user_businesses_select" ON user_businesses
  FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE POLICY "user_businesses_insert" ON user_businesses
  FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());

CREATE POLICY "user_businesses_delete" ON user_businesses
  FOR DELETE TO authenticated USING (user_id = auth.uid());

-- ── INVOICES ──
CREATE POLICY "invoices_select" ON invoices
  FOR SELECT TO authenticated USING (user_id::text = auth.uid()::text);

CREATE POLICY "invoices_insert" ON invoices
  FOR INSERT TO authenticated WITH CHECK (user_id::text = auth.uid()::text);

CREATE POLICY "invoices_update" ON invoices
  FOR UPDATE TO authenticated
  USING (user_id::text = auth.uid()::text)
  WITH CHECK (user_id::text = auth.uid()::text);

CREATE POLICY "invoices_delete" ON invoices
  FOR DELETE TO authenticated USING (user_id::text = auth.uid()::text);

-- ── INVOICE_ITEMS ──
CREATE POLICY "invoice_items_select" ON invoice_items
  FOR SELECT TO authenticated USING (user_id::text = auth.uid()::text);

CREATE POLICY "invoice_items_insert" ON invoice_items
  FOR INSERT TO authenticated WITH CHECK (user_id::text = auth.uid()::text);

CREATE POLICY "invoice_items_update" ON invoice_items
  FOR UPDATE TO authenticated
  USING (user_id::text = auth.uid()::text)
  WITH CHECK (user_id::text = auth.uid()::text);

CREATE POLICY "invoice_items_delete" ON invoice_items
  FOR DELETE TO authenticated USING (user_id::text = auth.uid()::text);

-- ── PRODUCTS (scoped to user's businesses) ──
CREATE POLICY "products_select" ON products
  FOR SELECT TO authenticated USING (
    business_id IN (SELECT business_id FROM user_businesses WHERE user_id = auth.uid())
  );

CREATE POLICY "products_insert" ON products
  FOR INSERT TO authenticated WITH CHECK (
    business_id IN (SELECT business_id FROM user_businesses WHERE user_id = auth.uid())
  );

CREATE POLICY "products_update" ON products
  FOR UPDATE TO authenticated
  USING (business_id IN (SELECT business_id FROM user_businesses WHERE user_id = auth.uid()))
  WITH CHECK (business_id IN (SELECT business_id FROM user_businesses WHERE user_id = auth.uid()));

CREATE POLICY "products_delete" ON products
  FOR DELETE TO authenticated USING (
    business_id IN (SELECT business_id FROM user_businesses WHERE user_id = auth.uid())
  );

-- ── CLIENTS (scoped to user's businesses) ──
CREATE POLICY "clients_select" ON clients
  FOR SELECT TO authenticated USING (
    business_id IN (SELECT business_id FROM user_businesses WHERE user_id = auth.uid())
  );

CREATE POLICY "clients_insert" ON clients
  FOR INSERT TO authenticated WITH CHECK (
    business_id IN (SELECT business_id FROM user_businesses WHERE user_id = auth.uid())
  );

CREATE POLICY "clients_update" ON clients
  FOR UPDATE TO authenticated
  USING (business_id IN (SELECT business_id FROM user_businesses WHERE user_id = auth.uid()))
  WITH CHECK (business_id IN (SELECT business_id FROM user_businesses WHERE user_id = auth.uid()));

CREATE POLICY "clients_delete" ON clients
  FOR DELETE TO authenticated USING (
    business_id IN (SELECT business_id FROM user_businesses WHERE user_id = auth.uid())
  );

-- ─────────────────────────────────────────────
-- 10. TRIGGERS
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_businesses_updated_at ON businesses;
CREATE TRIGGER set_businesses_updated_at BEFORE UPDATE ON businesses FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS set_invoices_updated_at ON invoices;
CREATE TRIGGER set_invoices_updated_at BEFORE UPDATE ON invoices FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS set_products_updated_at ON products;
CREATE TRIGGER set_products_updated_at BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS set_clients_updated_at ON clients;
CREATE TRIGGER set_clients_updated_at BEFORE UPDATE ON clients FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ─────────────────────────────────────────────
-- ✅ DONE! Go back to the app and test.
-- ─────────────────────────────────────────────
