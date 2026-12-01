-- New entries use three units only: กก. (weight, 2 decimals), ชิ้น, เครื่อง (whole numbers).
-- Make sure they exist. Existing units, products, bills and sales are left exactly as they are.
INSERT INTO "units" ("name", "sort_order") VALUES ('กก.', 0), ('ชิ้น', 1), ('เครื่อง', 2) ON CONFLICT ("name") DO NOTHING;
