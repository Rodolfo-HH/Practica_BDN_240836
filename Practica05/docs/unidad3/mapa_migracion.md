# Mapa de migración

Plan lógico para cuando se autorice ejecución. La fuente actual es un dump MySQL 8.0.44, no una instancia verificada. Destino PostgreSQL/MongoDB aún sin conexión confirmada.

## Orden recomendado

1. **Cerrar requisitos y destinos:** obtener la lista oficial de las 25 tablas/campos; versiones de PostgreSQL/MongoDB; políticas de PII, actor, auditoría y retención. Inventariar instancias solo con acceso autorizado de lectura.
2. **Análisis de datos sobre copia aislada:** conteos exactos por tabla, nulos, límites, estados ENUM usados, valores `BIT`/`TINYINT`, duplicados con futuras collations, huérfanos, cronología, importes y la consistencia de claves proveedor-producto. Mantener el respaldo inmutable.
3. **Definir DDL PostgreSQL:** tipos, identidades, collations, constraints, orden de creación, roles/permisos y reemplazo de `ON UPDATE`. Resolver relaciones compuestas de carritos/ítems y los enlaces funcionales de órdenes y pagos antes de cerrar modelo.
4. **Crear objetos base en ambiente de prueba:** tablas/catálogos, PK/UNIQUE/CHECK e índices; crear FK después de cargar solo si así se aprueba y validar `NOT VALID`/validación por lotes cuando proceda. No publicar aplicación.
5. **Carga de datos SQL:** cargar catálogos y padres primero, luego relaciones/detalles. Orden sugerido: `tb_users`, `tb_products`, catálogos (`tbc_*`), entidades principales (`tb_people`, categorías, direcciones, métodos, carritos, órdenes, pagos y demás según dependencias), tablas puente/detalle y finalmente auditoría histórica. Ajustar secuencias de las 19 tablas identity al máximo cargado. Confirmar orden topológico a partir del grafo FK antes de ejecutar.
6. **Conservar logs:** cargar `tb_logs` con IDs y fechas originales, verificar filas/hash y secuencia. Mantener inactivos los nuevos triggers durante carga histórica para no generar duplicados; probar los nuevos triggers después con cambios controlados.
7. **Reescribir 72 triggers y probar:** implementar funciones PL/pgSQL con actor explícito, eventos OLD/NEW, permisos mínimos y semántica de log documentada. Ejecutar prueba por tabla y evento en copia.
8. **Reescribir 31 vistas:** sustituir funciones MySQL y decidir fuente de roles que reemplaza `mysql.role_edges`. Comparar salida y permisos antes de habilitar lectores.
9. **Diseñar MongoDB:** crear colecciones y validadores solo tras aprobar el diseño. No migrar reseñas inexistentes en el origen; construir direcciones como proyecciones SQL si se decide; historial de tracking requiere fuente externa/documentada. Añadir estrategia idempotente/outbox para eventos entre motores.
10. **Reconciliar y ensayar corte:** conteos y checksums, sumas de importes, IDs/secuencias, FK/CHECK, resultados de vistas, auditoría, lecturas Mongo, reintentos y rollback. Definir congelamiento/delta para el corte antes de ejecutar.

## Dependencias de carga

El orden debe respetar FK. Una guía inicial (pendiente de ordenar topológicamente y resolver referencias circulares):

```text
tb_users ─┬─ tb_people
          ├─ tb_carts ─ tbd_carts_items
          ├─ tb_user_addresses ─ tbd_address_components
          ├─ tbd_user_payment_methods ─ tb_payments ─ transacciones/envíos/cancelaciones
          ├─ tb_orders
          └─ tbd_users_wishlist_products
tb_products ─ categorías / proveedores-producto ─ ítems de carrito/orden
```

`tb_payments` apunta opcionalmente a `tbd_user_payment_methods`; la tabla de métodos no referencia pagos, así que esa pareja no crea ciclo FK. `tb_refunds` depende de pagos y opcionalmente de cancelaciones/devoluciones; resolver su orden tras ordenar todo el grafo FK. No confundir una FK válida con una relación funcional completa.

## Checks de aceptación antes de corte

- 25 tablas cotejadas con especificación oficial y conteo por tabla reconciliado.
- 19 secuencias con siguiente ID mayor que todos los IDs cargados, incluidos `tb_logs`.
- Cero huérfanos para FKs aprobadas; duplicados explicados/resueltos; checks vigentes.
- Ninguna pérdida de filas históricas de `tb_logs`; logs nuevos trazan actor acordado y no duplican carga.
- Las 31 vistas tienen decisión: convertida y comparada, sustituida con aprobación, o excluida con justificación.
- Cada uno de 72 eventos trigger tiene caso de prueba; permisos y privacidad revisados.
- Esquemas y colecciones Mongo validados; documentos reproducibles, idempotencia y reconciliación entre proyección y origen SQL.
- Plan de rollback probado y procedimiento de corte aprobado.

No se inicia ningún paso de ejecución con este documento; todos son preparativos.
