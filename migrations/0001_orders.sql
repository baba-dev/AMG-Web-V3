CREATE TABLE IF NOT EXISTS orders (
  ref TEXT PRIMARY KEY,
  status TEXT NOT NULL CHECK (status IN ('pending', 'paid', 'failed')),
  total_baisa INTEGER NOT NULL,
  currency TEXT NOT NULL,
  customer_name TEXT,
  customer_email TEXT,
  customer_phone TEXT,
  customer_note TEXT,
  items_json TEXT NOT NULL,
  paymob_intention_id TEXT,
  paymob_order_id TEXT,
  paymob_txn_id TEXT,
  work_order_sent_at TEXT,
  receipt_sent_at TEXT,
  work_order_claim_at INTEGER,
  receipt_claim_at INTEGER,
  created_at TEXT NOT NULL,
  paid_at TEXT
);

-- A Paymob transaction can pay exactly one order.
CREATE UNIQUE INDEX IF NOT EXISTS orders_paymob_txn_unique ON orders (paymob_txn_id) WHERE paymob_txn_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS orders_status_created ON orders (status, created_at);
