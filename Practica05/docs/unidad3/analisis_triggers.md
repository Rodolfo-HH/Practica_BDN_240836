# Análisis de los 72 triggers

## Hallazgo

Se identificaron 72 definiciones con nombres `trg_*`: tres por cada una de estas 24 tablas, para `AFTER INSERT`, `AFTER UPDATE` y `AFTER DELETE`. No hay triggers para `tb_logs`, por lo que la escritura en auditoría no genera recursión. Los cuerpos observados insertan en `tb_logs`, obtienen el actor con `USER()`, construyen descripciones mediante `CONCAT`/`SUBSTRING_INDEX` y registran `Create`, `Update` o `Delete`. Son triggers de auditoría; no se observa que calculen totales o apliquen reglas de negocio adicionales. Todos están definidos con `DEFINER` MySQL, algunas veces cuenta `root@localhost` y otras `Rodolfo.Hernandez@%`.

La lista oficial de reglas de auditoría (campos esperados, actor de aplicación, retención) no está disponible. El análisis es del texto del dump, no de triggers desplegados en un servidor.

## Inventario por tabla y evento

Cada nombre listado tiene los sufijos `_after_insert`, `_after_update`, `_after_delete` salvo los nombres abreviados como están en el archivo. Eventos: AFTER INSERT / UPDATE / DELETE.

| Tabla observada | Trigger INSERT | Trigger UPDATE | Trigger DELETE |
|---|---|---|---|
| `tb_buyer_orders` | `trg_buyer_orders_after_insert` | `trg_buyer_orders_after_update` | `trg_buyer_orders_after_delete` |
| `tb_carts` | `trg_carts_after_insert` | `trg_carts_after_update` | `trg_carts_after_delete` |
| `tb_order_cancellations` | `trg_tb_ord_canc_after_insert` | `trg_tb_ord_canc_after_update` | `trg_tb_ord_canc_after_delete` |
| `tb_orders` | `trg_orders_after_insert` | `trg_orders_after_update` | `trg_orders_after_delete` |
| `tb_payment_transaction` | `trg_tb_pay_trans_after_insert` | `trg_tb_pay_trans_after_update` | `trg_tb_pay_trans_after_delete` |
| `tb_payments` | `trg_tb_payments_after_insert` | `trg_tb_payments_after_update` | `trg_tb_payments_after_delete` |
| `tb_people` | `trg_people_after_insert` | `trg_people_after_update` | `trg_people_after_delete` |
| `tb_products` | `trg_products_after_insert` | `trg_products_after_update` | `trg_products_after_delete` |
| `tb_products_users_providers` | `trg_products_users_providers_after_insert` | `trg_products_users_providers_after_update` | `trg_products_users_providers_after_delete` |
| `tb_refunds` | `trg_tb_refunds_after_insert` | `trg_tb_refunds_after_update` | `trg_tb_refunds_after_delete` |
| `tb_returns` | `trg_tb_returns_after_insert` | `trg_tb_returns_after_update` | `trg_tb_returns_after_delete` |
| `tb_shipments` | `trg_tb_shipments_after_insert` | `trg_tb_shipments_after_update` | `trg_tb_shipments_after_delete` |
| `tb_user_addresses` | `trg_user_addresses_after_insert` | `trg_user_addresses_after_update` | `trg_user_addresses_after_delete` |
| `tb_users` | `trg_users_after_insert` | `trg_users_after_update` | `trg_users_after_delete` |
| `tbc_categories` | `trg_categories_after_insert` | `trg_categories_after_update` | `trg_categories_after_delete` |
| `tbc_payment_methods_types` | `trg_tbc_pmt_after_insert` | `trg_tbc_pmt_after_update` | `trg_tbc_pmt_after_delete` |
| `tbd_address_components` | `trg_address_components_after_insert` | `trg_address_components_after_update` | `trg_address_components_after_delete` |
| `tbd_cancellation_items` | `trg_tbd_canc_items_after_insert` | `trg_tbd_canc_items_after_update` | `trg_tbd_canc_items_after_delete` |
| `tbd_carts_items` | `trg_carts_items_after_insert` | `trg_carts_items_after_update` | `trg_carts_items_after_delete` |
| `tbd_order_items` | `trg_order_items_after_insert` | `trg_order_items_after_update` | `trg_order_items_after_delete` |
| `tbd_product_categories` | `trg_product_categories_after_insert` | `trg_product_categories_after_update` | `trg_product_categories_after_delete` |
| `tbd_return_items` | `trg_tbd_ret_items_after_insert` | `trg_tbd_ret_items_after_update` | `trg_tbd_ret_items_after_delete` |
| `tbd_user_payment_methods` | `trg_user_payment_methods_after_insert` | `trg_user_payment_methods_after_update` | `trg_user_payment_methods_after_delete` |
| `tbd_users_wishlist_products` | `trg_wishlist_after_insert` | `trg_wishlist_after_update` | `trg_wishlist_after_delete` |

## Adaptación a PL/pgSQL

En PostgreSQL cada trigger table/event enlaza a una función `RETURNS trigger` PL/pgSQL. La función usa `NEW` en INSERT/UPDATE, `OLD` en DELETE; `USER()` puede mapear a `CURRENT_USER` solo si el usuario de conexión realmente representa al actor final. Con pool/API compartida, se necesitaría un contexto de actor autenticado y validado por la aplicación, sin confiar en una variable libre del cliente. El resultado de función debe retornar `NEW` o `OLD` de acuerdo con el evento, aunque AFTER triggers ignoran el valor práctico.

Reescribir `CONCAT`/`SUBSTRING_INDEX` con funciones PostgreSQL o evitar derivar el actor de una cadena `usuario@host`. Reemplazar `DELIMITER`, comentarios ejecutables, `DEFINER`, literales `b'1'` y tipos/valores MySQL. Usar `INSERT ... RETURNING` no aplica para registrar la fila ya insertada salvo que el ID provenga de `NEW`. Crear funciones por operación o una función común parametrizada solo después de diseñar la lista permitida de tablas y las reglas de seguridad.

El evento `AFTER UPDATE` actualmente parece generar un registro por cualquier actualización, no un diff por campos. No cambiar a diff sin autorización/regla, porque altera el historial. DELETE debe tomar los datos de `OLD`, y no de `NEW`. Mantener semántica transaccional: el insert en `tb_logs` debe fallar o confirmarse dentro de la misma transacción que el cambio salvo decisión explícita de auditoría externa.

## Riesgos y plan de verificación

| Riesgo | Efecto posible | Verificación futura |
|---|---|---|
| Actor cambia al migrar de USER() a CURRENT_USER | Los logs podrían registrar la cuenta del pool en vez del usuario final | Probar conexión directa y flujo con pool; comparar actor esperado |
| Texto generado cambia por encoding/idioma | Pérdida de búsquedas o trazabilidad histórica | Comparar campos log por evento, conservar datos UTF-8 y definir formato estable |
| Trigger duplicado durante carga de datos | Doble auditoría | Cargar históricos antes de activar los nuevos triggers o suprimirlos en carga controlada; reconciliar conteos |
| DELETE usa campos de fila equivocados | Log incompleto | Prueba delete con comparación del registro OLD |
| Definer/privilegios no se trasladan | Falla al crear/escribir logs o exceso de privilegios | Crear roles PostgreSQL mínimos y probar permisos con rol de aplicación |
| 72 implementaciones separadas divergen | Cobertura dispareja | Matriz automatizada de 24×3 operaciones en base temporal, una inserción de log esperada por operación |
| No cubre cambios de `tb_logs` | Edición/borrado de auditoría no se registra | Definir controles de permisos, append-only o auditoría externa sin crear recursión |

No se implementa PL/pgSQL en esta fase. La generación y prueba requerirá autorización posterior y una instancia PostgreSQL aislada.
