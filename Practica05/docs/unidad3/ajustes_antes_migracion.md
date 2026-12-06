# Ajustes y decisiones requeridos antes de migrar

No se modificó el esquema MySQL ni se ejecutó SQL. Esta lista separa cambios de destino propuestos de reglas que requieren aprobación.

## Requeridos para compatibilidad PostgreSQL

1. **Fechas de productos:** `tb_products.creation_date` y `last_update` son `NOT NULL` en los dos DDL MySQL comparados. Para convertir los 4,992 productos con `creation_date=0000-00-00 00:00:00` a NULL, las dos columnas deben ser nullable en PostgreSQL. `last_update` tiene 4,858 de esos casos, todos dentro de las mismas 4,992 filas. Guardar 9,850 incidencias de campo en `migration_incidents`, identificando el ID de producto y el literal original. No reemplazar por fecha actual.
2. **FK de proveedor-producto:** en PostgreSQL sustituir las dos referencias escalares de `tbd_carts_items` por una FK compuesta a `(user_ID, product_ID)` de `tb_products_users_providers`. Aplicar ajuste análogo a `tbd_order_items` después de confirmar la regla; esa tabla no tiene filas insertadas. Es una mejora de integridad respecto a la representación MySQL, no una FK ya presente en el origen.
3. **Tipos MySQL:** revisar `UNSIGNED`, `BIT(1)`, `TINYINT(1)`, `ENUM`, `DATETIME`, `AUTO_INCREMENT` y defaults. Conservar dominios ENUM completos, decimales exactos, NULL y datos Unicode.
4. **`ON UPDATE CURRENT_TIMESTAMP`:** crear comportamiento PostgreSQL explícito para las columnas que lo usan. No cambiar timestamps históricos durante carga. `tb_users.last_update` es nullable/default NULL y no tiene la misma cláusula de actualización automática; no aplicarle una regla general sin cotejo.
5. **Collation/UNIQUE:** acordar reglas de acentos y mayúsculas que sustituyan `utf8mb4_0900_ai_ci`; verificar posibles colisiones antes de crear índices únicos.
6. **Secuencias:** conservar IDs en las 19 columnas MySQL `AUTO_INCREMENT` y ajustar identidad después de la carga. En `tbd_order_items` no hay filas, pero el dump declara siguiente `AUTO_INCREMENT=28`; no resetearlo inadvertidamente.

## Objetos que deben conservarse

- Mantener las 25 tablas y sus columnas, PK, UNIQUE, FK, CHECK, índices y `tbd_order_items.subtotal` generado.
- Mantener las 31 vistas; revisar cada SELECT y reemplazar dependencias MySQL, sin quitar objetos por falta de portación.
- Mantener los 72 triggers AFTER INSERT/UPDATE/DELETE que escriben en `tb_logs`; convertir a funciones PL/pgSQL sin duplicar historial al cargar.
- Conservar las 53,413 filas de `tb_logs` con IDs, fechas y contenido. `migration_incidents` es auxiliar y no reemplaza a `tb_logs`.

Las vistas y triggers en borradores SQL están comment-only/PENDING; no existe conversión ejecutable preparada. Dependencias como `mysql.role_edges`, actor `USER()`/`DEFINER`, funciones de texto y logs requieren decisión de roles y comparación de comportamiento antes de finalizar sus scripts.

## Orden previo a una prueba

Confirmar el archivo oficial de estructura (el candidato local Practica04 aún no está identificado como tal), obtener lista oficial de las 25 tablas, aprobar namespace/colaciones/reglas de fecha y actor, revisar DDL propuesto con FK compuestas, preparar copia PostgreSQL vacía aislada, y solo después autorizar ejecución. Ver [estrategia_migracion.md](estrategia_migracion.md) y [orden_carga_tablas.md](orden_carga_tablas.md).
