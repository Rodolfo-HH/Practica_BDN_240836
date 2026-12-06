# Diagnóstico de la base de datos original

## Alcance y evidencia

Análisis estático de `backups/Respaldo_01.sql` (aprox. 23 MB, 4,457 líneas). No se importó el respaldo ni se consultó un servidor. Por tanto, los hallazgos describen lo que contiene el archivo; no certifican el estado de una instancia activa. Los conteos y detalles de estructura se respaldan en el dump.

## Resumen ejecutivo

- **Motor de origen:** MySQL 8.0.44, indicado por la cabecera `MySQL dump 10.13 Distrib 8.0.44`, `CREATE DATABASE`/`USE`, sintaxis MySQL, `ENGINE=InnoDB` y collation `utf8mb4_0900_ai_ci`.
- **Base declarada:** `db_test_7b`.
- **Tablas:** 25 definiciones `CREATE TABLE`, todas InnoDB. `tb_logs` ya está en el respaldo.
- **Objetos adicionales:** 31 vistas distintas y 72 triggers (INSERT/UPDATE/DELETE sobre 24 tablas); no se encontraron procedimientos ni funciones almacenadas. El dump incluye vistas en más de una sección, por lo que se contaron nombres distintos.
- **Datos:** hay bloques `INSERT` con datos de prueba, fechas entre octubre y noviembre de 2026 visibles en filas inspeccionadas y registros de auditoría. Es un respaldo con datos, no solo DDL. No se importó para calcular métricas mediante consultas.
- **Unidad 3:** la cantidad SQL objetivo de 25 tablas coincide con el número de tablas del dump, pero eso no prueba que el conjunto coincida con las 25 tablas exigidas por la rúbrica. Las colecciones MongoDB no son representables/verificables en este dump SQL.

## Estructura y relaciones

El modelo cubre usuarios, personas, productos, categorías, proveedores/propiedad de productos, carritos, órdenes por vendedor e ítems, pagos, métodos de pago, transacciones, envíos, cancelaciones, devoluciones y reembolsos. Las tablas puente resuelven relaciones muchos-a-muchos. `tb_user_addresses` y `tbd_address_components` representan direcciones y sus componentes jerárquicos.

Las PK, FK, índices, columnas y tipos se detallan en [inventario_tablas.md](inventario_tablas.md) y [relaciones_bd.md](relaciones_bd.md). Las decisiones de migración específicas para PostgreSQL están en [plan_migracion.md](plan_migracion.md).

## Datos y calidad observable

Los `INSERT` documentan entidades de catálogo y transacciones de ejemplo. También hay abundantes registros en `tb_logs`; su `AUTO_INCREMENT` declarado llega a 53,414, lo cual es el siguiente valor configurado y **no** una cuenta de filas confirmada. Los triggers encontrados escriben en `tb_logs` para registrar operaciones sobre las 24 tablas cubiertas. El contenido incluye identificadores numéricos, importes en MXN, estados, fechas y valores binarios `BIT`.

El análisis del archivo no permite afirmar que todas las filas satisfagan las FK ni calcular duplicados y huérfanos de forma confiable sin cargar los datos en un entorno controlado. Sí se observan riesgos estructurales: referencias compuestas modeladas como FK a columnas individuales, datos potencialmente sensibles de prueba (hash/valor de contraseña y referencias de pago), y dependencias de vistas con el esquema interno `mysql.role_edges`.

## Limitaciones

Este diagnóstico no ejecutó el SQL, no validó semántica de rutinas, no conectó a MySQL/PostgreSQL/MongoDB, y no verifica servidores, bases o colecciones desplegadas. Los objetos SQL y requisitos se comparan con lo solicitado en [diferencias_requisitos.md](diferencias_requisitos.md).
