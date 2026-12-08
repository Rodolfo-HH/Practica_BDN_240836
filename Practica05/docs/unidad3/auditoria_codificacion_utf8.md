# Auditoría de secuencias no válidas en UTF-8

## Alcance y método

Se leyó `Practica05/backups/Respaldo_01.sql` en modo binario. No se decodificó con reemplazo, no se cambiaron bytes y no se ejecutó SQL. Se recorrió el archivo con decodificación UTF-8 estricta, registrando cada `UnicodeDecodeError` por offset de bytes. Después se ubicaron los offsets en el texto SQL mediante análisis léxico que reconoce cadenas, identificadores, comentarios MySQL y comentarios ejecutables `/*!...*/`. Para determinar contexto se inspeccionaron únicamente metadatos SQL; no se copiaron literales ni valores del respaldo al informe.

Tamaño leído: **24,569,801 bytes**. Los offsets siguientes son de base cero; la columna `Línea` es de base uno.

## Resultado cuantitativo

- **19** errores de decodificación estricta.
- Cada error corresponde a un span de **un byte** y a un offset distinto: son 19 posiciones problemáticas, no una secuencia multibyte compartida.
- Los 19 bytes están dentro de literales de cadena en definiciones SQL versionadas: 12 posiciones en cuerpos de 11 triggers y 7 en una vista.
- **0 registros de datos** contienen estas posiciones. Por tanto, no hay tuplas ni filas de `INSERT` afectadas por estos errores.
- Dos posiciones (offsets 23,553,333 y 23,553,337) están en la misma definición de trigger. El resto corresponde a literales distintos en otros objetos.

Todas las excepciones reportan `invalid start byte`. Los bytes observados son `A1` (3 veces), `A2` (14), `A3` (1) y `A4` (1). No se encontró ningún caso de secuencia UTF-8 truncada ni de byte de continuación inesperado.

## Ubicación de cada posición

La tabla identifica el objeto SQL que contiene el literal. En un trigger se indica la tabla sobre la que está definido. `Tupla/columna de datos` no aplica: estos offsets están en código fuente de trigger o vista, no en valores de registros. Los nombres de objetos y tablas son metadatos del esquema, no valores del respaldo.

| N.º | Offset byte (base 0) | Línea | Byte | Error UTF-8 | Contexto SQL |
|---:|---:|---:|---|---|---|
| 1 | 4,207 | 80 | `A2` | `invalid start byte` | `CREATE TRIGGER trg_buyer_orders_after_insert`, tabla `tb_buyer_orders`; literal de cadena del cuerpo |
| 2 | 5,719 | 118 | `A2` | `invalid start byte` | `CREATE TRIGGER trg_buyer_orders_after_update`, tabla `tb_buyer_orders`; literal de cadena del cuerpo |
| 3 | 7,229 | 156 | `A2` | `invalid start byte` | `CREATE TRIGGER trg_buyer_orders_after_delete`, tabla `tb_buyer_orders`; literal de cadena del cuerpo |
| 4 | 9,979 | 223 | `A2` | `invalid start byte` | `CREATE TRIGGER trg_carts_after_insert`, tabla `tb_carts`; literal de cadena del cuerpo |
| 5 | 13,147 | 307 | `A2` | `invalid start byte` | `CREATE TRIGGER trg_carts_after_delete`, tabla `tb_carts`; literal de cadena del cuerpo |
| 6 | 23,544,880 | 2,546 | `A2` | `invalid start byte` | `CREATE TRIGGER trg_carts_items_after_insert`, tabla `tbd_carts_items`; literal de cadena del cuerpo |
| 7 | 23,546,451 | 2,586 | `A2` | `invalid start byte` | `CREATE TRIGGER trg_carts_items_after_update`, tabla `tbd_carts_items`; literal de cadena del cuerpo |
| 8 | 23,548,023 | 2,626 | `A2` | `invalid start byte` | `CREATE TRIGGER trg_carts_items_after_delete`, tabla `tbd_carts_items`; literal de cadena del cuerpo |
| 9 | 23,553,333 | 2,705 | `A4` | `invalid start byte` | `CREATE TRIGGER trg_order_items_after_insert`, tabla `tbd_order_items`; literal de cadena del cuerpo |
| 10 | 23,553,337 | 2,705 | `A2` | `invalid start byte` | Mismo trigger y literal/contexto de la posición 9 |
| 11 | 23,554,900 | 2,745 | `A2` | `invalid start byte` | `CREATE TRIGGER trg_order_items_after_update`, tabla `tbd_order_items`; literal de cadena del cuerpo |
| 12 | 23,556,463 | 2,785 | `A2` | `invalid start byte` | `CREATE TRIGGER trg_order_items_after_delete`, tabla `tbd_order_items`; literal de cadena del cuerpo |
| 13 | 24,524,651 | 3,921 | `A3` | `invalid start byte` | Definición de vista `vw_practica04_caso_2`; literal de cadena del SELECT |
| 14 | 24,524,673 | 3,921 | `A2` | `invalid start byte` | Definición de vista `vw_practica04_caso_2`; literal de cadena del SELECT |
| 15 | 24,524,683 | 3,921 | `A1` | `invalid start byte` | Definición de vista `vw_practica04_caso_2`; literal de cadena del SELECT |
| 16 | 24,524,968 | 3,921 | `A1` | `invalid start byte` | Definición de vista `vw_practica04_caso_2`; literal de cadena del SELECT |
| 17 | 24,524,978 | 3,921 | `A1` | `invalid start byte` | Definición de vista `vw_practica04_caso_2`; literal de cadena del SELECT |
| 18 | 24,525,064 | 3,921 | `A2` | `invalid start byte` | Definición de vista `vw_practica04_caso_2`; literal de cadena del SELECT |
| 19 | 24,525,077 | 3,921 | `A2` | `invalid start byte` | Definición de vista `vw_practica04_caso_2`; literal de cadena del SELECT |

No se asigna columna de tabla a estos bytes. En los triggers pertenecen a literales en sus cuerpos; no se puede concluir solo por offset que cada literal termine en una columna concreta de `tb_logs`. En la vista tampoco corresponden a una columna fuente: son literales del SELECT. No se identificaron IDs de registros porque no hay filas de datos afectadas.

## Compatibilidad con otras codificaciones

Los bytes individuales `A1`–`A4` son inválidos como bytes iniciales UTF-8. Latin-1 y Windows-1252 sí pueden decodificarlos, y en este rango ambos asignan los mismos caracteres (`U+00A1` a `U+00A4`). Esa compatibilidad no prueba que ninguna de esas codificaciones fuera la usada al crear el archivo. También es posible que el archivo haya perdido bytes iniciales de secuencias UTF-8 o que haya pasado por una conversión intermedia; los offsets por sí solos no permiten distinguirlo.

Los 19 casos son literales de definiciones de triggers y una vista, no datos de filas. Por ello no deben usarse como evidencia de que las columnas `tb_logs` de datos tengan la misma codificación defectuosa.

## Evidencia sobre charset y SQL_MODE

- El respaldo incluye una directiva `SET NAMES utf8` en la línea 12. No dice `utf8mb4` en esa directiva.
- Las 25 definiciones de tabla declaran `DEFAULT CHARSET=utf8mb4` y `COLLATE=utf8mb4_0900_ai_ci`.
- Hay ajustes `SQL_MODE` dentro de comentarios ejecutables. El respaldo establece `NO_AUTO_VALUE_ON_ZERO` en el bloque de preparación y registra `ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION` al definir objetos. También guarda y restaura variables de sesión de `SQL_MODE`.
- Esa información describe instrucciones y contexto de carga/definición incluidos en el dump; no determina de forma concluyente el charset de los bytes originales ni el SQL_MODE de la sesión que produjo la exportación. `SET NAMES` expresa el juego de caracteres de conexión previsto al ejecutar esa instrucción, pero las secuencias observadas contradicen una lectura UTF-8 estricta del archivo.

Falta el comando y la versión exacta del exportador, el juego de caracteres/collation efectivo de la conexión de exportación, el SQL_MODE inicial de esa sesión y cualquier paso posterior de edición, copia o conversión del archivo. Sin esa evidencia no es seguro elegir una recodificación.

## Recomendación para una futura importación

Conservar `Respaldo_01.sql` como artefacto inmutable y procesarlo en bytes. Para cada transformación futura, guardar un manifiesto con hash del respaldo, offsets originales, objeto SQL, byte original, regla aprobada y ubicación del artefacto derivado. No sobrescribir ni normalizar el archivo fuente.

Como los 19 casos pertenecen a definiciones de triggers/vistas, no es necesario transformarlos para importar las tuplas de las tablas. Mantener esos objetos fuera de la carga de datos; su conversión futura debe tratar sus literales en una copia derivada, con codificación confirmada y comparación semántica. Si una fase futura necesita interpretar esos objetos y no se confirma la codificación, detener esa parte e informar las posiciones afectadas; no usar reemplazo por `�` ni descartar bytes.

## Integridad del respaldo

El respaldo se abrió únicamente para lectura binaria y no fue modificado. Al finalizar la auditoría: **24,569,801 bytes**, SHA-256 `94D00AAFC2E4FD3638D90C190F71C63972185ACFD32939EEC3CF8ECC6EDF43FC`.
