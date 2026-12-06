# Orden de carga de tablas

Este orden respeta las FK observadas. Los scripts separan la creación de tablas y constraints; se recomienda cargar padres antes de dependientes y aplicar constraints al final del ensayo tras detectar cualquier incidencia. La tabla `tb_orders` y `tb_buyer_orders` son objetos distintos; no se inventa una relación entre ellos.

## Lotes topológicos propuestos

| Lote | Tablas | Dependencia |
|---|---|---|
| 0. Estructura vacía | Crear las 25 tablas y la auxiliar `migration_incidents`; todavía sin carga | `00`–`02` scripts; la auxiliar es independiente y registra conversiones durante carga |
| 1. Padres independientes | `tb_users`, `tb_products`, `tbc_payment_methods_types` | No dependen de otras tablas |
| 2. Catálogos y entidades de usuario | `tbc_categories`, `tb_people`, `tb_carts`, `tb_user_addresses`, `tb_orders`, `tb_products_users_providers`, `tbd_user_payment_methods`, `tb_buyer_orders` | Categorías pueden referirse a categoría superior; las demás dependen de lote 1 |
| 3. Dependientes directos | `tbd_address_components`, `tbd_product_categories`, `tbd_carts_items`, `tbd_order_items`, `tbd_users_wishlist_products`, `tb_payments` | Componentes requieren dirección; asociaciones requieren productos/proveedores; pagos requieren usuario, tipo y método opcional |
| 4. Operaciones de pago/fulfillment | `tb_payment_transaction`, `tb_shipments`, `tb_returns`, `tb_order_cancellations` | Requieren `tb_payments`; devoluciones además producto/usuario; cancelaciones usuario |
| 5. Detalles y cierres | `tbd_cancellation_items`, `tbd_return_items`, `tb_refunds` | Detalles requieren cancelación/devolución y producto; refund requiere pago y opcionalmente cancelación/devolución |
| 6. Auditoría histórica | `tb_logs` | Sin FK al negocio; cargar filas preservando ID/fecha/texto con triggers de auditoría aún no activados |
| 7. Constraints e índices | `03_constraints.sql`, después de validar integridad; luego `04_indexes.sql` | Todas las tablas y claves destino existen. FK de carts/order items usa pareja compuesta proveedor-producto |
| 8. Secuencias | `05_adjust_sequences.sql` | Después de insertar todos los IDs históricos; `tbd_order_items` sin filas conserva inicio 28 del DDL |
| 9. Objetos derivados | Vistas, funciones de triggers y triggers luego de convertir y comparar | Archivos PENDING necesitan terminarse antes de declararlos completos |

## Notas de dependencia

- `tbc_categories.sup_id_category` es autorreferenciada. En carga topológica, cargar categorías padre primero; alternativa: crear FK al final como propone el ensayo. Comprobar ciclos si el negocio los prohíbe.
- `tbd_address_components` referencia dirección y `(address_ID, address_sup_ID)` dentro de la propia tabla. Cargar componentes de raíz antes que descendientes o posponer FK hasta validación.
- `tbd_user_payment_methods` no apunta a pagos. Puede cargarse antes de `tb_payments`, que tiene la FK nullable a método.
- `tb_returns` depende de pagos, productos y usuarios. `tb_refunds` puede referir devolución y cancelación; por eso debe esperar al lote 4.
- `tbd_carts_items` y `tbd_order_items` deben referir una asociación proveedor-producto válida. El origen modela la referencia con dos FK independientes; el script propone una FK compuesta. El perfilado halló 22 parejas de carrito válidas y cero filas de order items.
- `tb_logs` debe importarse sin disparar de nuevo la auditoría. Los triggers MySQL originales insertan en `tb_logs`; su equivalente PostgreSQL solo se habilita para operaciones posteriores a la carga histórica.
- La tabla de incidencias comienza vacía pero se escribe en el proceso de conversión de fechas. Sus filas se reconcilian aparte del total original de 122,571.

## Ajuste de secuencias

Hay 19 columnas `AUTO_INCREMENT` en las tablas originales. Después de cargar los IDs, las secuencias deben apuntar al máximo insertado con estado `called=true` para que el siguiente valor sea máximo+1. En `tbd_order_items` no hay IDs cargados y el DDL conserva `AUTO_INCREMENT=28`; el borrador inicia ahí con `called=false`. Si carga parcial, no ejecutar el ajuste como si fuera migración completa. La tabla auxiliar de incidencias tiene identidad propia y no forma parte de las 19 secuencias de origen.
