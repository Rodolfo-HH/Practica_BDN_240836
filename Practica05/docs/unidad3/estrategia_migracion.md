# Estrategia técnica para migración MySQL → PostgreSQL

## Estado y alcance

Preparación documental y borradores SQL solamente. No se abrió conexión, no se creó base, no se ejecutó SQL y `backups/Respaldo_01.sql` permanece como fuente inmutable. El perfilado estático identifica 25 tablas y 122,571 tuplas INSERT. El esquema PostgreSQL propuesto incluye las 25 tablas originales más una tabla auxiliar de incidencias (`migration_incidents`), que no sustituye ni se cuenta como `tb_logs`.

El espacio de nombres `practica05_u3` usado en los borradores es una propuesta revisable, no una configuración desplegada. Los archivos de `migrations/postgresql/` no son todavía una migración completa: vistas y funciones/triggers están explícitamente marcados PENDING porque faltan decisiones de roles, actor y equivalencia semántica. No ejecutar hasta cerrar estos bloqueos.

## Principios de conservación

1. No cambiar ni sobrescribir el respaldo de origen.
2. Conservar los IDs de las 122,571 filas y todas las filas históricas de `tb_logs`.
3. Mantener distinción entre NULL original, cero numérico, cadena vacía y fecha cero.
4. Para cada fecha cero transformada, conservar el literal fuente, clave del registro, columna, decisión, NULL resultante y motivo en `migration_incidents`.
5. No crear reseñas ni eventos de tracking que no existen en SQL.
6. No activar triggers de auditoría durante la carga histórica; activarlos solo después de cargar y verificar `tb_logs`.
7. No eliminar ni omitir objetos: vistas y triggers deben quedar convertidos y comparados antes de declararse completada la migración.

## Fases reproducibles

| Fase | Acción | Control de salida |
|---|---|---|
| 0. Aprobaciones | Confirmar especificación oficial, versión PostgreSQL, schema destino, reglas de collation, actor de auditoría y fechas cero | Decisiones versionadas, responsables y lote identificados |
| 1. Ensayo de origen | Mantener archivo original; obtener checksums y usar copia de análisis; perfilado ya documentado en `auditoria_calidad_datos.md` | SHA-256 del respaldo y reporte de conteos con 25 tablas/122,571 filas |
| 2. Esquema vacío | Revisar 00–04 SQL; ejecutar únicamente en PostgreSQL temporal aprobado y vacío | Catálogo muestra 25 tablas, PK/UNIQUE/CHECK/FK e índices previstos |
| 3. Transformación y carga | Extraer filas; convertir fechas con regla de `plan_conversion_fechas.md`; cargar identidades por ID; insertar incidencias por campo | Conteos por tabla, IDs, suma de importes y 9,850 incidencias reconciliadas |
| 4. Constraints | Aplicar FK/constraints tras verificar filas (los borradores las separan para este fin) | Cero huérfanos y todas las restricciones validadas |
| 5. Secuencias | Ejecutar 05 después de carga explícita, con manejo especial de `tbd_order_items` | Siguiente ID confirmado para 19 identidades fuente |
| 6. Vistas y auditoría | Finalizar y probar 31 vistas y 72 trigger bindings/funciones PL/pgSQL | Resultados de vistas comparados; pruebas CRUD 24×3; actor y textos aprobados |
| 7. Reconciliación y ensayo de corte | Repetir extracción, comparar checksums/conteos, diseñar delta/corte/rollback | Evidencia de reversión y acta de aceptación |

## Dependencias y riesgo

La carga de negocio se propone en orden topológico en [orden_carga_tablas.md](orden_carga_tablas.md). `tb_logs` se carga como historial separado; `migration_incidents` registra transformaciones, no actividad de negocio. Reescribir `AUTO_INCREMENT` como identidad requiere fijar secuencias después de conservar IDs. `ON UPDATE CURRENT_TIMESTAMP` no se traduce automáticamente en PostgreSQL y se debe recuperar con triggers específicos adicionales sin cambiar la cobertura de auditoría original.

La decisión crítica pendiente es transformar los valores cero de `tb_products.creation_date`/`last_update` en SQL NULL. Ambas columnas son `NOT NULL` en MySQL. En el destino se proponen nullable, con evidencia de cada campo transformado, sin fecha sustituta.

## Contenido de `migrations/postgresql/`

`README.md` documenta dependencias y orden de los borradores. `00_create_schema.sql`, `01_migration_incidents.sql`, `02_tables.sql`, `03_constraints.sql`, `04_indexes.sql` y `05_adjust_sequences.sql` son DDL propuesto que requiere revisión antes de ejecución. `06_views_PENDING.sql`, `07_trigger_functions_PENDING.sql` y `08_triggers_PENDING.sql` contienen solo inventario/bloqueos, no implementaciones; no se han portado porque inventar una tabla de roles o un actor sería alterar semántica.

Ninguno de esos archivos constituye autorización de ejecución. La siguiente acción previa a una prueba debe ser revisar los DDL y acordar la regla de fechas, los roles/actor y collation. La ejecución requiere autorización explícita posterior.
