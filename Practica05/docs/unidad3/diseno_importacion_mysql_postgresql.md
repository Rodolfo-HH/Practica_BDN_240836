# DiseÃ±o de importaciÃ³n MySQL â†’ PostgreSQL

**Estado:** diseÃ±o estÃ¡tico; el importador no estÃ¡ implementado. No se ejecutÃ³ SQL ni se abriÃ³ conexiÃ³n a la base o al VPS.

## 1. Base de anÃ¡lisis y lÃ­mites

Se analizaron las definiciones `CREATE TABLE` de `Practica05/backups/Respaldo_01.sql`, el esquema destino `Practica05/migrations/postgresql/02_tables.sql`, las restricciones de `03_constraints.sql`, el orden propuesto en `docs/unidad3/orden_carga_tablas.md` y el reporte `migrations/audit_mysql_dump_report.csv`. La comparaciÃ³n local encontrÃ³ 25 tablas en ambos DDL y coincidencia de nombres y nÃºmero de columnas por tabla. Esto no valida el estado en vivo del destino. El dato operativo de que PostgreSQL 15 ya tiene 25 tablas, `migration_incidents`, 156 restricciones y 68 Ã­ndices verificados procede del estado informado por el usuario.

El origen analizado reporta **122,593 tuplas en 25 tablas**. El total excluye cualquier fila tÃ©cnica futura de `migration_incidents`. Se respetarÃ¡ el destino `db_240836`, esquema `practica05_u3`; ningÃºn objeto de `public` forma parte del plan.

## 2. Correspondencia de tablas y cantidades de origen

Los nombres de destino son iguales a los de origen. Las cantidades proceden del reporte de auditorÃ­a actual; deben volver a reconciliarse antes y despuÃ©s de importar.

| Tabla MySQL | Tabla PostgreSQL | Tuplas origen |
|---|---|---:|
| `tb_buyer_orders` | `practica05_u3.tb_buyer_orders` | 8 |
| `tb_carts` | `practica05_u3.tb_carts` | 5 |
| `tb_logs` | `practica05_u3.tb_logs` | 53,413 |
| `tb_order_cancellations` | `practica05_u3.tb_order_cancellations` | 2 |
| `tb_orders` | `practica05_u3.tb_orders` | 4 |
| `tb_payment_transaction` | `practica05_u3.tb_payment_transaction` | 15 |
| `tb_payments` | `practica05_u3.tb_payments` | 9 |
| `tb_people` | `practica05_u3.tb_people` | 20,000 |
| `tb_products` | `practica05_u3.tb_products` | 15,016 |
| `tb_products_users_providers` | `practica05_u3.tb_products_users_providers` | 15 |
| `tb_refunds` | `practica05_u3.tb_refunds` | 2 |
| `tb_returns` | `practica05_u3.tb_returns` | 1 |
| `tb_shipments` | `practica05_u3.tb_shipments` | 4 |
| `tb_user_addresses` | `practica05_u3.tb_user_addresses` | 4 |
| `tb_users` | `practica05_u3.tb_users` | 20,012 |
| `tbc_categories` | `practica05_u3.tbc_categories` | 100 |
| `tbc_payment_methods_types` | `practica05_u3.tbc_payment_methods_types` | 6 |
| `tbd_address_components` | `practica05_u3.tbd_address_components` | 23 |
| `tbd_cancellation_items` | `practica05_u3.tbd_cancellation_items` | 1 |
| `tbd_carts_items` | `practica05_u3.tbd_carts_items` | 22 |
| `tbd_order_items` | `practica05_u3.tbd_order_items` | 22 |
| `tbd_product_categories` | `practica05_u3.tbd_product_categories` | 13,904 |
| `tbd_return_items` | `practica05_u3.tbd_return_items` | 1 |
| `tbd_user_payment_methods` | `practica05_u3.tbd_user_payment_methods` | 4 |
| `tbd_users_wishlist_products` | `practica05_u3.tbd_users_wishlist_products` | 0 |
| **Total** | **25 tablas** | **122,593** |

### Diferencia con notas anteriores

El reporte y el recuento del respaldo incluyen **22 tuplas en `tbd_order_items`**. Una nota previa de Fase 4.5 decÃ­a que esa tabla no tenÃ­a filas, por lo que esa nota quedÃ³ desactualizada respecto al respaldo contado. Para la importaciÃ³n prevalecerÃ¡ el conteo por tabla obtenido de la versiÃ³n concreta del archivo fuente; no debe suponerse que `tbd_order_items` estÃ¡ vacÃ­a. `tbd_users_wishlist_products` sÃ­ aparece con cero tuplas.

## 3. Correspondencia de tipos MySQL â†’ PostgreSQL

La conversiÃ³n reflejada en `02_tables.sql` es la base del mapeo. Conservar columnas y nombres, incluir siempre la lista explÃ­cita de columnas en la carga y transformar cada valor antes de enviarlo.

| Tipo/atributo MySQL observado | Destino/mÃ©todo PostgreSQL | Precauciones |
|---|---|---|
| `INT UNSIGNED` | `integer` + `CHECK (>= 0)` | Validar rango y signo; rechazar a reporte valores fuera de rango, no truncarlos. |
| `BIGINT UNSIGNED` | `bigint` + `CHECK (>= 0)` en el DDL actual | El rango `BIGINT UNSIGNED` completo excede `bigint` signed. Verificar todos los IDs fuente; requerir decisiÃ³n si algÃºn valor rebasa `2^63-1`. |
| `BIT(1)` (23 columnas) | `boolean` | Interpretar representaciÃ³n binaria del dump como 0/1; validar que el ancho sea 1 y no comparar representaciÃ³n textual genÃ©rica. |
| `TINYINT(1)` (2 columnas `is_default`) | `boolean` segÃºn DDL destino | Comprobar valores Ãºnicamente 0/1; otros enteros se reportan como incompatibles. |
| `ENUM` (12 columnas) | `text` + `CHECK` enumerado en `03_constraints.sql` | Preservar cada literal exacto del dominio, mayÃºsculas y acentos; no deducir el dominio solo de valores observados. |
| `DECIMAL(p,s)` | `numeric(p,s)` | Parsear decimal exacto, nunca `float`; conservar escala y validar precisiÃ³n. |
| `DATETIME` (52 columnas) | `timestamp without time zone` | No asignar UTC ni desplazar horas; MySQL `DATETIME` no contiene zona. No aplicar `ON UPDATE` durante la carga histÃ³rica. |
| `DATE` (1 columna: `tb_people.birth_date`) | `date` | Conservar NULL; verificar que no haya fecha cero u otra fecha invÃ¡lida. |
| `VARCHAR`, `CHAR`, `TEXT` | `varchar`, `char`, `text` | Respetar lÃ­mites de longitud, escapes MySQL y Unicode; no recortar espacios ni normalizar caracteres. |
| `AUTO_INCREMENT` (19 columnas) | Identidad `GENERATED BY DEFAULT AS IDENTITY` | Cargar IDs explÃ­citos; reajustar identidades una sola vez al final de la carga aprobada. |
| Columna generada `tbd_order_items.subtotal` | `GENERATED ALWAYS AS ... STORED` | No importar el valor derivado como campo ordinario; dejar que PostgreSQL lo calcule y comparar contra el valor derivado del origen si estÃ¡ disponible. |
| JSON / BLOB / BINARY | No hay columnas MySQL de estos tipos en los 25 DDL inspeccionados | `BIT(1)` sÃ­ es un dato binario escalar y requiere conversiÃ³n a boolean. Revisar de nuevo si cambia el dump. |

`ON UPDATE CURRENT_TIMESTAMP` no debe ejecutarse durante la importaciÃ³n: se insertan las fechas histÃ³ricas entregadas. La automatizaciÃ³n futura para escrituras de aplicaciÃ³n pertenece a una etapa posterior de triggers y no se incluye aquÃ­.

## 4. Fechas cero y `migration_incidents`

El perfil del respaldo registra en `tb_products`:

- `creation_date`: 4,992 valores exactos `0000-00-00 00:00:00`.
- `last_update`: 4,858 valores exactos `0000-00-00 00:00:00`.
- Los 4,858 casos de `last_update` estÃ¡n dentro de las mismas filas con `creation_date` cero: 4,992 productos afectados y **9,850 campos** a transformar.

Regla propuesta: preservar los IDs; convertir solo el literal cero exacto a SQL NULL en cada columna; convertir timestamps vÃ¡lidos sin alterarlos; no sustituir por fecha actual ni estimada. `02_tables.sql` permite NULL en ambas columnas de `tb_products` por esta razÃ³n. Esta polÃ­tica debe confirmarse antes de importar.

Para cada campo transformado, insertar un registro en `practica05_u3.migration_incidents` en la misma transacciÃ³n lÃ³gica que el producto:

| Campo auxiliar | Valor/uso |
|---|---|
| `migration_run_id` | UUID comÃºn al lote; permite identificar una corrida. |
| `source_table` | `tb_products`. |
| `source_record_id` | JSONB con la clave fuente, por ejemplo `{"ID": 9}`. |
| `source_column` | `creation_date` o `last_update`. |
| `original_value` | Literal de origen exacto como texto. |
| `converted_value` | JSONB `null`, que indica que la transformaciÃ³n produjo SQL NULL. |
| `reason` | Regla explÃ­cita de fecha cero no representable en PostgreSQL. |
| `migrated_at` | Momento de ejecuciÃ³n; no reemplaza la fecha de negocio. |

ReconciliaciÃ³n prevista: 4,992 incidencias de `creation_date`, 4,858 de `last_update`, 9,850 total y 4,992 IDs distintos. Por tanto, el resultado correcto es 4,992 NULL por conversiÃ³n en `creation_date` y **4,858** en `last_update`; una nota anterior que esperaba 4,992 NULL en `last_update` debe corregirse antes de usarla como criterio. Los NULL ya existentes en otros campos permanecen NULL y no generan incidencia de conversiÃ³n.

Los rechazos por otros motivos no se deben registrar como si fueran conversiones de fecha en `migration_incidents`. Deben aparecer en un informe de filas rechazadas/cuarenÂ­tenadas con tabla, clave, columna, cÃ³digo de causa y referencia a copia protegida del registro fuente. No volcar contraseÃ±as, correos ni datos personales en un reporte general. Ninguna fila se descarta: si hay rechazos, el lote se detiene hasta resolverlos o autorizar un tratamiento que conserve la fila.

## 5. Orden de carga con restricciones ya activas

El orden satisface las FK encontradas en `03_constraints.sql`. Debe mantenerse tambiÃ©n el orden por fila dentro de las dos relaciones autorreferenciadas.

| Etapa | Tablas | CondiciÃ³n |
|---|---|---|
| 1. RaÃ­ces | `tb_users`, `tb_products`, `tbc_payment_methods_types` | No tienen FK entrantes necesarias para su propia carga. |
| 2. Entidades dependientes | `tbc_categories`, `tb_people`, `tb_carts`, `tb_user_addresses`, `tb_orders`, `tb_products_users_providers`, `tbd_user_payment_methods`, `tb_buyer_orders` | `tbc_categories` debe cargar categorÃ­a superior antes que hija. Las demÃ¡s dependen de las raÃ­ces. |
| 3. Asociaciones y pagos | `tbd_address_components`, `tbd_product_categories`, `tbd_carts_items`, `tbd_users_wishlist_products`, `tb_payments`, `tbd_order_items` | Componentes raÃ­z antes de componentes hijos; pagos despuÃ©s de usuarios, tipo de mÃ©todo y mÃ©todo guardado; order items despuÃ©s de buyer orders y asociaciÃ³n proveedor-producto. |
| 4. Operaciones | `tb_order_cancellations`, `tb_payment_transaction`, `tb_shipments`, `tb_returns` | Todas dependen de pagos; devoluciones ademÃ¡s requieren usuario y producto. |
| 5. Detalles y cierre | `tbd_cancellation_items`, `tbd_return_items`, `tb_refunds` | `tb_refunds` espera pagos, cancelaciones y devoluciones. |
| 6. AuditorÃ­a histÃ³rica | `tb_logs` | Independiente; cargar el historial una sola vez, sin triggers de auditorÃ­a activos que dupliquen eventos. |

La tabla `tbd_address_components` tiene una FK a la direcciÃ³n y otra autoreferenciada por `(address_ID, address_sup_ID)`; cargar componentes raÃ­z antes de sus descendientes. `tbc_categories.sup_id_category` es autorreferenciada de la misma forma lÃ³gica. Los IDs padre faltantes, ciclos no permitidos o referencias invÃ¡lidas detienen la carga y se reportan. No cambiar ni desactivar las 156 restricciones ya aplicadas como atajo.

## 6. Integridad y diferencias que requieren control

1. **FK proveedor-producto:** el MySQL original define relaciones escalares desde `provider_ID` y `product_ID`; el destino las representa mediante FK compuesta a `(user_ID, product_ID)` en `tb_products_users_providers`. Esta regla es mÃ¡s fuerte y corresponde a la pareja lÃ³gica. Comprobar la pareja para las 22 filas de carrito y las 22 de `tbd_order_items`. El perfil anterior que decÃ­a que `tbd_order_items` tenÃ­a cero registros estÃ¡ desactualizado.
2. **Autorreferencias:** categorÃ­as y componentes de direcciÃ³n necesitan padres presentes; validar orden y existencia de padres antes de insertar.
3. **Collation/UNIQUE:** MySQL declara `utf8mb4_0900_ai_ci`; PostgreSQL puede tratar diferente acentos y mayÃºsculas. Verificar colisiones bajo los UNIQUE ya aplicados (`email`, `nick`, SKU, categorÃ­as, cÃ³digos y claves compuestas) con semÃ¡ntica destino antes de promover datos.
4. **Claves y checks:** verificar duplicados PK/UNIQUE, valores ENUM fuera del dominio, cantidades/importes negativos, rangos UNSIGNED, coordenadas y NULL en columnas obligatorias. Los reportes deben identificar clave/constraint sin exponer valores sensibles.
5. **Estado existente:** aunque el estado informado dice que las 25 tablas aÃºn no tienen filas, la siguiente etapa debe hacer un preflight de solo lectura y confirmar conteos e IDs en las 25 tablas y en `migration_incidents`. Si hay datos parciales o IDs ocupados, abortar y pedir estrategia; nunca truncar, sobrescribir ni asumir que una segunda ejecuciÃ³n es segura.
6. **Triggers:** no se importarÃ¡ hasta verificar que no haya triggers activos que generen auditorÃ­a adicional. La tabla `tb_logs` debe conservar sus 53,413 filas histÃ³ricas exactamente; los 72 triggers MySQL aÃºn no se desarrollan en este trabajo.

## 7. InterpretaciÃ³n de INSERT y codificaciÃ³n

El auditor cuenta grupos de tupla SQL, no lÃ­neas fÃ­sicas: una sentencia puede abarcar lÃ­neas y contener varias tuplas. El futuro parser debe operar con mÃ¡quina de estados lÃ©xica para separar cadenas, identificadores, comentarios y parÃ©ntesis; respetar comillas simples, escapes MySQL, comillas duplicadas, comas/parÃ©ntesis dentro de literales y saltos de lÃ­nea. Debe distinguir SQL NULL de la cadena `'NULL'`, y decodificar escapes MySQL (`\\`, `\'`, `\"`, `\n`, `\r`, `\t`, `\0`, `\Z`, segÃºn el SQL_MODE documentado en el dump). Los identificadores de columna deben mapearse explÃ­citamente; no insertar por orden supuesto.

El respaldo declara `utf8mb4`, pero una decodificaciÃ³n estricta UTF-8 del archivo encuentra 19 puntos con secuencias no vÃ¡lidas. No se encontrÃ³ una instrucciÃ³n `SET SQL_MODE` explÃ­cita en el dump, asÃ­ que la configuraciÃ³n de escapes usada al exportarlo debe confirmarse. El auditor actual puede contar por delimitadores tras fallback de lectura, pero ese fallback no basta para decidir los caracteres que deben almacenarse. La etapa de importaciÃ³n debe:

- confirmar codificaciÃ³n real del dump y el SQL_MODE usado durante la exportaciÃ³n;
- validar bytes de forma estricta y reportar offsets/sentencia/tabla/registro cuando sea posible, sin imprimir literales;
- bloquear la promociÃ³n de cualquier fila con bytes ambiguos; preservar su representaciÃ³n fuente en cuarentena protegida para resolver codificaciÃ³n, no reemplazar con `ï¿½` ni ignorarla;
- convertir escapes SQL a caracteres/bytes segÃºn tipo de columna y reciÃ©n despuÃ©s serializar al protocolo PostgreSQL;
- comparar claves y hashes canÃ³nicos de origen/destino para probar que texto Unicode no cambiÃ³.

Hay 23 columnas `BIT(1)` con literales binarios en el dump; mapear solo byte/bit 0 y 1 a boolean. No se encontraron columnas JSON, BLOB, BINARY o VARBINARY declaradas entre las 25 tablas. Los campos `TEXT` y el texto de auditorÃ­a siguen sujetos a la validaciÃ³n de codificaciÃ³n anterior.

## 8. Mecanismo Windows â†’ VPS

Propuesta para una fase futura, despuÃ©s de aprobaciÃ³n:

1. Ejecutar parser/transformaciÃ³n local en Windows contra una copia de solo lectura del dump; no modificar el original. Guardar salidas temporales por tabla con ACL del usuario, cifrado de disco y sin sincronizaciÃ³n pÃºblica/cloud. Los CSV intermedios contienen PII y credenciales hash, por lo que no se deben adjuntar a reportes ni Git.
2. Hacer preflight de lectura contra `db_240836` por un tÃºnel SSH restringido o TLS verificado. Usar cuenta PostgreSQL limitada al esquema `practica05_u3`, autenticaciÃ³n fuera de argumentos/comandos y sin `search_path` a `public`.
3. Transferir filas por `COPY FROM STDIN` mediante un cliente PostgreSQL local/driver Python a travÃ©s del tÃºnel, con columnas explÃ­citas. La transferencia no requiere que el servidor pueda leer rutas de Windows ni subir el dump SQL completo al VPS.
4. Cargar primero a tablas temporales de staging de la misma sesiÃ³n, tipadas para validar conversiones. Contrastar conteos, PK/UNIQUE, FKs, CHECKs, codificaciÃ³n e incidencias. Exportar un reporte de rechazo sin valores sensibles. Si existe cualquier fila no resoluble, no promover ninguna fila al destino.
5. Promover en una transacciÃ³n controlada y en el orden de la secciÃ³n 5. No ejecutar DDL ni cambiar objetos de `public`; no deshabilitar restricciones ni triggers automÃ¡ticamente. Registrar `migration_run_id`, inicio/fin, conteos y huellas de archivos.
6. Ajustar las 19 identidades despuÃ©s de importar IDs explÃ­citos, comprobando el siguiente valor; registrar verificaciÃ³n para tablas con cero filas. La tabla de incidentes tiene identidad separada. No reutilizar `05_adjust_sequences.sql` hasta cotejar su estado y su efecto con el lote real.

Una interrupciÃ³n debe dejar la transacciÃ³n sin promociÃ³n parcial o quedar identificada como lote incompleto. No reintentar a ciegas: primero conciliar tablas destino e incidencias con el `migration_run_id` anterior.

## 9. ValidaciÃ³n de los 122,593 registros

El importador futuro debe producir un manifiesto de conteo por tabla antes de transferir y compararlo con estos conteos; tras la carga debe volver a contar en PostgreSQL. CondiciÃ³n de cierre: cada tabla debe igualar su cantidad esperada, la suma de las 25 debe ser exactamente 122,593 y las incidencias tÃ©cnicas deben cuadrar separadamente.

Validaciones adicionales:

- comparar nÃºmero de columnas, claves fuente, IDs, duplicados y hashes canÃ³nicos; `tbd_users_wishlist_products` debe seguir en cero y `tbd_order_items` debe contabilizar 22;
- verificar todas las PK, UNIQUE, FKs (incluidas las dos parejas proveedor-producto), restricciones CHECK, dominios ENUM y nulabilidad;
- cotejar campos de fechas vÃ¡lidas por clave fuente; confirmar que no hubo desplazamiento de zona ni actualizaciÃ³n automÃ¡tica;
- para productos, comprobar 4,992 NULL convertidos en `creation_date`, 4,858 en `last_update`, 9,850 incidencias y 4,992 IDs Ãºnicos; comprobar que todos los valores vÃ¡lidos restantes coinciden;
- comparar `tb_logs` con 53,413 filas y mismo conjunto de IDs, fechas y contenido; asegurar que la importaciÃ³n no generÃ³ logs duplicados;
- consultar estado de las 19 identidades y confirmar que la siguiente inserciÃ³n no colisiona con IDs histÃ³ricos;
- guardar resultados sanitizados de conteos/rechazos; cualquier discrepancia impide marcar lote exitoso y no autoriza descartar filas.

## 10. Archivos que se crearÃ­an en la siguiente etapa

Este diseÃ±o no implementa ni crea estos archivos:

- `Practica05/migrations/import_mysql_to_postgresql.py`: lector lÃ©xico, conversiones, staging, COPY, validaciones y reconciliaciÃ³n. TendrÃ¡ modo de preflight/dry-run y exigirÃ¡ autorizaciÃ³n explÃ­cita antes de promover.
- `Practica05/migrations/config_import.example.toml`: nombres de base/esquema, opciones de encoding y rutas; sin contraseÃ±as ni secretos. Credenciales vendrÃ¡n de almacenamiento seguro/entorno.
- `Practica05/migrations/README_importacion.md`: preparaciÃ³n, ejecuciÃ³n controlada, recuperaciÃ³n y seguridad.
- `Practica05/migrations/reports/`: reportes sanitizados de conteos, conversiones, rechazos y reconciliaciÃ³n, identificados por `migration_run_id`.
- `Practica05/migrations/tests/fixtures/`: muestras sintÃ©ticas sin datos personales para validar escapes, multituplas, fechas cero, Unicode y formas binarias.

No se crearÃ¡n ni editarÃ¡n de nuevo `Respaldo_01.sql`, `02_tables.sql`, `03_constraints.sql`, otros SQL ya ejecutados ni objetos de `public`.

