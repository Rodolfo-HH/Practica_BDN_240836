# Errores y riesgos del modelo relacional original

Este documento distingue defecto de diseño, dependencia de motor y hallazgo de datos. El DDL descrito se repite sin diferencias en el respaldo Practica05 y en el dump candidato Practica04, pero eso no lo convierte en un requisito oficial.

## Relación proveedor-producto en detalle de carrito

`tb_products_users_providers` usa PK `(user_ID, product_ID)`. En `tbd_carts_items`, las columnas `provider_ID` y `product_ID` forman el proveedor y producto del ítem; la definición original crea dos FK independientes a cada componente, no una FK a la pareja. MySQL InnoDB puede admitir referencias a índices no únicos como extensión no estándar. PostgreSQL exige que las columnas referenciadas por una FK sean clave primaria o únicas, por lo que las dos FK escalares no se portan directamente.

**Ajuste propuesto:** FK compuesta `tbd_carts_items(provider_ID, product_ID)` → `tb_products_users_providers(user_ID, product_ID)`. Así se valida la pareja exacta y se conserva la intención observable de proveedor y producto asociados. En el dump hay 22 filas y las 22 parejas existen. El cambio no debe introducirse en origen ni asumirse aprobado: revisar el requisito de integridad, conteos y borrador antes de destino.

`tbd_order_items` presenta el mismo patrón con `provider_ID` y `product_ID` y debería recibir una FK compuesta equivalente si esa es la regla de negocio aprobada. El dump tiene cero filas en esta tabla, por lo que no ofrece datos para confirmar su caso actual.

## Otras relaciones y límites de integridad

- `tb_carts.user_ID` tiene UNIQUE: máximo un carrito por usuario, además de FK a usuarios.
- `tb_buyer_orders.seller_ID` referencia usuario/vendedor. No hay FK que conecte esta fila a un comprador de `tb_orders` ni a `tb_orders.ID`; no inventar ese vínculo.
- `tb_payments` enlaza a usuario, catálogo de tipo y método guardado opcional. No contiene FK a `tb_orders`/`tb_buyer_orders`.
- `tb_shipments` referencia `tb_payments`, no una orden directamente.
- `tb_refunds` referencia pago y puede referenciar cancelación o devolución. El DDL no fuerza exclusividad entre ambas causas opcionales ni coherencia de la causa con el pago.
- `tb_logs` identifica tabla/operación y describe el evento en texto, sin FK a la entidad auditada. No derivar integridad estructurada de descripciones libres.
- `tbc_categories.sup_id_category` y `tbd_address_components` son autorreferencias; el DDL no evita ciclos generales en la jerarquía.
- `is_default` no tiene índice único condicionado por usuario en direcciones ni en medios de pago guardados; si se requiere “a lo sumo un predeterminado”, falta una regla explícita.

## Hallazgos de los datos vs. hallazgos del modelo

El perfilado estático encontró cero PK/UNIQUE duplicadas, cero huérfanos para las FK declaradas y cero pares proveedor-producto no existentes entre las 22 filas de `tbd_carts_items`. `tbd_order_items` está vacía. Estas cifras describen los INSERT del dump, no validan escrituras futuras ni ejecución de las restricciones en el motor.

La incidencia de migración más importante no es un huérfano: son 4,992 productos con `creation_date` cero y 4,858 con `last_update` cero. Ambas columnas son NOT NULL en origen; en PostgreSQL se necesita aceptar NULL si se aprueba esa conversión y registrar cada campo convertido. Detalle y trazabilidad en [plan_conversion_fechas.md](plan_conversion_fechas.md).

## Compatibilidad estructural

PK y UNIQUE son convertibles; las reglas de collation deben compararse en destino. Los índices ordinarios se deben conservar, sin duplicar índices automáticos de PK/UNIQUE. Los CHECK de cantidades, importes y coordenadas deben portarse y probarse. La columna calculada `tbd_order_items.subtotal = quantity * unit_price` es almacenada/generated y requiere mantener la expresión y tipos compatible con PostgreSQL.

Las FK escalares proveedor/producto son la excepción de compatibilidad que requiere modelado. Los dumps MySQL coinciden entre sí en esas definiciones; no hay un cambio aplicado en el esquema original.
