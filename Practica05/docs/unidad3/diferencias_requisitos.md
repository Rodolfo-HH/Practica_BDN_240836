# Diferencias frente a los requisitos de Unidad 3

| Requisito | Evidencia disponible | Estado del respaldo |
|---|---|---|
| PostgreSQL como motor SQL | El archivo declara MySQL 8.0.44, InnoDB y sintaxis/collation MySQL | **Diferente**; requiere migración y conversión |
| 25 tablas SQL requeridas | Hay 25 `CREATE TABLE`; lista en inventario | **Coincidencia en cantidad únicamente**. No se entregó en este análisis una lista oficial de nombres/campos requerida para validar identidad semántica |
| Auditoría SQL `tb_logs` | La tabla y datos insertados aparecen en el dump | **Presente en el respaldo**, pero el mecanismo generador y cobertura de auditoría requieren validación |
| MongoDB | El respaldo es SQL y no representa un catálogo de servidores MongoDB | **No verificable con este archivo** |
| `col_users_adress` | No puede comprobarse en un dump SQL | **No verificable**; conservar literalmente el nombre requerido, incluida su grafía |
| `col_products_reviews` | No puede comprobarse en un dump SQL | **No verificable** |
| `col_shipment_tracking` | No puede comprobarse en un dump SQL | **No verificable** |
| Auditoría NoSQL `col_logs` | No puede comprobarse en un dump SQL | **No verificable** |

## Diferencias técnicas importantes

- MySQL `ENUM`, `BIT(1)`, `TINYINT(1)`, `UNSIGNED`, `AUTO_INCREMENT`, `ON UPDATE CURRENT_TIMESTAMP`, columnas generadas y collations necesitan mapeo definido en PostgreSQL.
- Vistas/rutinas dependen de `mysql.role_edges`; no son portables sin reemplazar la fuente de roles.
- El respaldo declara 72 triggers de auditoría sobre 24 tablas que escriben en `tb_logs`; no cubren modificaciones de `tb_logs` y su equivalencia todavía debe probarse en PostgreSQL.
- Algunas tablas de detalle relacionan cada columna de una clave compuesta por separado, con riesgo de aceptar combinaciones cruzadas.
- Las colecciones Mongo, sus documentos, índices, validadores y logs no están descritos en el respaldo.

Para verificar la equivalencia exacta de las 25 tablas se necesita la lista oficial de tablas y campos de Unidad 3. Para confirmar colecciones se requiere acceso de solo lectura a la instancia MongoDB prevista o evidencia de configuración/exportación.
