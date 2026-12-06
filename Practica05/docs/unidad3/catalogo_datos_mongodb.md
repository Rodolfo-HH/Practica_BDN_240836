# Catálogo de datos de origen aprovechables para MongoDB

El archivo SQL no permite comprobar si las colecciones existen en un servidor. Esta tabla separa datos realmente presentes de datos no incluidos en el origen. No se deben crear documentos ficticios para completar colecciones.

| Colección solicitada | Datos que sí existen en SQL | Datos faltantes / no demostrados | Uso posible y límite |
|---|---|---|---|
| `col_users_adress` | 4 filas en `tb_user_addresses`; 23 filas en `tbd_address_components`; IDs de usuario/address, etiqueta, destinatario, teléfono/instrucciones y jerarquía de componentes | `latitude` y `longitude` son NULL en las 4 direcciones; no hay ubicación geográfica. No confirmar existencia de colección | Puede proyectar dirección/componentes SQL a documento de lectura, con referencia `user_ID`/`address_ID`; PostgreSQL sigue siendo fuente canónica. No fabricar coordenadas ni guardar password/user completo |
| `col_products_reviews` | `tb_products` tiene 15,016 productos con `ID`, SKU, nombre y descripción; catálogo identificable para futura referencia | No hay tabla de reseñas, rating, texto de review, fecha de reseña o autor/revisor en el esquema revisado | No hay reseñas migrables. Solo crear documento tras nueva operación autorizada y capturar review real; referenciar `product_ID`, no replicar catálogo completo |
| `col_shipment_tracking` | `tb_shipments` tiene 4 filas con `payment_ID`, empresa, tracking number nullable, estado y fechas de envío/entrega | No hay tabla de eventos de tracking/escaneos ni ubicación por evento. Las fechas de estado son resumen, no historial del transportista | Puede inicializar cabecera/proyección de envío desde SQL si se decide, evitando dos fuentes de estado. Historial de eventos requiere captura futura desde transportista/integración; no sintetizarlo desde un estado final |
| `col_logs` | `tb_logs` contiene 53,413 entradas de auditoría SQL; operaciones observadas: 50,283 Create, 2,028 Update y 1,102 Delete | El dump no contiene logs operacionales MongoDB ni identifica colección NoSQL existente | Mantener `tb_logs` como auditoría canónica de operaciones SQL; MongoDB `col_logs` debe limitarse a eventos técnicos/sincronización NoSQL nuevos o a una copia de lectura expresamente justificada. No duplicar cada log SQL por defecto |

## Campos que no conviene duplicar

- Credenciales, contraseña/hash y estado de usuario: exclusivamente SQL; no son necesarios en documento de dirección.
- Precio/stock/nombre del producto: fuente SQL; una reseña debería conservar `product_id`. Si se necesita snapshot de display, versionarlo y justificarlo como instantánea histórica.
- Importe, método de pago, gateway y datos personales no necesarios para tracking: no llevarlos a MongoDB.
- Auditoría SQL: conservar los 53,413 registros originales una sola vez en PostgreSQL `tb_logs`. Una copia a Mongo requeriría alcance, correlación y política de reconciliación aprobados.

## Captura futura

`col_products_reviews` requiere una operación real de reseña (autor permitido, rating, cuerpo, timestamps, moderación) y reglas de unicidad/validación aún no presentes en el modelo. `col_shipment_tracking` requiere eventos recibidos de una fuente de carrier, con timestamp y deduplicación/idempotencia. `col_logs` requiere eventos técnicos NoSQL/sync, `correlation_id`, retención y filtrado de secretos. Los datos de dirección pueden proyectarse desde SQL, pero deben sincronizarse idempotentemente y respetar privacidad. Nada de esto se creó o capturó en esta fase.
