# Plan de migración y preparación

Este plan es preparatorio: no crea objetos, no modifica el respaldo y no ejecuta migraciones.

## Fase 1: cerrar el inventario

1. Obtener el listado oficial de las 25 tablas y contrastar nombre, columnas, tipos, nulabilidad, defaults y restricciones. La coincidencia de conteo por sí sola no es validación.
2. Confirmar en PostgreSQL objetivo si existe ya un esquema destino; mantener el origen intacto.
3. Confirmar por vía independiente la instancia MongoDB y el estado de `col_users_adress`, `col_products_reviews`, `col_shipment_tracking` y `col_logs`.
4. Elaborar métricas de filas, nulos, duplicados, huérfanos, rangos e importes en copias aisladas del origen. Proteger los datos de credenciales y pago.

## Fase 2: definir conversiones

- `AUTO_INCREMENT` → identidad/sequence PostgreSQL; preservar valores existentes y ajustar secuencias al final.
- `UNSIGNED` → tipo con rango validado mediante `CHECK` si el dominio requiere no negativos.
- `ENUM` → `CHECK`, tipo enum PostgreSQL o tabla catálogo según frecuencia de cambio y requisitos.
- `BIT(1)`/`TINYINT(1)` → `BOOLEAN` cuando representen exclusivamente verdadero/falso; mapear valores y defaults explícitamente.
- `DATETIME` → `timestamp without time zone` salvo que el contrato establezca zona horaria; verificar semántica de timestamps.
- `ON UPDATE CURRENT_TIMESTAMP` → mecanismo PostgreSQL explícito si se requiere actualizar automáticamente.
- `DECIMAL` → `numeric` con precisión/escala conservadas. Revisar cálculos y columnas generadas.
- Collation `utf8mb4_0900_ai_ci` → acordar reglas de acentos, mayúsculas y unicidad antes de recrear índices únicos.
- Reescribir vistas/rutinas que consultan `mysql.role_edges`; definir primero el modelo de roles auditable en el destino.

## Fase 3: corregir integridad antes de carga

Revisar las relaciones de `tbd_carts_items` y `tbd_order_items`: definir FK compuesta a `(user_ID, product_ID)` en `tb_products_users_providers` para asegurar que proveedor y producto formen una asociación real. Confirmar reglas del negocio para vincular órdenes, buyer orders, pagos, devoluciones y envíos. Evaluar restricciones de `is_default` para asegurar como máximo una dirección/método predeterminado por usuario si así lo exige el negocio.

## Fase 4: auditoría y NoSQL

Definir eventos, actor, origen, fecha, entidad, identificador y resultado de auditoría SQL en `tb_logs`, además de la política de retención y protección frente a modificación. Diseñar los documentos e índices de las cuatro colecciones requeridas. Decidir qué datos se duplican en documentos, claves de referencia entre motores, consistencia, orden de escritura, reintentos y tratamiento de fallos parciales. No asumir transacciones distribuidas entre PostgreSQL y MongoDB.

## Fase 5: ejecución futura controlada

Solo después de aprobar el mapeo: preparar DDL versionado, migración reproducible en entorno de prueba, carga por dependencias, reconciliación de conteos y sumas de control, validación de constraints/consultas, prueba de auditoría, y plan de corte/rollback. Mantener respaldo original inmutable. La ejecución queda fuera del alcance actual.
