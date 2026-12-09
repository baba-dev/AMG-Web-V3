-- VAT is added at checkout (5%); the customer's post-payment brief is stored on the order.
ALTER TABLE orders ADD COLUMN subtotal_baisa INTEGER NOT NULL DEFAULT 0;
ALTER TABLE orders ADD COLUMN vat_baisa INTEGER NOT NULL DEFAULT 0;
ALTER TABLE orders ADD COLUMN intake_json TEXT;
ALTER TABLE orders ADD COLUMN intake_at TEXT;
