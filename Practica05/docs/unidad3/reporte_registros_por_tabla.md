# Registros y perfil por tabla

Conteos calculados de las tuplas `INSERT` de `Respaldo_01.sql`; no se infieren de `AUTO_INCREMENT`. En PK compuestas, se informa el mínimo/máximo observado de cada componente. El rango de fechas es el menor/mayor valor válido no cero entre las columnas de fecha de la tabla; no reemplaza los rangos por columna descritos en el texto. Fechas cero se excluyen de ese rango.

| Tabla | Filas INSERT | PK, mínimos y máximos | Rango temporal observado |
|---|---:|---|---|
| `tb_buyer_orders` | 8 | ID 1–8 | 2026-11-20 22:50:18 – 2026-11-21 13:40:56 |
| `tb_carts` | 5 | ID 5–9 | 2026-11-20 22:24:14 – 2026-11-21 13:15:30 |
| `tb_logs` | 53,413 | ID 1–53,413 | 2026-10-08 15:23:29 – 2026-11-21 13:42:43 |
| `tb_order_cancellations` | 2 | ID 1–2 | 2026-11-21 11:04:54 – 2026-11-21 13:39:57 |
| `tb_orders` | 4 | ID 1–4 | 2026-11-21 09:46:46 – 2026-11-21 13:41:08 |
| `tb_payment_transaction` | 15 | ID 1–15 | 2026-11-21 09:53:53 – 2026-11-21 13:38:13 |
| `tb_payments` | 9 | ID 1–9 | 2026-11-21 09:53:05 – 2026-11-21 13:37:22 |
| `tb_people` | 20,000 | person_ID 1–20,001 | 1960-12-01 – 2026-11-20 21:54:47 |
| `tb_products` | 15,016 | ID 1–15,016 | 2026-10-05 20:10:00 – 2026-11-21 13:42:43 |
| `tb_products_users_providers` | 15 | PK user_ID 20,011–20,013; product_ID 63–110 | 2026-11-20 19:19:39 – 2026-11-21 10:46:10 |
| `tb_refunds` | 2 | ID 1–2 | 2026-11-21 11:06:32 – 2026-11-21 13:40:42 |
| `tb_returns` | 1 | ID 1–1 | 2026-11-21 09:58:26 – 2026-11-21 09:59:53 |
| `tb_shipments` | 4 | ID 1–4 | 2026-11-18 09:56:28 – 2026-11-24 11:07:37 |
| `tb_user_addresses` | 4 | ID 1–4 | 2026-11-21 09:50:27 – 2026-11-21 13:34:09 |
| `tb_users` | 20,012 | ID 1–20,014 | 2026-10-08 15:23:29 – 2026-11-20 21:54:23 |
| `tbc_categories` | 100 | ID 1–100 | 2026-10-11 12:05:23 – 2026-10-11 12:05:23 |
| `tbc_payment_methods_types` | 6 | ID 1–6 | 2026-11-20 19:04:11 – 2026-11-20 19:52:01 |
| `tbd_address_components` | 23 | ID 1–23 | 2026-11-21 09:51:02 – 2026-11-21 13:35:48 |
| `tbd_cancellation_items` | 1 | PK cancellation_ID 1–1; product_ID 109–109 | 2026-11-21 11:05:24 – 2026-11-21 11:05:24 |
| `tbd_carts_items` | 22 | PK cart_ID 5–9; provider_ID 20,011–20,013; product_ID 63–110 | 2026-11-20 22:34:03 – 2026-11-21 13:21:41 |
| `tbd_order_items` | 0 | Sin valores | Sin valores |
| `tbd_product_categories` | 13,904 | PK product_Id 3–15,016; category_Id 1–100 | 2026-10-08 16:00:04 – 2026-11-21 11:33:11 |
| `tbd_return_items` | 1 | PK return_ID 1–1; product_ID 78–78 | 2026-11-21 09:58:35 – 2026-11-21 09:58:35 |
| `tbd_user_payment_methods` | 4 | ID 1–4 | 2026-11-21 09:52:12 – 2026-11-21 13:36:37 |
| `tbd_users_wishlist_products` | 0 | Sin valores | Sin valores |
| **Total** | **122,571** |  |  |

## Identificadores y duplicados

En las tablas con PK de una columna, los rangos anteriores son de esa PK. Para las seis tablas con PK compuesta se muestran los rangos por componente. Las filas no presentan PK duplicadas. Ninguna UNIQUE declarada presenta duplicados entre las filas insertadas. Los rangos no implican que todos los valores intermedios existan: por ejemplo `tb_users` tiene 20,012 filas pero IDs entre 1 y 20,014; `tb_people` tiene 20,000 filas y person_ID entre 1 y 20,001.

`tb_logs` tiene 53,413 tuplas con IDs 1 a 53,413, aunque su DDL dice `AUTO_INCREMENT=53414`. La cuenta real aquí proviene del número de tuplas y del ID perfilado, no del atributo AUTO_INCREMENT.

El DDL declara los siguientes próximos valores `AUTO_INCREMENT`; son metadatos del dump, no conteos de filas. En este respaldo coinciden con máximo + 1 para las tablas con IDs existentes. `tbd_order_items` es la excepción: declara 28, pero no tiene tuplas INSERT ni máximo observado, lo que puede indicar IDs previos eliminados o un estado histórico; conservar esa evidencia al decidir el inicio de la secuencia.

| Tabla | Filas | Máximo ID insertado | `AUTO_INCREMENT` en DDL |
|---|---:|---:|---:|
| `tb_buyer_orders` | 8 | 8 | 9 |
| `tb_carts` | 5 | 9 | 10 |
| `tb_logs` | 53,413 | 53,413 | 53,414 |
| `tb_order_cancellations` | 2 | 2 | 3 |
| `tb_orders` | 4 | 4 | 5 |
| `tb_payment_transaction` | 15 | 15 | 16 |
| `tb_payments` | 9 | 9 | 10 |
| `tb_people` | 20,000 | 20,001 | 20,002 |
| `tb_products` | 15,016 | 15,016 | 15,017 |
| `tb_refunds` | 2 | 2 | 3 |
| `tb_returns` | 1 | 1 | 2 |
| `tb_shipments` | 4 | 4 | 5 |
| `tb_user_addresses` | 4 | 4 | 5 |
| `tb_users` | 20,012 | 20,014 | 20,015 |
| `tbc_categories` | 100 | 100 | 101 |
| `tbc_payment_methods_types` | 6 | 6 | 7 |
| `tbd_address_components` | 23 | 23 | 24 |
| `tbd_order_items` | 0 | — | 28 |
| `tbd_user_payment_methods` | 4 | 4 | 5 |

## NULL y cadenas vacías

No hubo cadenas vacías `''` en los valores insertados. No hubo NULL en campos `NOT NULL`. Los NULL observados en columnas nullable:

| Tabla.columna | NULL | Observación |
|---|---:|---|
| `tb_buyer_orders.last_update` | 5 | nullable |
| `tb_carts.last_update` | 3 | nullable |
| `tb_payments.user_payment_method_ID` | 2 | relación opcional |
| `tb_people.courtesy_title` | 641 | dato opcional |
| `tb_people.birth_date` | 1 | dato opcional |
| `tb_people.country_code` | 1 | dato opcional |
| `tb_people.phone` | 1 | dato opcional |
| `tb_people.last_update` | 20,000 | toda la muestra |
| `tb_refunds.return_ID` | 2 | referencia opcional |
| `tb_user_addresses.latitude` | 4 | todas las direcciones |
| `tb_user_addresses.longitude` | 4 | todas las direcciones |
| `tb_user_addresses.last_update` | 1 | nullable |
| `tb_users.last_update` | 20,012 | toda la muestra |
| `tb_users.last_login` | 20,012 | toda la muestra |
| `tbc_categories.sup_id_category` | 12 | categoría raíz/sin superior |
| `tbc_payment_methods_types.last_update` | 6 | toda la muestra |
| `tbd_address_components.address_sup_ID` | 23 | todos los componentes sin padre |
| `tbd_address_components.last_update` | 6 | nullable |
| `tbd_user_payment_methods.last_update` | 1 | nullable |

Las demás columnas tienen cero NULL en las tuplas. En `tb_user_addresses`, los pares latitud/longitud son ambos NULL en las cuatro filas, coherente con el CHECK que permite coordenadas ambas ausentes; no hay punto geográfico que migrar.

## Valores especiales resumidos

- `BIT(1)` se serializa en el dump como bytes binarios. En `tb_products.status`: 13,016 unos y 2,000 ceros. En `tb_carts.status`: 4 unos y 1 cero. En las demás columnas BIT con filas, todos son uno. `tb_user_addresses.is_default`: 3 unos, 1 cero; `tbd_user_payment_methods.is_default`: 1 uno, 3 ceros. `tbd_user_payment_methods.is_default` es `TINYINT(1)`, no BIT.
- ENUM presentes tienen valores dentro de sus listas DDL; `tb_logs.table_operation` contiene 50,283 `Create`, 2,028 `Update`, 1,102 `Delete` y cero `READ`. Ver distribuciones por ENUM en [incidencias_migracion.md](incidencias_migracion.md).
- Valores decimales monetarios profileados no son negativos. Rango global observado entre esas columnas: mínimo 0.00 y máximo 132,683.86; no sumar columnas heterogéneas como si fueran una métrica única.
- No se encontró tipo `LONGTEXT`; las columnas `TEXT` no contienen cadenas vacías. `TEXT` puede contener NULL si el DDL lo permite, pero no hubo NULL en esas columnas en el dump.
