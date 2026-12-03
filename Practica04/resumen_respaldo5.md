# Resumen del respaldo 5

Base `db_test_7b` en MySQL 8.0.44. El esquema contiene 25 tablas y 207 columnas, 39 llaves for?neas, 31 vistas ?nicas y 72 triggers. No hay procedimientos ni funciones almacenados.

Las vistas incluyen `vw_total_products_by_category`, las vistas `vw_trazabilidad_*` y los cinco casos `vw_practica04_caso_1` a `vw_practica04_caso_5`. Los dos documentos HTML incluyen un visor local de esos casos con las definiciones SQL y las filas reconstruidas con exactitud desde `tb_logs` y los filtros de las vistas.

Consulta [Readme.md](Readme.md) para abrir el visor, [diccionario_datos_respaldo6.md](diccionario_datos_respaldo6.md) para revisar columnas y restricciones, y [relaciones_respaldo6.mmd](relaciones_respaldo6.mmd) para la fuente Mermaid.

## Registros nuevos documentados

| Tabla | Total de registros |
|---|---:|
| `tb_orders` | 5 |
| `tb_payment_transaction` | 18 |
| `tb_products` | 7,000 |
| `tb_user_addresses` | 7 |
| `tbd_users_wishlist_products` | 5 |
| `tbd_user_payment_methods` | 5 |
| `tbd_order_items` | 21 |
| `tbd_address_components` | 35 |
| `tb_products_users_providers` | 7,000 |