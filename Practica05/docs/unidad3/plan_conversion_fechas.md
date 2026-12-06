# Plan de conversión de fechas cero

## Estado del origen

En `tb_products` se contaron 15,016 filas. `creation_date` es `DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP`; `last_update` es `DATETIME NOT NULL ON UPDATE CURRENT_TIMESTAMP`. En los datos INSERT hay:

- 4,992 valores `0000-00-00 00:00:00` en `creation_date`.
- 4,858 valores `0000-00-00 00:00:00` en `last_update`.
- Los 4,858 casos de `last_update` corresponden a productos que también tienen cero en `creation_date`; son **4,992 IDs de producto distintos** y 9,850 campos afectados.
- Ejemplos de ID: `creation_date`: 9, 10, 11; `last_update`: 63, 66, 70.
- No se observaron NULL en esos dos campos del dump. En el DDL original ambos son NOT NULL.

## Regla propuesta

1. Preservar en la copia/registro de conversión el `ID` y el literal fuente exacto antes de interpretar la fecha.
2. Para la fila objetivo en PostgreSQL, convertir únicamente el literal exacto `0000-00-00 00:00:00` a SQL `NULL`. Los timestamps válidos se convierten a `timestamp without time zone` sin mover zona ni precisión. No sustituir por hora actual ni por una fecha estimada.
3. Por cada campo cero, insertar una fila en `practica05_u3.migration_incidents`, vinculando `source_table='tb_products'`, `source_record_id={"ID": <ID>}`, `source_column`, `original_value='0000-00-00 00:00:00'`, `converted_value=null` JSON, motivo y `migration_run_id` compartido. `migrated_at` registra cuándo se hizo la migración; no reemplaza el timestamp de negocio.
4. En el destino permitir NULL en las dos columnas, retirando NOT NULL de esas columnas únicamente. Esa diferencia respecto al DDL fuente es intencional y necesaria para preservar “fecha no disponible” como NULL. No modificar la restricción original en el respaldo.
5. Cargar todos los IDs de producto sin cambiarlos. Los productos afectados siguen identificándose por el mismo ID. Tras carga, reconciliar 4,992 incidencias de creation y 4,858 de last_update, 9,850 incidencias de campo y 4,992 IDs únicos.

## Tabla auxiliar vs. auditoría de negocio

`migration_incidents` es una tabla técnica separada de `tb_logs`. No registra operaciones Create/Update/Delete de la aplicación. El borrador `migrations/postgresql/01_migration_incidents.sql` define:

| Campo | Uso |
|---|---|
| `incident_id` | Identidad interna de la incidencia |
| `migration_run_id` | UUID del lote reproducible |
| `source_table` | Tabla MySQL de origen |
| `source_record_id` | Clave original en JSONB, aquí `{"ID": n}` |
| `source_column` | Nombre de columna afectada |
| `original_value` | Literal de origen exacto como texto |
| `converted_value` | JSONB `null` para representar el NULL SQL aplicado |
| `reason` | Regla/causa explícita de la transformación |
| `migrated_at` | Momento de registro, con zona del proceso de migración |

La representación JSON `null` de `converted_value` evita que el campo de registro sea SQL NULL ambiguo: significa “se convirtió intencionalmente a NULL”. El literal original sigue en `original_value`.

## Reconciliación obligatoria

- Antes: seleccionar y exportar ID + ambos literales originales para los 4,992 productos.
- Transformación: guardar incidentes en la misma transacción/lote lógico que inserta el producto; impedir que producto quede migrado sin su registro de incidencia, y que haya incidente sin producto cargado.
- Después: contar IDs sin duplicado, confirmar todos los IDs fuente conservados, 4,992 NULL de creación y 4,992 NULL de actualización (los demás timestamps válidos deben preservarse), 9,850 incidencias de campo y cero timestamps cero en el destino.
- Verificar uniones por `source_record_id` e igualdad exacta de `original_value`; comprobar que no se haya alterado ninguna fecha fuera de estos casos.
- La decisión es bloqueante hasta que sea aprobada. Si el dueño de datos no acepta NULL, la alternativa es detener/cuarentenar los registros afectados; nunca inventar fechas.

No se ejecutó transformación o carga. La columna `last_update` también pierde automáticamente el comportamiento MySQL `ON UPDATE`; su comportamiento para futuras escrituras se debe implementar aparte en la etapa de triggers, sin alterar fechas históricas durante migración.
