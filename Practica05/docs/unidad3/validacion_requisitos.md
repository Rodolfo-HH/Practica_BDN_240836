# Validación frente a requisitos conocidos

## Evidencia de estructura

El dump original declara `db_test_7b` y MySQL 8.0.44. Tiene 25 tablas, 31 vistas y 72 triggers. El candidato local `../Practica04/backups/Respaldo-05.sql` también es un dump MySQL completo y coincide en todas esas definiciones de estructura; falta confirmar que sea el “SQL de estructura proporcionado” al que se refiere esta revisión. No hay un DDL-only separado dentro de Practica05.

La lista oficial de nombres y columnas de las 25 tablas de Unidad 3 tampoco está en `docs/unidad3/` ni en el contenido de Practica05. Por ello puede confirmarse el número, comparar con el dump candidato, pero no certificar que estas tablas sean exactamente las 25 exigidas por la guía.

## Matriz

| Requisito conocido | Evidencia del respaldo | Estado |
|---|---|---|
| 25 tablas SQL | 25 definiciones MySQL | **Cantidad confirmada**; nombres/campos contra guía oficial pendientes |
| PostgreSQL | Motor de origen MySQL 8.0.44; scripts de destino propuestos | **No cumplido todavía** como instancia; no se conectó/creó PostgreSQL |
| `tb_logs` SQL | Tabla existe y contiene 53,413 INSERT; hay 72 triggers que escriben logs | **Presente en origen**; triggers requieren conversión y prueba |
| 31 vistas | Las 31 aparecen en el dump | **Presentes en origen**; conversión PostgreSQL pendiente |
| 72 triggers | Los 72 aparecen en el dump | **Presentes en origen**; conversión a PL/pgSQL pendiente |
| MongoDB / colecciones requeridas | No representadas en los dumps SQL | **No verificable**; el SQL aporta direcciones/estados resumidos, no reseñas ni tracking histórico |
| Requisitos nominales oficiales de tablas | Lista oficial no encontrada | **Pendiente**; no afirmar equivalencia semántica |

## Decisión

La estructura MySQL comparada con el dump candidato Practica04 es idéntica en tablas, columnas/tipos/atributos, PK, FK, índices, restricciones, columna calculada, vistas y triggers. Esto confirma consistencia entre esos dos respaldos, no cumplimiento completo de la rúbrica oficial ni disponibilidad de las colecciones MongoDB.

La estructura original **no está preparada para iniciar carga de migración PostgreSQL**: las fechas cero requieren una regla aprobada y cambio de nulabilidad en el destino; hay que resolver la FK compuesta proveedor-producto para compatibilidad PostgreSQL; y no están convertidas vistas/triggers. Antes de declarar cumplimiento, confirmar cuál es el archivo SQL de estructura proporcionado y cotejarlo con la lista oficial de requisitos.
