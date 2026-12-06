# Relaciones entre tablas

Las relaciones siguientes proceden de las cláusulas `FOREIGN KEY` del respaldo. Las PK compuestas se indican con ambos atributos. `N:1` significa que varias filas de origen apuntan a una fila de destino.

| Origen | FK | Destino | Cardinalidad / observación |
|---|---|---|---|
| `tb_buyer_orders` | seller_ID | `tb_users.ID` | N:1; identifica vendedor |
| `tb_carts` | user_ID | `tb_users.ID` | N:1; UNIQUE `uk_cart_user` limita a un carrito por usuario |
| `tb_order_cancellations` | payment_ID; requested_by_user_ID | `tb_payments.ID`; `tb_users.ID` | N:1 en ambas |
| `tb_orders` | user_ID | `tb_users.ID` | N:1; `order_number` único |
| `tb_payment_transaction` | payment_ID | `tb_payments.ID` | N:1 |
| `tb_payments` | user_ID; payment_method_type_ID; user_payment_method_ID | `tb_users.ID`; `tbc_payment_methods_types.ID`; `tbd_user_payment_methods.ID` | N:1; método de usuario opcional |
| `tb_people` | user_ID | `tb_users.ID` | 0..1:1 por UNIQUE nullable |
| `tb_products_users_providers` | user_ID; product_ID | `tb_users.ID`; `tb_products.ID` | Puente N:M; PK compuesta |
| `tb_refunds` | payment_ID; cancellation_ID; return_ID | `tb_payments.ID`; `tb_order_cancellations.ID`; `tb_returns.ID` | N:1, dos referencias opcionales |
| `tb_returns` | payment_ID; product_ID; user_ID | `tb_payments.ID`; `tb_products.ID`; `tb_users.ID` | N:1 |
| `tb_shipments` | payment_ID | `tb_payments.ID` | N:1 |
| `tb_user_addresses` | user_ID | `tb_users.ID` | N:1 |
| `tbc_categories` | sup_id_category | `tbc_categories.ID` | Jerarquía autorreferenciada, N:1 opcional |
| `tbd_address_components` | address_ID; (address_ID,address_sup_ID) | `tb_user_addresses.ID`; `tbd_address_components.(address_ID,ID)` | Una dirección tiene componentes; un componente puede tener padre en la misma dirección |
| `tbd_cancellation_items` | cancellation_ID; product_ID | `tb_order_cancellations.ID`; `tb_products.ID` | Tabla puente con cantidad y motivo |
| `tbd_carts_items` | cart_ID; provider_ID; product_ID | `tb_carts.ID`; `tb_products_users_providers.user_ID`; `.product_ID` | FK a componentes individuales de PK compuesta; riesgo de combinación proveedor-producto no validada |
| `tbd_order_items` | seller_order_ID; product_ID; provider_ID | `tb_buyer_orders.ID`; `tb_products_users_providers.product_ID`; `.user_ID` | Riesgo análogo: dos FK individuales no prueban que proveedor sea propietario del producto |
| `tbd_product_categories` | product_Id; category_Id | `tb_products.ID`; `tbc_categories.ID` | Puente N:M; PK compuesta |
| `tbd_return_items` | return_ID; product_ID | `tb_returns.ID`; `tb_products.ID` | Puente N:M con cantidad y condición |
| `tbd_user_payment_methods` | user_ID; payment_method_type_ID | `tb_users.ID`; `tbc_payment_methods_types.ID` | N:1 |
| `tbd_users_wishlist_products` | user_ID; product_ID | `tb_users.ID`; `tb_products.ID` | Puente N:M; PK compuesta |

## Relaciones funcionales no representadas como FK

`tb_logs` guarda nombre de tabla y descripción textual, sin FK a las entidades auditadas. `tb_orders` no se relaciona mediante FK con `tb_payments`; `tb_buyer_orders` tampoco tiene FK que lo vincule a comprador/orden principal. En consecuencia, el respaldo no impone integridad referencial para esos vínculos de negocio.
