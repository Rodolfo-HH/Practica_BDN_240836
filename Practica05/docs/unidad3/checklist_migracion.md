# Checklist para futura migración de prueba

El checklist es de preparación. Ninguna casilla indica que se haya conectado o ejecutado una base de datos.

## Antes de autorizar

- [ ] Confirmar la lista oficial de las 25 tablas y el DDL de referencia.
- [ ] Aprobar el esquema destino `practica05_u3` o indicar el namespace correcto.
- [ ] Aprobar explícitamente la conversión de fechas cero a NULL con 9,850 incidencias, o definir cuarentena. No sustituir por fechas actuales.
- [ ] Confirmar FK compuestas de proveedor-producto y revisar restricciones completas.
- [ ] Elegir collation/equivalencia de texto y comprobar colisiones de índices UNIQUE.
- [ ] Confirmar conversión de `UNSIGNED`, `BIT(1)`, `TINYINT(1)`, ENUM, defaults y `ON UPDATE CURRENT_TIMESTAMP`.
- [ ] Definir actor, roles, permisos y sustitución de dependencias `mysql.role_edges`/DEFINER.
- [ ] Convertir las 31 vistas y comparar resultados acordados.
- [ ] Convertir los 72 triggers, preservar mensajes de auditoría y preparar carga que no duplique `tb_logs`.
- [ ] Confirmar MongoDB: origen de proyecciones, reglas de reviews/tracking, política de PII, retención y condiciones de índices.
- [ ] Confirmar versiones de PostgreSQL/MongoDB y disponer de destinos aislados, vacíos y respaldables.
- [ ] Revisar y aprobar archivos SQL/JSON antes de cualquier ejecución.
- [ ] Autorizar expresamente la migración de prueba.

## Criterios de reconciliación para la prueba (cuando sea autorizada)

- [ ] 25 tablas fuente, cantidades por tabla e IDs comparados; no inventar filas en tablas vacías.
- [ ] IDs preservados; 19 identidades ajustadas para que el siguiente valor sea correcto.
- [ ] PK, UNIQUE, CHECK y FK validadas, incluidas parejas proveedor-producto.
- [ ] Productos: 4,992 NULL de `creation_date`, 4,992 NULL de `last_update` tras conversión; 9,850 incidencias de campo y 4,992 IDs únicos; fechas válidas idénticas y cero literales fecha-cero en destino.
- [ ] `tb_logs`: conservar las 53,413 filas históricas, IDs, fechas y contenido sin logs duplicados de la carga.
- [ ] 31 vistas comparadas y 72 triggers ejercitados con resultados de auditoría esperados.
- [ ] Mongo: solo proyectar direcciones y resúmenes que tengan fuente; cero reviews/eventos inventados; validar índices y documentos contra reglas aprobadas.
- [ ] Guardar conteos, errores, incidencias, versiones y resultados de comparación del lote para repetibilidad.

## Estado actual

Preparación estática solamente. No se ejecutó SQL, no se crearon bases/colecciones, no hubo conexiones y no se corrieron migraciones. La siguiente acción con bases de datos queda pendiente de aprobación del usuario tras revisar los bloqueos críticos.
