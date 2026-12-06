# Incidencias de migración detectadas en los datos

Los conteos de casos son celdas/literales en las tuplas del dump, no filas distintas salvo que se indique. Ningún dato fue corregido.

| Prioridad | Tabla / columna | Casos | Ejemplos / observación | Riesgo destino |
|---|---|---:|---|---|
| Crítica | `tb_products.creation_date` | 4,992 valores cero / filas | `0000-00-00 00:00:00`; IDs ejemplo: 9, 10, 11 | Valor inválido para `timestamp` PostgreSQL; carga puede fallar |
| Crítica | `tb_products.last_update` | 4,858 valores cero / filas | `0000-00-00 00:00:00`; IDs ejemplo: 63, 66, 70. Todos están entre los 4,992 casos de creation_date cero | Valor inválido para `timestamp` PostgreSQL; en total son 9,850 celdas de 4,992 productos afectados |
| Alta | `tb_users.last_update`, `tb_users.last_login` | 20,012 NULL cada una | Toda la muestra en ambas columnas | Conservar como NULL; no aplicar defaults actuales |
| Alta | `tb_people.last_update` | 20,000 NULL | Toda la muestra | Conservar nullable; verificar destino no la hace NOT NULL |
| Media | `tb_user_addresses.latitude`, `longitude` | 4 NULL cada una | Ambas coordenadas faltan en todas las direcciones | No fabricar ubicación; mantener pareja NULL |
| Media | IDs `tb_users.ID`, `tb_people.person_ID` | rangos exceden el conteo | 20,012 usuarios, rango 1–20,014; 20,000 personas, rango 1–20,001 | Huecos no son duplicados ni error por sí mismos; IDs explícitos requieren secuencia reajustada |
| Media | `tb_order_items` | 0 filas | Tabla tiene esquema y trigger, pero no tuples INSERT | No hay datos de ítems de compra que cargar; no inventar |
| Media | `tbd_users_wishlist_products` | 0 filas | Tabla definida, sin tuples INSERT | No hay wishlist que cargar |
| Media | `tb_logs` | 53,413 filas | IDs 1–53,413; DDL `AUTO_INCREMENT=53414` | Preservar historial, IDs y fechas; reajustar identidad a máximo + 1 |
| Revisión de modelo | `tbd_carts_items` → `tb_products_users_providers` | 22 filas; 0 parejas inválidas observadas | Cada `(provider_ID,product_ID)` está en la tabla de asociaciones | Las FK originales validan columnas por separado; representar pareja compuesta en futuro requiere validar y decidir cambio de esquema |
| Sin hallazgo estático | PK/UNIQUE/FK/NOT NULL | 0 duplicados / 0 huérfanos / 0 NULL obligatorios | Comparación sobre tuples INSERT; 0 filas con ancho incorrecto | No equivale a prueba de ejecución ni contempla collation PostgreSQL |

## Distribución ENUM encontrada

| Tabla.columna | Valores y cantidades |
|---|---|
| `tb_buyer_orders.fulfillment_status` | Pending 5; Delivered 2; Canceled 1 |
| `tb_logs.table_operation` | Create 50,283; Update 2,028; Delete 1,102; READ 0 |
| `tb_order_cancellations.cancellation_status` | Approved 1; Completed 1 |
| `tb_orders.order_status` | Completed 2; Pending 1; Cancelled 1 |
| `tb_payment_transaction.transaction_type` | Authorization 7; Charge 7; Refund 1 |
| `tb_payment_transaction.operation_status` | Completed 13; Failed 2 |
| `tb_people.gender` | Hombre 9,929; Mujer 9,430; Prefiero no decirlo 641 |
| `tb_products_users_providers.type_ownership` | Owner 15 |
| `tb_refunds.refund_status` | Completed 2 |
| `tb_returns.return_status` | Accepted 1 |
| `tb_shipments.shipping_status` | Delivered 4 |
| `tbd_return_items.item_condition` | Damaged 1 |

Todos los ENUM insertados coinciden con algún literal permitido por su DDL. Los valores no observados siguen perteneciendo al dominio permitido y el diseño PostgreSQL debe conservarlos.

## Rangos DECIMAL observados

| Tabla.columna | Mínimo | Máximo |
|---|---:|---:|
| `tb_buyer_orders.subtotal` | 17,772.97 | 132,683.86 |
| `tb_buyer_orders.shipping_cost` | 0.00 | 99.00 |
| `tb_orders.total_amount` | 17,772.97 | 207,456.70 |
| `tb_payment_transaction.amount` | 1,502.97 | 74,705.94 |
| `tb_payments.total_amount` | 19,275.94 | 74,705.94 |
| `tb_products.current_price` | 18.54 | 45,993.34 |
| `tb_refunds.refund_amount` | 0.00 | 1,502.97 |
| `tb_shipments.shipping_cost` | 0.00 | 297.00 |

No se encontró decimal negativo en estas columnas. El rango no acredita que cualquier valor futuro quepa en la precisión/escala de destino; debe preservarse `DECIMAL(p,s)` como `numeric(p,s)` y reconciliarse antes/después de carga.

## Tipos especiales y calidad de cadenas

El dump contiene `BIT(1)`, `TINYINT(1)`, ENUM, `DECIMAL`, `TEXT`, `DATETIME`, `DATE`, `UNSIGNED`, `AUTO_INCREMENT` y una columna generada almacenada. No se encontró `LONGTEXT` entre las 25 tablas. No hubo cadenas vacías ni caracteres de control inesperados detectados como valores de texto por el perfilado. En los BIT el dump usa literales `_binary`/bytes NUL y SOH; convertirlos mediante interpretación de bytes, no comparando texto de representación.

El origen declara collation `utf8mb4_0900_ai_ci`. Aunque no aparecieron duplicados exactos bajo las restricciones actuales, PostgreSQL puede tener reglas distintas de mayúsculas/acentos y encontrar colisiones o cambiar ordenamiento. Probar email, nick, SKU, nombres de categoría y códigos antes de recrear UNIQUE.
