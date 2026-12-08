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
  paymob_txn_id TEXT,
  work_order_sent_at TEXT,
  receipt_sent_at TEXT,
  created_at TEXT NOT NULL,
  paid_at TEXT
);
