# Estado de preparación técnica — Unidad 3

## Alcance y evidencia revisada

Continuación de la preparación en `Practica05`, rama solicitada `Practica05` (no se consultó ni modificó Git). Se revisaron los documentos de `Practica05/docs/unidad3/`, en particular inventarios, diagnóstico, auditoría de calidad, reglas de conversión, incidencias, ajustes previos, arquitecturas SQL/NoSQL, catálogos, análisis de vistas/triggers y requisitos. Se revisaron los nueve archivos existentes de `Practica05/migrations/postgresql/`. El respaldo `Practica05/backups/Respaldo_01.sql` se mantuvo intacto; los hallazgos citados proceden del análisis estático ya documentado, no de una ejecución.

La carpeta contiene evidencia de Fase 4.5 y borradores previos. No se encontró un registro que declare aprobadas las decisiones críticas. Por tanto, las propuestas existentes siguen siendo propuestas y no se han promovido a decisiones autorizadas.

## PostgreSQL

**Preparación documental y DDL preliminar disponibles; no listo para ejecutar una migración.** `02_tables.sql` define las 25 tablas originales, con 19 columnas de identidad que corresponden a `AUTO_INCREMENT`. `03_constraints.sql` conserva PK simples/compuestas, UNIQUE, CHECK y FKs; incluye las dos FKs compuestas propuestas para la pareja proveedor-producto en `tbd_carts_items` y `tbd_order_items`. Esta última tabla tiene cero filas fuente. `04_indexes.sql` contiene índices secundarios y `05_adjust_sequences.sql` propone reajuste posterior a carga de IDs explícitos. `01_migration_incidents.sql` añade una tabla técnica auxiliar, separada de las 25 tablas y de `tb_logs`.

El mapeo preliminar usa boolean para `BIT(1)`/`TINYINT(1)`, `text` más CHECK para ENUM, `numeric` para DECIMAL, `timestamp without time zone` para DATETIME, identidades para AUTO_INCREMENT y CHECK no negativos para UNSIGNED. No se infiere zona horaria. `tbd_order_items.subtotal` conserva expresión generada. Hay que revisar el SQL y confirmar tipos, collation e integridad antes de cualquier ejecución.

Las 31 vistas se inventariaron, pero `06_views_PENDING.sql` es comentario/inventario: faltan conversión individual y comparación de resultados. Los 72 triggers están listados en `07_trigger_functions_PENDING.sql` y `08_triggers_PENDING.sql`, ambos bloqueadores comment-only; faltan funciones PL/pgSQL, actor, roles/permisos y pruebas de equivalencia. No se declara que estén convertidos.

### Fechas cero de productos

La auditoría documenta 15,016 productos, con 4,992 `creation_date` cero y 4,858 `last_update` cero en el mismo subconjunto de 4,992 IDs: 9,850 campos afectados. La propuesta preserva IDs y timestamps válidos, convierte solo el literal cero exacto en SQL NULL y deja cada campo trazado en `migration_incidents`. No reemplaza por fecha actual. Requiere autorización de la regla de nulabilidad/NULL; hasta entonces es un bloqueo de carga.

## MongoDB

Se añadieron especificaciones declarativas de validadores BSON e índices para las cuatro colecciones solicitadas. No crean colecciones ni datos. Las referencias SQL son identificadores lógicos; PostgreSQL sigue siendo fuente canónica para usuarios/direcciones, productos y resumen de envíos.

- `col_users_adress`: proyección de las 4 direcciones y 23 componentes existentes es posible; las 4 parejas de coordenadas están vacías y no se fabricará ubicación.
- `col_products_reviews`: el respaldo no aporta reviews; se generan solo con operaciones futuras y datos reales.
- `col_shipment_tracking`: se pueden proyectar 4 estados resumidos; no hay eventos históricos de tracking.
- `col_logs`: no copiar por defecto los 53,413 registros de `tb_logs`; la colección se reserva para sucesos técnicos/NoSQL futuros, con retención por definir.

Las reglas de rating, estado editorial, reviews anónimas, límite de eventos, sincronización, privacidad y retención no aparecen como requisitos oficiales confirmados. Los índices que dependen de esas reglas están identificados como condicionales o pendientes.

## Herramientas disponibles (consulta local, 2026-12-06)

| Herramienta | Resultado |
|---|---|
| Node.js | Disponible, v24.13.0 |
| npm | Disponible, 11.6.2 |
| PostgreSQL `psql` / `postgres` | No encontrados en PATH |
| MongoDB `mongosh` / `mongo` | No encontrados en PATH |
| Docker | Disponible, v29.8.0 (la CLI mostró además una advertencia de acceso denegado a `C:\Users\rodit\.docker\config.json`) |

No se instaló software, no se conectó a un servidor ni se ejecutó SQL o migración.

## Qué falta para una migración de prueba

Obtener la lista oficial de tablas/campos y confirmar el respaldo de estructura de referencia; aprobar política de fechas cero, esquema/namespace, collation y FK compuestas; resolver roles/actor y el alcance de vistas/triggers; revisar la conversión SQL completa; y disponer de instancias PostgreSQL y MongoDB aisladas con versiones confirmadas. Después, pedir autorización explícita antes de ejecutar una prueba. El orden y condiciones están en [pendientes_criticos.md](pendientes_criticos.md) y [checklist_migracion.md](checklist_migracion.md).
