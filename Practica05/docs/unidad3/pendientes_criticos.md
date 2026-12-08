# Pendientes críticos antes de migrar

Este documento registra diferencias que requieren decisión del usuario/dueño del modelo. La documentación previa propone alternativas, pero no hay evidencia de aprobación. Ninguna se resuelve en este paquete.

| Prioridad | Pendiente | Evidencia y propuesta ya documentada | Bloqueo |
|---|---|---|---|
| Crítica | Fechas cero de `tb_products` | 4,992 fechas cero de creación y 4,858 de actualización (9,850 campos, 4,992 IDs). Propuesta: conservar literales en registro de incidencias y convertir solo esos campos a NULL; no usar fecha actual. | Aprobar NULL/nulabilidad o decidir cuarentena. No cargar mientras siga abierta. |
| Crítica | Identidad oficial de las 25 tablas | Hay 25 tablas en el dump; no está la lista oficial de nombres/campos en los documentos revisados. `Practica04/backups/Respaldo-05.sql` aparece como candidato similar, no se identifica como estructura oficial. | Obtener la lista/DDL oficial y cotejar antes de certificar cumplimiento. |
| Alta | FK proveedor-producto | Se propone reemplazar referencias escalares por FK compuesta hacia `(user_ID, product_ID)`; 22 filas de carrito válidas en el perfil estático; `tbd_order_items` vacía. | Confirmar cambio de integridad en destino, especialmente para futura escritura. |
| Alta | Collation y UNIQUE | Origen `utf8mb4_0900_ai_ci`; las reglas de PostgreSQL pueden producir otras equivalencias. | Elegir semántica de mayúsculas/acentos y perfilar colisiones antes de UNIQUE. |
| Alta | Actor y roles SQL | Triggers MySQL registran `USER()` y hay dependencias a `mysql.role_edges`/DEFINER. Sustituir por `CURRENT_USER` no se considera equivalente sin contexto de aplicación. | Definir roles, privilegios y fuente confiable del actor. |
| Alta | Vistas | 31 vistas presentes; los SELECT no se han convertido ni comparado; algunas dependen de `mysql.role_edges`. | Acordar mapeo de roles y criterios/resultados esperados por vista. |
| Alta | Triggers y auditoría | 72 triggers AFTER escriben en `tb_logs`; funciones y triggers PostgreSQL siguen comment-only. | Convertir y comparar texto/eventos; acordar carga histórica sin duplicar logs y conservar comportamiento `ON UPDATE`. |
| Media | `BIGINT UNSIGNED` y booleanos | PostgreSQL signed `bigint` no cubre todo el rango unsigned. El dump usa literales binarios para BIT; TINYINT(1) se propone como boolean. | Confirmar rango futuro y semántica de conversión para nuevas escrituras. |
| Media | Semántica de colecciones Mongo | No se verificó una instancia ni hay reglas confirmadas de reviews, tracking, retención/TTL o auditoría NoSQL. | Confirmar requisitos y políticas; índices condicionales no se deben aplicar aún. |
| Media | Fuentes/herramientas de prueba | No hay `psql`, PostgreSQL, `mongosh` ni `mongo` en PATH. Docker Desktop existe pero no se pudo leer su configuración durante consulta de versión. | Preparar/confirmar un entorno aislado y versiones sin instalar nada automáticamente. |

No se solicita resolver ahora estas decisiones mediante supuestos. No ejecutar migración hasta cerrar bloqueos críticos y recibir autorización explícita.
