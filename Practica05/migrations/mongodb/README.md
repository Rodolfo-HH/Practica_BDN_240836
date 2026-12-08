# Preparación MongoDB (declarativa)

Estos archivos describen validadores e índices propuestos; no son comandos de creación y no se han aplicado a servidor alguno. Los requisitos de retención, privacidad, reglas de reseñas, sincronización y versiones de MongoDB deben confirmarse antes de materializar colecciones.

## Contenido

- `validators.json`: esquemas BSON para `col_users_adress`, `col_products_reviews`, `col_shipment_tracking` y `col_logs`.
- `indexes.json`: índices propuestos. La unicidad se limita a las claves de documento que identifican proyecciones/eventos; la unicidad de reseña por producto/autor está expresamente pendiente.

## Identificadores y origen de datos

Los `_id` de documentos operacionales son ObjectId. Las proyecciones enlazadas a PostgreSQL conservan IDs como `long` (BSON int64) para alinear con las identidades SQL; validar conversión/rango real al transformar. `sql_address_id`, `user_id`, `product_id` y `shipment_id` son referencias lógicas, no claves foráneas distribuidas. PostgreSQL sigue como fuente canónica de usuarios, direcciones relacionales, productos y estado resumido de envíos.

## Migrable frente a captura futura

- `col_users_adress`: pueden proyectarse 4 filas de `tb_user_addresses` y 23 de `tbd_address_components`. Las cuatro parejas de coordenadas son NULL; no inventar `location` GeoJSON. Conservar la forma literal del nombre requerido `adress`.
- `col_products_reviews`: no existen reseñas en el respaldo. Solo se poblará mediante una operación futura con contenido real y reglas de negocio aprobadas.
- `col_shipment_tracking`: pueden proyectarse los 4 estados resumidos de `tb_shipments`; no existen eventos/escaneos históricos. Los eventos deberán recibirse de una fuente futura y no sintetizarse.
- `col_logs`: no copiar automáticamente las 53,413 filas de `tb_logs`. Esta colección queda para eventos técnicos/sincronización NoSQL futuros, con secretos excluidos y política de retención aún por definir.

Las plantillas omiten campos opcionales ausentes; no rellenar datos desconocidos con valores ficticios. `created_at` y demás fechas BSON son UTC para eventos nuevos, pero no se debe asignar UTC a un DATETIME histórico sin una regla aprobada.
