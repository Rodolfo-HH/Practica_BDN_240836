# Análisis de las 31 vistas

## Resumen

Hay 31 nombres `vw_*` distintos. El dump presenta definiciones/recreaciones en secciones propias de mysqldump. Se identifican cinco vistas de ejercicios, una agregación de categorías/productos y 25 de trazabilidad (incluida `vw_trazabilidad_order_cancellations`). Varias vistas de trazabilidad referencian `mysql.role_edges`, `GROUP_CONCAT`, `SUBSTRING_INDEX` y `CONCAT`; esos elementos no se trasladan literalmente a PostgreSQL. No se evaluó el plan de ejecución ni se ejecutó una vista.

## Inventario y evaluación por objeto

Para todos: origen MySQL 8.0.44; destino PostgreSQL; compatibilidad no certificada hasta reescribir/probar. Riesgo de medio a alto según expresión y dependencia de `mysql.role_edges`. Verificación: crear versión candidata en entorno aislado, comparar columnas/nombres, cardinalidad y resultados ante filas base conocidas, incluyendo datos sin logs/roles y múltiples roles.

| Vista original | Uso inferido del nombre / incompatibilidad que requiere revisión | Modificación y verificación |
|---|---|---|
| `vw_practica04_caso_1` | Vista de ejercicio; revisar joins, funciones y alias | Traducir expresión exacta y comparar salida |
| `vw_practica04_caso_2` | Vista de ejercicio | Igual; confirmar columnas y semántica con el ejercicio fuente |
| `vw_practica04_caso_3` | Vista de ejercicio | Igual |
| `vw_practica04_caso_4` | Vista de ejercicio | Igual |
| `vw_practica04_caso_5` | Vista de ejercicio | Igual |
| `vw_total_products_by_category` | Agregación; GROUP BY y posibles funciones agregadas | Comparar agrupaciones, categorías vacías y totales |
| `vw_trazabilidad_address_components` | Trazabilidad de componentes; probable consulta de logs/roles | Reemplazar función MySQL y catálogo de roles; comparar log asociado |
| `vw_trazabilidad_buyer_orders` | Trazabilidad de órdenes por vendedor | Revisar extracción de actor/roles y construcción de descripción |
| `vw_trazabilidad_cancellation_items` | Trazabilidad detalle de cancelación | Revisar joins por PK compuesta y multiplicación de filas |
| `vw_trazabilidad_cancellations` | Trazabilidad de cancelaciones | Revisar joins, actor/roles y cardinalidad |
| `vw_trazabilidad_cart_items` | Trazabilidad de detalle de carrito | Revisar claves de proveedor-producto y resultado por fila |
| `vw_trazabilidad_carts` | Trazabilidad de carritos | Revisar actor/roles y logs sin coincidencia |
| `vw_trazabilidad_categorias_productos` | Trazabilidad categorías-productos | Revisar nombres de campos y joins puente |
| `vw_trazabilidad_categories` | Trazabilidad de categorías | Revisar jerarquía/ciclo y agregaciones |
| `vw_trazabilidad_order_cancellations` | Trazabilidad de cancelaciones vinculadas a orden | Revisar joins y que no suponga FK ausente |
| `vw_trazabilidad_order_items` | Trazabilidad de ítems de orden | Revisar referencias compuestas proveedor-producto |
| `vw_trazabilidad_orders` | Trazabilidad de órdenes | Confirmar que no mezcle `tb_orders` y `tb_buyer_orders` por coincidencias textuales |
| `vw_trazabilidad_payment_method_types` | Trazabilidad de catálogos de pago | Revisar roles/funciones y aliases |
| `vw_trazabilidad_payment_transaction` | Trazabilidad de transacciones | Revisar estados, texto de gateway y multiplicidad |
| `vw_trazabilidad_payments` | Trazabilidad de pagos | Revisar relaciones de método, logs y actor |
| `vw_trazabilidad_people` | Trazabilidad de datos personales | Revisar protección y exposición de campos personales |
| `vw_trazabilidad_productos` | Trazabilidad de productos | La definición visible usa `GROUP_CONCAT`, `CONCAT`, `SUBSTRING_INDEX`, `mysql.role_edges`; reemplazar y comparar agrupación |
| `vw_trazabilidad_products_users_providers` | Trazabilidad de asociación proveedor-producto | Revisar PK compuesta, roles y agregación |
| `vw_trazabilidad_refunds` | Trazabilidad de reembolsos | Revisar referencias opcionales cancellation/return |
| `vw_trazabilidad_return_items` | Trazabilidad de detalle de devolución | Revisar joins por clave compuesta |
| `vw_trazabilidad_returns` | Trazabilidad de devoluciones | Revisar actor, roles y multiplicidad |
| `vw_trazabilidad_shipments` | Trazabilidad de envíos | Revisar fechas y tracking nullable |
| `vw_trazabilidad_user_addresses` | Trazabilidad de direcciones | Revisar privacidad de dirección y funciones de actor |
| `vw_trazabilidad_user_payment_methods` | Trazabilidad de medios de pago asociados | Revisar exposición de `last_four` y referencias sensibles |
| `vw_trazabilidad_users_wishlist_products` | Trazabilidad de wishlist | Revisar relación puente y multiplicidad |
| `vw_trazabilidad_usuarios` | Trazabilidad de usuarios | La definición visible busca usuario por fragmentos de nick/email; revisar falsos positivos, roles agregados y exposición de PII |

Los usos inferidos solo por nombre se señalan expresamente; se deben cotejar con el `SELECT` original antes de decidir el resultado destino. La búsqueda completa de funciones y tablas internas se prioriza como dependencia transversal; no se debe asumir que todas las vistas tienen la misma definición.

## Cambios MySQL → PostgreSQL a revisar

- `GROUP_CONCAT(expr ORDER BY ... SEPARATOR ...)` necesita `string_agg(expr, delimiter ORDER BY ...)`; fijar tratamiento de duplicados y NULL.
- `SUBSTRING_INDEX` no tiene equivalente con igual nombre; usar `split_part` o expresión de texto según delimitador/casos.
- `CONCAT`, `IFNULL`, `LIMIT`, comillas de identificadores y casts requieren revisión semántica, no reemplazo ciego.
- `mysql.role_edges` es catálogo interno MySQL y no existe en PostgreSQL. Definir modelo de roles/actor en origen funcional, posiblemente roles PostgreSQL o tabla propia controlada.
- Vistas que consultan `tb_logs` y emparejan por texto de `operation_description` pueden dar falsos positivos si IDs o nombres aparecen como subcadenas; mantener el comportamiento al inicio y proponer rediseño por identificador estructurado por separado.
- Revisar `SQL SECURITY`/definer MySQL y permisos: PostgreSQL tiene `security_invoker`/`security_definer` con semántica distinta.

## Pruebas de equivalencia requeridas

Capturar resultados de origen para datos de prueba congelados; comparar columnas, tipos, filas y orden solo si el `ORDER BY` forma parte del contrato. Probar vista vacía, sin rol, con varios roles, con duplicados y NULL, y con logs que contengan IDs similares. Comparar `GROUP_CONCAT`/`string_agg`, codificación, Unicode, fechas y permisos. No está hecha la ejecución en esta fase.
