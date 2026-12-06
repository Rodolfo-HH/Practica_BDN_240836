# Arquitectura MongoDB propuesta

No se ha creado ni consultado MongoDB. El diseño de las cuatro colecciones sigue [diseno_mongodb.md](diseno_mongodb.md) y el perfilado real en [catalogo_datos_mongodb.md](catalogo_datos_mongodb.md). PostgreSQL es fuente canónica para entidades relacionales/financieras; MongoDB contiene documentos flexibles o eventos que no duplican innecesariamente el negocio SQL.

| Colección | Se puede poblar con datos del dump | Debe capturarse/generarse después | Referencia y autoridad |
|---|---|---|---|
| `col_users_adress` | Proyección de 4 filas `tb_user_addresses` y 23 componentes `tbd_address_components` | Coordenadas (todas las 4 filas tienen lat/long NULL) no se inventan; documentos requieren sincronización aprobada | `user_ID`/`address_ID`; PostgreSQL mantiene canonical address |
| `col_products_reviews` | No hay reviews ni rating/comentario/reviewer/fecha en SQL; no hay filas migrables | Reseña real al crear operación de aplicación, con validación y moderación futuras | `product_id` a `tb_products`; no copiar todo producto ni crear review ficticia |
| `col_shipment_tracking` | 4 filas `tb_shipments` permiten opcionalmente proyectar cabecera/estado resumen | Historial de eventos y ubicaciones no existe; capturarlo desde carrier en futuras operaciones | `shipment_id` a `tb_shipments`; SQL conserva estado/fechas resumidos |
| `col_logs` | `tb_logs` tiene 53,413 eventos SQL históricos; conservarlos allí | Eventos técnicos Mongo/sync futuros; no duplicar todos los logs SQL automáticamente | `correlation_id` para eventos que cruzan motores; `tb_logs` es auditoría canónica SQL |

## Evitar doble autoridad

- `col_users_adress` puede ser una proyección de lectura sincronizada desde SQL, no una segunda fuente editable. No copiar contraseña/hash de `tb_users`.
- Reviews requieren nuevos datos y reglas; SQL sigue siendo fuente del catálogo y Mongo del documento de reseña si así se aprueba.
- Tracking puede guardar eventos append-only. El estado resumido de `tb_shipments` permanece en PostgreSQL; si se materializa `current_status` en Mongo, debe declararse derivado y reconstruible.
- Mongo `col_logs` registra fallos técnicos, sincronización y eventos propios del motor. No replicar `tb_logs` en ambos lados sin objetivo de consulta, retención y reconciliación aprobados.

La propuesta de campos, índices candidatos, privacidad, versionado de documento y estrategia idempotente/outbox está en `diseno_mongodb.md`. Las colecciones solo se crean después de definir reglas de dato, seguridad y consistencia; no se genera historial ni dato sintético.
