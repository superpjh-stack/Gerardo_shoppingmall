-- ============================================================
-- Light Shopping Mall — Complete PostgreSQL Schema
-- Run this in: Supabase Dashboard > SQL Editor
-- ============================================================

-- ------------------------------------------------------------
-- Extensions
-- ------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- TABLES
-- ============================================================

-- ------------------------------------------------------------
-- products
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS products (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text        NOT NULL,
  price       integer     NOT NULL CHECK (price > 0),
  description text,
  image_url   text,
  is_active   boolean     NOT NULL DEFAULT true,
  stock       integer     NOT NULL DEFAULT 999 CHECK (stock >= 0),
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------
-- orders
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS orders (
  id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id      uuid        NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  quantity        integer     NOT NULL DEFAULT 1 CHECK (quantity > 0),
  buyer_name      text        NOT NULL,
  buyer_phone     text        NOT NULL,
  address         text        NOT NULL,
  address_detail  text,
  total_amount    integer     NOT NULL CHECK (total_amount > 0),
  status          text        NOT NULL DEFAULT 'pending'
                              CHECK (status IN ('pending','paid','shipped','done','cancelled')),
  tracking_number text,
  payment_key     text        UNIQUE,
  toss_order_id   text        UNIQUE NOT NULL,
  paid_at         timestamptz,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);

-- ============================================================
-- INDEXES
-- ============================================================

-- Active products listing (most recent first)
CREATE INDEX IF NOT EXISTS idx_products_active_created
  ON products (is_active, created_at DESC);

-- Admin orders list (most recent first)
CREATE INDEX IF NOT EXISTS idx_orders_created
  ON orders (created_at DESC);

-- Admin dashboard status filter
CREATE INDEX IF NOT EXISTS idx_orders_status
  ON orders (status, created_at DESC);

-- Per-product order aggregation
CREATE INDEX IF NOT EXISTS idx_orders_product_id
  ON orders (product_id);

-- ============================================================
-- TRIGGERS — updated_at auto-refresh
-- ============================================================

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_products_updated_at ON products;
CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_orders_updated_at ON orders;
CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders   ENABLE ROW LEVEL SECURITY;

-- ------------------------------------------------------------
-- products RLS policies
-- ------------------------------------------------------------

-- Anonymous buyers: read active products only
DROP POLICY IF EXISTS "public_read_active_products" ON products;
CREATE POLICY "public_read_active_products"
  ON products FOR SELECT
  TO anon
  USING (is_active = true);

-- Authenticated admin: full CRUD
DROP POLICY IF EXISTS "admin_all_products" ON products;
CREATE POLICY "admin_all_products"
  ON products FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- ------------------------------------------------------------
-- orders RLS policies
-- ------------------------------------------------------------

-- Anonymous buyers: INSERT only (order creation, pending status only)
DROP POLICY IF EXISTS "public_insert_orders" ON orders;
CREATE POLICY "public_insert_orders"
  ON orders FOR INSERT
  TO anon
  WITH CHECK (status = 'pending');

-- Anonymous buyers: SELECT own order by toss_order_id
-- (toss_order_id passed as URL param on order complete page)
DROP POLICY IF EXISTS "public_read_own_order" ON orders;
CREATE POLICY "public_read_own_order"
  ON orders FOR SELECT
  TO anon
  USING (toss_order_id = current_setting('app.current_toss_order_id', true));

-- Authenticated admin: full CRUD
DROP POLICY IF EXISTS "admin_all_orders" ON orders;
CREATE POLICY "admin_all_orders"
  ON orders FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- ============================================================
-- STORAGE — product-images bucket
-- ============================================================

-- Create the bucket (public read)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'product-images',
  'product-images',
  true,
  5242880,  -- 5 MB
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE
  SET public            = EXCLUDED.public,
      file_size_limit   = EXCLUDED.file_size_limit,
      allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Storage RLS policies

-- Anonymous: read (public bucket — belt-and-suspenders policy)
DROP POLICY IF EXISTS "public_read_product_images" ON storage.objects;
CREATE POLICY "public_read_product_images"
  ON storage.objects FOR SELECT
  TO anon
  USING (bucket_id = 'product-images');

-- Authenticated admin: upload
DROP POLICY IF EXISTS "admin_write_product_images" ON storage.objects;
CREATE POLICY "admin_write_product_images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'product-images');

-- Authenticated admin: update (overwrite)
DROP POLICY IF EXISTS "admin_update_product_images" ON storage.objects;
CREATE POLICY "admin_update_product_images"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'product-images');

-- Authenticated admin: delete
DROP POLICY IF EXISTS "admin_delete_product_images" ON storage.objects;
CREATE POLICY "admin_delete_product_images"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'product-images');
