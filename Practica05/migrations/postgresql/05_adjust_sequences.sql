-- PREPARATION ONLY. Run after loading explicit source IDs.
-- Non-empty tables set sequence to MAX(ID), marked called; next generated ID is MAX+1.
-- Empty tbd_order_items preserves source AUTO_INCREMENT=28.
SELECT setval(pg_get_serial_sequence('practica05_u3.tb_buyer_orders', 'ID'), COALESCE(MAX("ID"), 9), COUNT(*) > 0) FROM practica05_u3.tb_buyer_orders;
SELECT setval(pg_get_serial_sequence('practica05_u3.tb_carts', 'ID'), COALESCE(MAX("ID"), 10), COUNT(*) > 0) FROM practica05_u3.tb_carts;
SELECT setval(pg_get_serial_sequence('practica05_u3.tb_logs', 'ID'), COALESCE(MAX("ID"), 53414), COUNT(*) > 0) FROM practica05_u3.tb_logs;
SELECT setval(pg_get_serial_sequence('practica05_u3.tb_order_cancellations', 'ID'), COALESCE(MAX("ID"), 3), COUNT(*) > 0) FROM practica05_u3.tb_order_cancellations;
SELECT setval(pg_get_serial_sequence('practica05_u3.tb_orders', 'ID'), COALESCE(MAX("ID"), 5), COUNT(*) > 0) FROM practica05_u3.tb_orders;
SELECT setval(pg_get_serial_sequence('practica05_u3.tb_payment_transaction', 'ID'), COALESCE(MAX("ID"), 16), COUNT(*) > 0) FROM practica05_u3.tb_payment_transaction;
SELECT setval(pg_get_serial_sequence('practica05_u3.tb_payments', 'ID'), COALESCE(MAX("ID"), 10), COUNT(*) > 0) FROM practica05_u3.tb_payments;
SELECT setval(pg_get_serial_sequence('practica05_u3.tb_people', 'person_ID'), COALESCE(MAX("person_ID"), 20002), COUNT(*) > 0) FROM practica05_u3.tb_people;
SELECT setval(pg_get_serial_sequence('practica05_u3.tb_products', 'ID'), COALESCE(MAX("ID"), 15017), COUNT(*) > 0) FROM practica05_u3.tb_products;
SELECT setval(pg_get_serial_sequence('practica05_u3.tb_refunds', 'ID'), COALESCE(MAX("ID"), 3), COUNT(*) > 0) FROM practica05_u3.tb_refunds;
SELECT setval(pg_get_serial_sequence('practica05_u3.tb_returns', 'ID'), COALESCE(MAX("ID"), 2), COUNT(*) > 0) FROM practica05_u3.tb_returns;
SELECT setval(pg_get_serial_sequence('practica05_u3.tb_shipments', 'ID'), COALESCE(MAX("ID"), 5), COUNT(*) > 0) FROM practica05_u3.tb_shipments;
SELECT setval(pg_get_serial_sequence('practica05_u3.tb_user_addresses', 'ID'), COALESCE(MAX("ID"), 5), COUNT(*) > 0) FROM practica05_u3.tb_user_addresses;
SELECT setval(pg_get_serial_sequence('practica05_u3.tb_users', 'ID'), COALESCE(MAX("ID"), 20015), COUNT(*) > 0) FROM practica05_u3.tb_users;
SELECT setval(pg_get_serial_sequence('practica05_u3.tbc_categories', 'ID'), COALESCE(MAX("ID"), 101), COUNT(*) > 0) FROM practica05_u3.tbc_categories;
SELECT setval(pg_get_serial_sequence('practica05_u3.tbc_payment_methods_types', 'ID'), COALESCE(MAX("ID"), 7), COUNT(*) > 0) FROM practica05_u3.tbc_payment_methods_types;
SELECT setval(pg_get_serial_sequence('practica05_u3.tbd_address_components', 'ID'), COALESCE(MAX("ID"), 24), COUNT(*) > 0) FROM practica05_u3.tbd_address_components;
SELECT setval(pg_get_serial_sequence('practica05_u3.tbd_order_items', 'ID'), 28, false);
SELECT setval(pg_get_serial_sequence('practica05_u3.tbd_user_payment_methods', 'ID'), COALESCE(MAX("ID"), 5), COUNT(*) > 0) FROM practica05_u3.tbd_user_payment_methods;
