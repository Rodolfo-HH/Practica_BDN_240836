# Comparación de modelos SQL

## Archivos comparados y límite de referencia

El proyecto Practica05 no contiene un archivo separado llamado “SQL de estructura”. La única referencia local distinta identificada con el mismo nombre de base y motor es `../Practica04/backups/Respaldo-05.sql`. Es un dump completo (`db_test_7b`, MySQL 8.0.44, 25 `CREATE TABLE`), no un archivo DDL-only. Se usó como **referencia candidata**, no se presume que sea el archivo concreto mencionado por el usuario. Si la estructura suministrada es otra, la comparación debe repetirse con ese path.

Comparación estática entre:

- `backups/Respaldo_01.sql` (Practica05, respaldo integral actual).
- `../Practica04/backups/Respaldo-05.sql` (respaldo completo candidato).

Los SHA-256 de ambos archivos son distintos, por lo que no son copias byte a byte. Se compararon las definiciones de tablas (columnas/tipos/atributos/defaults/identidad, PK, UNIQUE, índices, FK, CHECK y opciones de tabla), y las definiciones con nombre de vistas y triggers. Esta comparación no afirma igualdad de datos INSERT.

## Resultado comparativo

| Categoría | Resultado en el candidato Practica04 |
|---|---|
| Tablas coincidentes | 25 |
| Solo en Practica05 | Ninguna |
| Solo en el candidato | Ninguna |
| Columnas ausentes/adicionales | Ninguna diferencia detectada |
| Tipos, nulabilidad y defaults | Ninguna diferencia detectada en DDL de columnas |
| PK | Iguales para las 25 tablas |
| UNIQUE e índices declarados | Iguales |
| FK y acciones `ON DELETE` | Iguales |
| CHECK y columna generada | Iguales |
| Opciones de motor/collation/AUTO_INCREMENT declaradas por tabla | Iguales |
| Vistas | Los 31 nombres y sus definiciones son iguales |
| Triggers | Los 72 nombres y sus cuerpos son iguales |

La igualdad estructural frente a este candidato no valida que corresponda a la especificación oficial de Unidad 3 ni que sea la estructura externa a la que se refiere el encargo. La lista oficial de nombres/columnas no aparece en los archivos del proyecto.

## Tablas comparadas

Todas las siguientes coinciden en ambos DDL candidatos: `tb_buyer_orders`, `tb_carts`, `tb_logs`, `tb_order_cancellations`, `tb_orders`, `tb_payment_transaction`, `tb_payments`, `tb_people`, `tb_products`, `tb_products_users_providers`, `tb_refunds`, `tb_returns`, `tb_shipments`, `tb_user_addresses`, `tb_users`, `tbc_categories`, `tbc_payment_methods_types`, `tbd_address_components`, `tbd_cancellation_items`, `tbd_carts_items`, `tbd_order_items`, `tbd_product_categories`, `tbd_return_items`, `tbd_user_payment_methods`, `tbd_users_wishlist_products`.

No se observó ninguna tabla adicional o faltante entre esos dos dumps.

## Relaciones críticas comparadas

Las definiciones candidatas son iguales en ambos archivos. `tb_products_users_providers` tiene PK `(user_ID, product_ID)`. `tbd_carts_items` tiene FK a `tb_carts.ID`, y dos FK MySQL separadas que apuntan a `tb_products_users_providers.user_ID` y `.product_ID`; **no contiene una FK compuesta** a la pareja proveedor-producto. `tbd_order_items` repite el patrón en dos FK separadas y referencia la orden de vendedor. `tb_carts.user_ID` es UNIQUE; `tb_buyer_orders.seller_ID` referencia `tb_users`; `tb_payments` referencia usuario, tipo y método de pago de usuario; `tb_shipments.payment_ID` referencia pago; `tb_refunds` referencia pago y opcionalmente cancelación/devolución.

La FK compuesta propuesta en borradores PostgreSQL es un ajuste documentado motivado por la clave real del proveedor-producto y por el requisito de unicidad de la clave referenciada en PostgreSQL. No aparece en ninguno de los dos DDL MySQL originales. Los 22 pares de `tbd_carts_items` del dump actual existen como pareja en `tb_products_users_providers`; `tbd_order_items` no contiene filas INSERT. La propuesta debe aprobarse como cambio de integridad antes de crearla.

## Vistas, triggers y conversiones

El hecho de que los dos dumps MySQL contengan las mismas 31 vistas y 72 triggers no significa que haya conversión PostgreSQL preparada. Sus definiciones MySQL dependen de funciones y contexto del motor (incluyendo `mysql.role_edges`, `USER()`, `GROUP_CONCAT`, `SUBSTRING_INDEX`, `CONCAT`, `DEFINER`, `ON UPDATE CURRENT_TIMESTAMP`). En `migrations/postgresql/`, las vistas y funciones/triggers siguen marcadas PENDING y comment-only.

Los borradores PostgreSQL existentes son una propuesta propia, no el SQL de estructura externo comparado. Deben cotejarse con cualquier especificación oficial antes de ejecutar.
