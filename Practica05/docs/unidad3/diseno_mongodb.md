# Propuesta documental MongoDB

Diseño conceptual únicamente. No se creó base, colección, índice ni documento. El respaldo no demuestra si estas colecciones existen ya. Se conserva literalmente el nombre requerido `col_users_adress`.

## Límites de responsabilidad y referencias

PostgreSQL debe seguir siendo fuente de verdad para usuarios/autenticación, catálogo y stock de productos, categorías, órdenes, pagos, cancelaciones, devoluciones, reembolsos, direcciones relacionales/componentes si las requiere el negocio, y auditoría transaccional `tb_logs`. MongoDB almacenaría documentos de lectura/consulta con estructura flexible para direcciones normalizadas y su geodato, reseñas, eventos de seguimiento y auditoría operacional NoSQL. Cada documento guarda el ID de PostgreSQL como referencia, no copia contraseñas, datos de pago ni el catálogo completo.

Referencias sugeridas: `user_id`, `product_id`, `shipment_id` como enteros BSON `long`/`int` alineados con el rango real del SQL; `sql_source: "postgresql"`; `created_at` BSON Date UTC para eventos nuevos. En SQL `DATETIME` no contiene zona: para carga histórica asignar una zona solo cuando la fuente funcional pueda justificarla, o conservar también el valor original normalizado como texto/fecha local. Un ID referencial no crea FK distribuida; la aplicación valida existencia y define comportamiento ante borrado.

## `col_users_adress`

Propósito: dirección postal lista para uso de envío y búsqueda, asociada a la identidad de usuario SQL. PostgreSQL conserva `tb_user_addresses` y `tbd_address_components` como datos canónicos para evitar doble autoridad; el documento es proyección/materialización para lecturas de domicilio. Puede omitirse si la aplicación puede consultar SQL sin perjuicio.

```json
{
  "_id": "uuid estable del documento",
  "user_id": 20014,
  "sql_address_id": 123,
  "label": "Casa",
  "recipient": { "name": "…", "phone": "…" },
  "address": {
    "formatted": "…",
    "components": [
      { "type": "street", "value": "…", "parent_type": null },
      { "type": "city", "value": "…", "parent_type": "state" }
    ]
  },
  "location": { "type": "Point", "coordinates": [-97.0, 20.0] },
  "is_default": false,
  "source_updated_at": "BSON Date",
  "schema_version": 1
}
```

Solo materializar los componentes `value/component_type/address_sup_ID` desde SQL. Coordenadas siguen regla GeoJSON longitud-latitud, distinta del orden SQL `latitude`, `longitude`; convertir y validar rango. No duplicar ni sincronizar credenciales de usuario. Propuesta de índice: `{user_id: 1, sql_address_id: 1}` único; índice 2dsphere sobre `location` únicamente si hay consultas geoespaciales. Aplicar acceso restringido y política de minimización de PII.

## `col_products_reviews`

El respaldo no contiene tabla de reseñas ni campos de calificación/comentario. No se debe inventar una reseña ni declararla migrable desde SQL. MongoDB puede almacenar reseñas nuevas si Unidad 3 lo pide; el vínculo canónico de producto permanece como `product_id` hacia `tb_products`, y usuario solo si el requisito exige autor identificado. Evitar duplicar nombre/precio de producto en cada reseña; si se necesita una instantánea editorial, definirla explícitamente.

```json
{
  "_id": "ObjectId",
  "product_id": 32,
  "reviewer": { "user_id": 1001, "display_name": "…" },
  "rating": 5,
  "title": "…",
  "body": "…",
  "status": "published",
  "created_at": "BSON Date UTC",
  "updated_at": "BSON Date UTC",
  "schema_version": 1
}
```

Índices propuestos: `{product_id: 1, status: 1, created_at: -1}`; unique `{product_id: 1, "reviewer.user_id": 1}` solo si negocio limita a una reseña por usuario/producto. Validador futuro: rating entero en rango acordado, estados permitidos, IDs positivos y límites de longitud; requieren confirmación de reglas oficiales antes de implementarse.

## `col_shipment_tracking`

PostgreSQL conserva el estado resumido `tb_shipments` (compañía, número, estado y fechas). MongoDB es candidato para eventos append-only del transportista, uno por evento, con payload flexible. No duplicar un segundo estado autoritativo: una proyección `current_status` en documento solo se mantiene si se declara derivada y se puede reconstruir.

```json
{
  "_id": "ObjectId",
  "shipment_id": 501,
  "sql_payment_id": 88,
  "carrier": "…",
  "tracking_number": "…",
  "events": [
    { "event_id": "…", "status": "in_transit", "occurred_at": "BSON Date UTC", "location": { "city": "…", "country": "…" }, "description": "…", "source": "carrier" }
  ],
  "last_synced_at": "BSON Date UTC",
  "schema_version": 1
}
```

Un documento por envío con arreglo de eventos es adecuado si el tamaño y tasa de actualizaciones son acotados; si el transportista produce historial sin límite, usar un documento por evento y limitar el arreglo a resumen reciente. Índice candidato: `{shipment_id: 1}` único para documento cabecera, y `{tracking_number: 1, "events.occurred_at": -1}` según consultas. La referencia a `payment_id` es opcional y debe evitar exposición innecesaria.

## `col_logs`

Propósito: eventos técnicos/operacionales de MongoDB y sincronización que no sean el registro transaccional canónico de negocio. SQL `tb_logs` conserva auditoría de cambios en las 24 tablas con triggers. Evitar escribir el mismo evento en ambos almacenes sin motivo: cuando un cambio SQL requiere correlación NoSQL, usar `correlation_id` común; establecer cuál almacén es dueño del evento.

```json
{
  "_id": "ObjectId",
  "occurred_at": "BSON Date UTC",
  "source": "mongodb|sync_worker|application",
  "event_type": "sync_failed",
  "actor": { "type": "service", "id": "…" },
  "entity": { "type": "shipment", "id": "501" },
  "correlation_id": "uuid",
  "outcome": "error",
  "details": { "code": "…", "message": "…" },
  "schema_version": 1
}
```

No incluir passwords, tokens, datos completos de pago/dirección ni payload sensible. Índices propuestos: `{occurred_at: -1}`, `{correlation_id: 1}`, `{source: 1, event_type: 1, occurred_at: -1}`. TTL solo después de acordar retención legal/académica; logs de auditoría no se deben borrar por TTL sin política aprobada.

## Consistencia entre motores

No asumir transacción distribuida. Para proyecciones/trackings usar outbox transaccional PostgreSQL o reintento idempotente con `event_id` único, checkpoint y cola de errores. La propuesta de outbox es futura y no se añade al esquema actual. Documentar política de actualización/borrado, retención y reconstrucción antes de crear colecciones.
