# Matriz de compatibilidad con PostgreSQL

## Base de evaluación

Origen verificado estáticamente: MySQL 8.0.44, archivo `backups/Respaldo_01.sql`. Destino solicitado: PostgreSQL, versión aún no indicada. Ningún objeto fue importado ni ejecutado. **No se afirma compatibilidad de ejecución sin prueba en el destino.** La lista oficial de nombres/columnas de Unidad 3 no está en los archivos disponibles; el requisito de 25 tablas solo permite comprobar la cantidad, no la equivalencia semántica.

## Mapeo de tipos observado

| MySQL (hallado) | PostgreSQL candidato | Compatibilidad | Modificación / riesgo | Verificación |
|---|---|---|---|---|
| `INT UNSIGNED`, `BIGINT UNSIGNED` | `integer`/`bigint` más `CHECK` de rango; o tipo más ancho donde corresponda | Parcial | PostgreSQL no tiene enteros `UNSIGNED`; validar máximos antes de elegir rango | Comparar min/max de todas las columnas y probar extremos |
| `INT`, `BIGINT` | `integer`, `bigint` | Alta a nivel de tipo | Revisar valores y defaults; sin importación probada | Reconciliar valores, NULL y límites |
| `AUTO_INCREMENT` | `GENERATED ... AS IDENTITY` (sequence) | Parcial | Secuencia separada, seed explícito, evitar colisión con IDs cargados | Insertar sin ID en copia, comparar siguiente valor |
| `VARCHAR(n)`, `CHAR(n)`, `TEXT` | `varchar(n)`, `char(n)`, `text` | Alta | Diferencias de collation, espacios y comparación Unicode | Casos de acentos, mayúsculas, longitud y unicidad |
| `DECIMAL(p,s)` | `numeric(p,s)` | Alta | Revisar redondeo/overflow y precisión de agregados | Reconciliar sumas, escala y casos de frontera |
| `BIT(1)` | `boolean` o `bit(1)` según consumidores | Parcial | Distinguir `0/1`, literal `_binary`, y NULL; no convertir sin analizar cada columna | Conteos por valor, comparación de todos los datos tras carga |
| `TINYINT(1)` | `boolean` si solo contiene 0/1; si no, `smallint` | Parcial | El uso como booleano es convención, no garantía de MySQL | Revisar dominio real y probar constraints |
| `ENUM(...)` | `CHECK`, tipo enum PostgreSQL o catálogo | Parcial | Enum MySQL tiene orden y coerciones particulares; mantener listas exactas | Enumerar valores usados, rechazar valor no permitido, verificar orden si lo usa la app |
| `DATE`, `DATETIME` | `date`, `timestamp without time zone` o `timestamptz` por decisión de dominio | Parcial | MySQL `DATETIME` no guarda zona; defaults y `ON UPDATE` no son equivalentes | Comparar precisión, zona y valores NULL/cero |
| columna `GENERATED ... STORED` | columna generada `STORED` o cálculo normalizado | Parcial | Confirmar soporte/sintaxis para la versión destino y expresión | Recalcular y comparar `tbd_order_items.subtotal` |
| collation `utf8mb4_0900_ai_ci` | collation/ICU elegida en PostgreSQL | No equivalente directo | Afecta igualdad, orden y UNIQUE (email, nick, SKU, etc.) | Detectar colisiones bajo la collation destino antes de crear UNIQUE |
| `CURRENT_TIMESTAMP`, `ON UPDATE CURRENT_TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP`; trigger PostgreSQL para actualización si aplica | Parcial | Precisar zona, precisión y qué operaciones cambian `last_update` | Actualizaciones de prueba, zona horaria explícita y comparación |

## Tablas (25)

En todas las filas: origen MySQL 8.0.44; destino PostgreSQL; compatibilidad **parcial** por tipos/identidad/collation y sin ejecución. La conversión de tipos es la de la tabla anterior, aplicada columna por columna conforme al inventario de [inventario_tablas.md](inventario_tablas.md). Riesgo por tabla: **alto** hasta validar datos y restricciones; método: DDL en entorno aislado, carga de prueba, comparación de conteos, NULL, límites, UNIQUE/FK/CHECK y consultas representativas.

| Objeto original | Motor origen → destino | Modificación necesaria / riesgo específico | Método de verificación |
|---|---|---|---|
| `tb_buyer_orders` | MySQL → PostgreSQL | ENUM de estado, `BIT`, timestamps, identidad; vinculación de vendedor únicamente | Revisar estados/IDs y FK a users; validar importe no negativo |
| `tb_carts` | MySQL → PostgreSQL | `BIT`, identidad, UNIQUE de `user_ID` | Comprobar un carrito por usuario y FK |
| `tb_logs` | MySQL → PostgreSQL | Conservar IDs/eventos; enum, bit, timestamp, texto y secuencia | Reconciliar cada fila, IDs, NULL, fecha y estado; verificar siguiente ID |
| `tb_order_cancellations` | MySQL → PostgreSQL | ENUM, identidad y timestamps; `last_update` NOT NULL sin default explícito en origen | Validar datos preexistentes y orden de carga FK |
| `tb_orders` | MySQL → PostgreSQL | ENUM, identidad, collation de `order_number` | Comprobar unicidad con reglas destino y FK |
| `tb_payment_transaction` | MySQL → PostgreSQL | Dos ENUM, identidad, timestamps y texto de gateway | Comparar monedas, estados, montos, referencias y FK |
| `tb_payments` | MySQL → PostgreSQL | identidad, `UNSIGNED`, FK bigint a método; orden de carga circular potencial | Validar rangos y relaciones, incluida FK a métodos |
| `tb_people` | MySQL → PostgreSQL | ENUM gender, identidad BIGINT, UNIQUE nullable | Probar NULL/UNIQUE y conservar Unicode/fechas |
| `tb_products` | MySQL → PostgreSQL | identidad, stock unsigned, precio numeric, collation SKU/nombre | Revisar rangos y duplicados bajo collation destino |
| `tb_products_users_providers` | MySQL → PostgreSQL | PK compuesta, ENUM ownership, timestamps | Validar asociaciones y orden para sus tablas detalle |
| `tb_refunds` | MySQL → PostgreSQL | ENUM, campos FK nullable, identidad | Revisar coherencia cancellation/return/payment y NULL |
| `tb_returns` | MySQL → PostgreSQL | ENUM, identidad, cantidades unsigned | Comprobar cantidad positiva, FK y conexión con pagos |
| `tb_shipments` | MySQL → PostgreSQL | ENUM, identidad, 3 fechas de entrega nullable | Comprobar cronología y semántica de zona/NULL |
| `tb_user_addresses` | MySQL → PostgreSQL | BIGINT identity, `TINYINT(1)`, coordenadas y checks | Validar pareja lat/long, rango y defaults |
| `tb_users` | MySQL → PostgreSQL | identidad, collation UNIQUE email/nick, dato password sensible | Validar unicidad destino y preservar hash literalmente/protegido |
| `tbc_categories` | MySQL → PostgreSQL | identidad, jerarquía FK autorreferente, collation UNIQUE | Carga jerárquica y detectar ciclos según regla funcional |
| `tbc_payment_methods_types` | MySQL → PostgreSQL | identidad, collation de código | Validar UNIQUE y referencias |
| `tbd_address_components` | MySQL → PostgreSQL | BIGINT identity, FK autorreferente compuesta, checks/índices | Validar padre dentro de misma dirección y orden jerárquico |
| `tbd_cancellation_items` | MySQL → PostgreSQL | PK compuesta, cantidades unsigned | Comprobar cantidad y FK de ambos padres |
| `tbd_carts_items` | MySQL → PostgreSQL | PK compuesta, CHECK cantidad, relaciones proveedor-producto incorrectamente separadas | Verificar parejas proveedor/producto; propuesta de FK compuesta requiere decisión y limpieza |
| `tbd_order_items` | MySQL → PostgreSQL | identidad, generated subtotal, relaciones proveedor-producto separadas | Comparar subtotal recalculado y validar asociación compuesta |
| `tbd_product_categories` | MySQL → PostgreSQL | PK compuesta, nombres con capitalización mixta | Crear referencias con nombres exactos y probar joins |
| `tbd_return_items` | MySQL → PostgreSQL | ENUM condición, PK compuesta | Validar valores y claves |
| `tbd_user_payment_methods` | MySQL → PostgreSQL | BIGINT identity, `TINYINT(1)`, UNIQUE compuesto textual | Proteger referencias de pago y probar collation/UNIQUE |
| `tbd_users_wishlist_products` | MySQL → PostgreSQL | PK compuesta, bit y timestamps | Validar referencias y duplicados |

## Identificadores y carga de `tb_logs`

`AUTO_INCREMENT` aparece en 19 tablas: `tb_buyer_orders`, `tb_carts`, `tb_logs`, `tb_order_cancellations`, `tb_orders`, `tb_payment_transaction`, `tb_payments`, `tb_people`, `tb_products`, `tb_refunds`, `tb_returns`, `tb_shipments`, `tb_user_addresses`, `tb_users`, `tbc_categories`, `tbc_payment_methods_types`, `tbd_address_components`, `tbd_order_items` y `tbd_user_payment_methods`. Las otras seis tablas usan PK naturales/compuestas y no requieren secuencia. En migración futura, cargar primero los valores existentes de ID y después fijar cada secuencia al máximo cargado; para tablas vacías, definir inicio aprobado. No inferir filas desde `AUTO_INCREMENT=53414` de `tb_logs`.

Para conservar auditoría, copiar todas las filas históricas de `tb_logs` incluyendo ID, `table_name`, operación, actor, fecha, descripción y `operation_status`. Preservar textos y timestamps sin reformateo. Validar filas y agregados por operación/mes más hash o checksum de exportación controlado. Suspender la escritura concurrente durante corte o capturar delta con procedimiento aprobado. Los triggers PostgreSQL, cuando se implementen, deben activarse después de la carga histórica para evitar duplicar logs; esto es una secuencia futura propuesta, no ejecutada.

## Objetos SQL no tabulares

| Nombre original | Origen → destino | Compatibilidad / modificación | Riesgo | Método de verificación |
|---|---|---|---|---|
| 72 triggers `trg_*` | MySQL → PostgreSQL | No portables por sintaxis/cuerpo; reescribir como funciones PL/pgSQL + triggers por fila/evento | Cambios de actor, texto, duplicación y semántica AFTER/OLD/NEW | Matriz de eventos en `analisis_triggers.md`; pruebas CRUD con una entrada de log esperada |
| 31 vistas `vw_*` | MySQL → PostgreSQL | Revisión y conversión por definición; varias usan funciones MySQL y `mysql.role_edges` | Cambio de permisos, orden/agrupación y pérdida de vistas | Inventario por nombre y pruebas en `analisis_vistas.md` |
| Procedimientos / funciones | MySQL → PostgreSQL | No se hallaron `CREATE PROCEDURE` ni `CREATE FUNCTION` en el dump | Bajo para conversión, sujeto a objetos omitidos del respaldo | Inspección del dump/`pg_dump` futuro |

## Restricciones de integridad y objetos adicionales

PK y UNIQUE son conceptualmente portables; verificar collation antes de recrear UNIQUE. FK ordinarias son convertibles, sujeto a validar datos huérfanos y orden de carga. Los CHECK explícitos principales son importes no negativos, cantidades positivas y coordenadas completas/dentro de rango. MySQL puede tratar CHECK y coerciones de manera distinta según versión/expresión; probar su efecto en PostgreSQL. Revisar la ausencia de FK en `tb_logs` y los vínculos funcionales orden-pago antes de decidir cambios del modelo.
