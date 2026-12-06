# Inventario de objetos de base de datos

## Tablas e índices

Hay 25 tablas InnoDB. Todas tienen PK. Índices secundarios declarados (además de las PK):

| Tabla | Índices secundarios (nombre) |
|---|---|
| `tb_buyer_orders` | `seller_ID` |
| `tb_carts` | UNIQUE `uk_cart_user` |
| `tb_order_cancellations` | `fk_order_cancellations_payment`, `fk_order_cancellations_user` |
| `tb_orders` | UNIQUE `uk_order_number`, `fk_orders_user` |
| `tb_payment_transaction` | `fk_payment_transaction` |
| `tb_payments` | `fk_payments_user`, `fk_payments_method_type`, `fk_payments_user_method` |
| `tb_people` | UNIQUE `user_ID` |
| `tb_products` | UNIQUE `SKU` |
| `tb_products_users_providers` | `fk_products2` |
| `tb_refunds` | `fk_refunds_payment`, `fk_refunds_cancellation`, `fk_refunds_return` |
| `tb_returns` | `fk_returns_payment`, `fk_returns_product`, `fk_returns_user` |
| `tb_shipments` | `fk_shipments_payment` |
| `tb_user_addresses` | `idx_user_addresses` |
| `tb_users` | UNIQUE `email`, UNIQUE `nick` |
| `tbc_categories` | UNIQUE `name`, `fk_superior_category` |
| `tbc_payment_methods_types` | UNIQUE `code_UNIQUE` |
| `tbd_address_components` | UNIQUE `uk_address_component`, `idx_address_parent` |
| `tbd_cancellation_items` | `fk_cancellation_items_product` |
| `tbd_carts_items` | `provider_ID`, `product_ID` |
| `tbd_order_items` | `seller_order_ID`, `product_ID`, `provider_ID` |
| `tbd_product_categories` | `fk_pc_category` |
| `tbd_return_items` | `fk_return_items_product` |
| `tbd_user_payment_methods` | UNIQUE `uk_provider_method`, `user_ID`, `payment_method_type_ID` |
| `tbd_users_wishlist_products` | `fk_products3` |

`tb_logs` tiene únicamente su PK. Existen restricciones `CHECK` explícitas para coordenadas, importes no negativos y cantidades positivas. Los índices listados con nombres de FK son también los índices de soporte correspondientes.

Las PK/FK compuestas principales son `tb_products_users_providers(user_ID,product_ID)`, `tbd_carts_items(cart_ID,provider_ID,product_ID)`, `tbd_product_categories(product_Id,category_Id)`, `tbd_return_items(return_ID,product_ID)` y `tbd_users_wishlist_products(user_ID,product_ID)`. `tbd_address_components` tiene UNIQUE `(address_ID,ID)` para su FK autorreferenciada compuesta.

## Vistas (31 distintas)

El dump contiene estas 31 vistas distintas: `vw_practica04_caso_1`, `vw_practica04_caso_2`, `vw_practica04_caso_3`, `vw_practica04_caso_4`, `vw_practica04_caso_5`, `vw_total_products_by_category`, `vw_trazabilidad_address_components`, `vw_trazabilidad_buyer_orders`, `vw_trazabilidad_cancellation_items`, `vw_trazabilidad_cancellations`, `vw_trazabilidad_cart_items`, `vw_trazabilidad_carts`, `vw_trazabilidad_categorias_productos`, `vw_trazabilidad_categories`, `vw_trazabilidad_order_cancellations`, `vw_trazabilidad_order_items`, `vw_trazabilidad_orders`, `vw_trazabilidad_payment_method_types`, `vw_trazabilidad_payment_transaction`, `vw_trazabilidad_payments`, `vw_trazabilidad_people`, `vw_trazabilidad_productos`, `vw_trazabilidad_products_users_providers`, `vw_trazabilidad_refunds`, `vw_trazabilidad_return_items`, `vw_trazabilidad_returns`, `vw_trazabilidad_shipments`, `vw_trazabilidad_user_addresses`, `vw_trazabilidad_user_payment_methods`, `vw_trazabilidad_users_wishlist_products`, `vw_trazabilidad_usuarios`. Algunas definiciones consultan `mysql.role_edges`, esquema interno de MySQL que no existe en PostgreSQL. Estas vistas necesitan rediseño, no traducción mecánica.

## Procedimientos y funciones

No se encontraron definiciones de procedimientos ni funciones almacenadas (`CREATE PROCEDURE` / `CREATE FUNCTION`). Las secciones `DELIMITER` del dump pertenecen a triggers, no deben contarse como procedimientos.

## Triggers (72)

Hay 72 triggers: tres por cada una de 24 tablas (eventos AFTER INSERT, AFTER UPDATE y AFTER DELETE). Sus cuerpos insertan entradas en `tb_logs` y construyen descripciones con funciones MySQL. La tabla `tb_logs` no está cubierta por ese patrón de 24 tablas; no aparece un trigger para auditar sus propias modificaciones. Los definers incluyen cuentas MySQL y deben revisarse al migrar.

## Esquemas internos y dependencias

Las referencias a `mysql.role_edges` acoplan rutinas/vistas al catálogo de roles MySQL y a permisos del usuario que restaura. PostgreSQL necesita modelar usuarios/roles y permisos de forma propia. `AUTO_INCREMENT`, `ENUM`, `BIT`, `ON UPDATE`, funciones MySQL y comentarios condicionales del dump también son dependencias del motor.
