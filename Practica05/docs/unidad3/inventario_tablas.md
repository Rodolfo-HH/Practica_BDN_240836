# Inventario de tablas

Fuente: `backups/Respaldo_01.sql`. Se encontraron **25 tablas** InnoDB. Las columnas se listan como `columna tipo`; los atributos `UNSIGNED`, nulabilidad, valores por defecto, `AUTO_INCREMENT`, columnas generadas, ENUM, PK/FK/check e índices deben conservarse según la definición original; aquí se prioriza un catálogo legible de nombre y tipo base. `BIT(1)` aparece como indicador booleano. Los campos de fecha usan `DATETIME` salvo indicación.

| Tabla | Columnas y tipos |
|---|---|
| `tb_buyer_orders` | ID INT UNSIGNED; seller_ID INT UNSIGNED; subtotal DECIMAL(12,2); shipping_cost DECIMAL(12,2); fulfillment_status ENUM; status BIT(1); creation_date DATETIME; last_update DATETIME |
| `tb_carts` | ID INT UNSIGNED; user_ID INT UNSIGNED; status BIT(1); creation_date DATETIME; last_update DATETIME |
| `tb_logs` | ID INT; table_name VARCHAR(80); table_operation ENUM; db_user VARCHAR(80); operation_date DATETIME; operation_description TEXT; operation_status BIT(1) |
| `tb_order_cancellations` | ID INT UNSIGNED; payment_ID INT UNSIGNED; requested_by_user_ID INT UNSIGNED; reason TEXT; cancellation_status ENUM; status BIT(1); creation_date DATETIME; last_update DATETIME |
| `tb_orders` | ID INT UNSIGNED; user_ID INT UNSIGNED; order_number VARCHAR(50); total_amount DECIMAL(10,2); order_status ENUM; status BIT(1); creation_date DATETIME; last_update DATETIME |
| `tb_payment_transaction` | ID INT UNSIGNED; payment_ID INT UNSIGNED; transaction_type ENUM; amount DECIMAL(10,2); currency VARCHAR(3); gateway_transaction_id VARCHAR(255); gateway_response TEXT; operation_status ENUM; status BIT(1); creation_date DATETIME; last_update DATETIME |
| `tb_payments` | ID INT UNSIGNED; user_ID INT UNSIGNED; payment_method_type_ID INT UNSIGNED; user_payment_method_ID BIGINT UNSIGNED; total_amount DECIMAL(10,2); currency VARCHAR(3); status BIT(1); creation_date DATETIME; last_update DATETIME |
| `tb_people` | person_ID BIGINT UNSIGNED; user_ID INT UNSIGNED; courtesy_title VARCHAR(20); given_names VARCHAR(150); family_names VARCHAR(150); birth_date DATE; gender ENUM; country_code CHAR(2); phone VARCHAR(25); status BIT(1); creation_date DATETIME; last_update DATETIME |
| `tb_products` | ID INT UNSIGNED; SKU VARCHAR(50); name VARCHAR(250); description TEXT; current_price DECIMAL(10,2); current_stock INT UNSIGNED; status BIT(1); creation_date DATETIME; last_update DATETIME |
| `tb_products_users_providers` | user_ID INT UNSIGNED; product_ID INT UNSIGNED; type_ownership ENUM; status BIT(1); available_date DATETIME; creation_date DATETIME; last_update DATETIME |
| `tb_refunds` | ID INT UNSIGNED; payment_ID INT UNSIGNED; cancellation_ID INT UNSIGNED; return_ID INT UNSIGNED; refund_amount DECIMAL(10,2); refund_reason TEXT; refund_status ENUM; gateway_refund_id VARCHAR(255); status BIT(1); creation_date DATETIME; last_update DATETIME |
| `tb_returns` | ID INT UNSIGNED; payment_ID INT UNSIGNED; product_ID INT UNSIGNED; user_ID INT UNSIGNED; quantity INT UNSIGNED; return_reason TEXT; return_status ENUM; status BIT(1); creation_date DATETIME; last_update DATETIME |
| `tb_shipments` | ID INT UNSIGNED; payment_ID INT UNSIGNED; shipping_company VARCHAR(100); tracking_number VARCHAR(100); shipping_cost DECIMAL(10,2); shipping_status ENUM; shipped_date DATETIME; estimated_delivery_date DATETIME; actual_delivery_date DATETIME; status BIT(1); creation_date DATETIME; last_update DATETIME |
| `tb_user_addresses` | ID BIGINT UNSIGNED; user_ID INT UNSIGNED; address_label VARCHAR(100); recipient_name VARCHAR(150); recipient_phone VARCHAR(25); delivery_instructions VARCHAR(500); latitude DECIMAL(10,7); longitude DECIMAL(10,7); is_default TINYINT(1); status BIT(1); creation_date DATETIME; last_update DATETIME |
| `tb_users` | ID INT UNSIGNED; email VARCHAR(100); nick VARCHAR(50); password VARCHAR(255); creation_date DATETIME; last_update DATETIME; last_login DATETIME; status BIT(1) |
| `tbc_categories` | ID INT UNSIGNED; name VARCHAR(120); description TEXT; sup_id_category INT UNSIGNED; status BIT(1); creation_date DATETIME; last_update DATETIME |
| `tbc_payment_methods_types` | ID INT UNSIGNED; code VARCHAR(30); description TEXT; status BIT(1); creation_date DATETIME; last_update DATETIME |
| `tbd_address_components` | ID BIGINT UNSIGNED; address_ID BIGINT UNSIGNED; value VARCHAR(255); component_type VARCHAR(50); status BIT(1); address_sup_ID BIGINT UNSIGNED; creation_date DATETIME; last_update DATETIME |
| `tbd_cancellation_items` | cancellation_ID INT UNSIGNED; product_ID INT UNSIGNED; quantity INT UNSIGNED; cancellation_reason TEXT; status BIT(1); creation_date DATETIME; last_update DATETIME |
| `tbd_carts_items` | cart_ID INT UNSIGNED; provider_ID INT UNSIGNED; product_ID INT UNSIGNED; quantity INT UNSIGNED; creation_date DATETIME |
| `tbd_order_items` | ID INT UNSIGNED; seller_order_ID INT UNSIGNED; product_ID INT UNSIGNED; provider_ID INT UNSIGNED; product_name VARCHAR(255); quantity INT UNSIGNED; unit_price DECIMAL(12,2); subtotal DECIMAL(12,2) generado; creation_date DATETIME |
| `tbd_product_categories` | product_Id INT UNSIGNED; category_Id INT UNSIGNED; status BIT(1); creation_date DATETIME; last_update DATETIME |
| `tbd_return_items` | return_ID INT UNSIGNED; product_ID INT UNSIGNED; quantity INT UNSIGNED; item_condition ENUM; status BIT(1); creation_date DATETIME; last_update DATETIME |
| `tbd_user_payment_methods` | ID BIGINT UNSIGNED; user_ID INT UNSIGNED; payment_method_type_ID INT UNSIGNED; provider VARCHAR(60); provider_method_ref VARCHAR(255); label VARCHAR(100); last_four CHAR(4); is_default TINYINT(1); status BIT(1); creation_date DATETIME; last_update DATETIME |
| `tbd_users_wishlist_products` | user_ID INT UNSIGNED; product_ID INT UNSIGNED; status BIT(1); creation_date DATETIME; last_update DATETIME |

## Notas de conversión

MySQL `ENUM`, `BIT`, `TINYINT(1)`, `AUTO_INCREMENT`, `ON UPDATE CURRENT_TIMESTAMP` y `UNSIGNED` requieren decisiones explícitas en PostgreSQL. `tbd_order_items.subtotal` es una columna generada almacenada. La definición original exacta es la autoridad para defaults, restricciones y nulabilidad; no se propone DDL en este documento.
