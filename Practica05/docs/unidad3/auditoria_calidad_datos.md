# Auditoría de calidad de datos del respaldo

## Alcance y método

Se analizó estáticamente `backups/Respaldo_01.sql`, sin modificarlo, ejecutarlo, importarlo ni conectarse a un servidor. Un lector local recorrió las definiciones de tablas y las tuplas de cada `INSERT`, respetando comillas, escapes y punto y coma dentro de cadenas. Se verificó que las 122,571 tuplas decodificadas tienen el mismo número de valores que columnas en su tabla. Conteos, rangos, nulos, valores vacíos, fechas, duplicados y referencias indicados abajo corresponden a esas tuplas insertadas; no son un estado en vivo.

**Resultado general:** 25 tablas, 122,571 filas INSERT; ninguna fila con anchura distinta a su definición; no se detectaron PK duplicadas, UNIQUE duplicados, valores NULL en columnas definidas NOT NULL, cadenas vacías ni huérfanos de las FK declaradas en los datos del dump. Esto no equivale a validación del motor: no se evaluaron todos los CHECK en MySQL ni permisos/consistencia externa. Sí hay una incidencia seria: valores de fecha cero en dos columnas de `tb_products`.

## Hallazgos principales

- `tb_logs`: **53,413 filas**, IDs 1–53,413. El `AUTO_INCREMENT=53414` es el siguiente valor indicado por el DDL, no la cuenta; en este caso la cuenta de tuplas e IDs coinciden en 53,413.
- `tb_products`: **15,016 filas**, IDs 1–15,016. `creation_date` contiene 4,992 valores `0000-00-00 00:00:00`; `last_update`, 4,858. Los 4,858 casos de `last_update` están dentro de las mismas filas con `creation_date` cero: son **4,992 productos afectados** y 9,850 celdas inválidas. IDs de ejemplo: creation_date 9, 10, 11; last_update 63, 66, 70.
- `tb_users`: 20,012 filas con IDs entre 1 y 20,014; hay IDs ausentes en el rango, sin duplicados. `last_update` y `last_login` son NULL en las 20,012 filas.
- `tb_people`: 20,000 filas con `person_ID` entre 1 y 20,001; hay hueco(s) de ID. `last_update` es NULL en 20,000 filas; `courtesy_title` NULL en 641; hay un NULL en cada uno de `birth_date`, `country_code` y `phone`.
- `tbd_order_items` y `tbd_users_wishlist_products` tienen **cero filas INSERT**. Cero filas no significa tabla ausente.
- `tb_user_addresses`: 4 filas; `latitude` y `longitude` son NULL en las cuatro. El dump no contiene coordenadas para geolocalización de esas direcciones.
- `tb_shipments`: 4 filas de estado resumido; no se encontró una colección de eventos/historial de escaneos de transportista en el esquema SQL.
- Todas las columnas declaradas obligatorias tienen cero NULL en la muestra insertada. Las columnas nullable que sí contienen NULL aparecen en [reporte_registros_por_tabla.md](reporte_registros_por_tabla.md).
- Las columnas TEXT presentes no contienen cadenas vacías en estas tuplas. No se encontró `LONGTEXT` entre las definiciones de las 25 tablas.
- Valores decimales observados son no negativos en las columnas monetarias perfiladas; se conservan con dos decimales. Se detallan mínimos y máximos en [incidencias_migracion.md](incidencias_migracion.md).

## Integridad estática

Las PK simples y compuestas y las restricciones UNIQUE declaradas no presentan duplicados en los datos insertados. Todas las FK definidas encuentran su clave destino al comparar las tuplas de ambos lados; no hubo huérfanos bajo esas declaraciones. Las 22 filas de `tbd_carts_items` también encuentran la pareja `(provider_ID, product_ID)` en `tb_products_users_providers`; `tbd_order_items` está vacío, por lo que no se pudo probar con filas.

Esto es una verificación textual de los `INSERT`, no una garantía de que MySQL haya aceptado el respaldo ni de que las vistas/triggers se comporten correctamente. Algunas FK del modelo comparan `provider_ID` y `product_ID` independientemente, aunque su asociación es una pareja; los datos actuales no muestran una pareja cart inválida, pero la definición aún permite riesgo estructural en futuras escrituras. Tampoco hay una FK que conecte cada `tb_logs` con la fila de negocio descrita.

No se observaron incumplimientos de `NOT NULL` en los valores presentes. La cuenta cero de vacíos se refiere a cadenas `''` después de decodificar literales; no trata espacios como vacíos. La comprobación de duplicados sigue la igualdad exacta de valores del SQL; las reglas de collation de PostgreSQL deben volver a probarse.

## Decisión de preparación

El respaldo **no está listo para una migración directa** debido a 9,850 fechas cero que PostgreSQL no acepta como fechas válidas y porque falta resolver una regla explícita de conservación. Sí está listo para una siguiente etapa de migración controlada en entorno aislado una vez aprobada la regla de fechas, confirmado el mapeo de collation y reconciliadas las restricciones contra el destino. No sustituir fechas por la fecha actual.

Las propuestas de conversión y trazabilidad están en [reglas_conversion_datos.md](reglas_conversion_datos.md); el catálogo de origen aprovechable para MongoDB está en [catalogo_datos_mongodb.md](catalogo_datos_mongodb.md).
