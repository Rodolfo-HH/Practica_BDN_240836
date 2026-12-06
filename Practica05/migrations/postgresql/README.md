# PostgreSQL migration preparation scripts

These files are drafts only. No SQL was executed. Never run against production. The target schema name `practica05_u3` is a proposed namespace and requires review. Scripts assume an empty approved PostgreSQL database.

## Order

1. `00_create_schema.sql`
2. `01_migration_incidents.sql` (auxiliary audit, separate from `tb_logs`)
3. `02_tables.sql`
4. Load/transform rows from the immutable MySQL dump using the approved zero-date policy, writing one incident per converted field. The target columns `tb_products.creation_date` and `last_update` are nullable for this reason.
5. `03_constraints.sql` (only after checking rows; includes composite provider/product FKs)
6. `04_indexes.sql`
7. `05_adjust_sequences.sql` after explicit IDs are loaded
8. `06_views_PENDING.sql`, `07_trigger_functions_PENDING.sql`, and `08_triggers_PENDING.sql` are deliberately comment-only blockers. They are not complete executable migrations.

The pending object scripts are blocked by unresolved destination role/actor semantics and the need to compare all view outputs and trigger log text. Do not remove source objects as a workaround.
