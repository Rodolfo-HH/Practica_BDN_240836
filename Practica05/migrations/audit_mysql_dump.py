#!/usr/bin/env python3
"""Cuenta tablas y tuplas INSERT de un dump MySQL, sin ejecutar SQL ni mostrar datos."""

from __future__ import annotations

import argparse
import csv
import re
import sys
from pathlib import Path


DEFAULT_DUMP = Path(__file__).resolve().parent.parent / "backups" / "Respaldo_01.sql"
DEFAULT_REPORT = Path(__file__).resolve().parent / "audit_mysql_dump_report.csv"

# El dump puede incluir identificadores escapados con backticks y nombres cualificados.
CREATE_TABLE_RE = re.compile(
    r"^\s*CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?"
    r"(?:(?:`[^`]+`|[\w$]+)\s*\.\s*)?(`[^`]+`|[\w$]+)",
    re.IGNORECASE | re.DOTALL,
)
INSERT_RE = re.compile(
    r"^\s*INSERT\s+INTO\s+"
    r"(?:(?:`[^`]+`|[\w$]+)\s*\.\s*)?(`[^`]+`|[\w$]+)"
    r"\s*(?:\([^;]*?\)\s*)?VALUES\b",
    re.IGNORECASE | re.DOTALL,
)


def unquote_identifier(identifier: str) -> str:
    """Retira backticks de un identificador SQL, si los tiene."""
    if identifier.startswith("`") and identifier.endswith("`"):
        return identifier[1:-1].replace("``", "`")
    return identifier


def decode_dump(path: Path) -> tuple[str, str]:
    """Lee el archivo completo sin pérdida: UTF-8 si es válido, si no Latin-1."""
    raw = path.read_bytes()
    try:
        return raw.decode("utf-8-sig"), "UTF-8" if raw.startswith(b"\xef\xbb\xbf") else "UTF-8 (sin BOM)"
    except UnicodeDecodeError:
        # Latin-1 conserva cada byte; la sintaxis SQL usa delimitadores ASCII.
        return raw.decode("latin-1"), "Latin-1 (fallback sin pérdida de bytes)"


def sql_statements(sql: str):
    """Divide por punto y coma fuera de cadenas, identificadores y comentarios."""
    statement: list[str] = []
    quote: str | None = None
    i = 0
    while i < len(sql):
        char = sql[i]
        nxt = sql[i + 1] if i + 1 < len(sql) else ""

        if quote:
            statement.append(char)
            if char == "\\" and quote != "`" and nxt:
                statement.append(nxt)
                i += 2
                continue
            if char == quote:
                if nxt == quote:
                    statement.append(nxt)
                    i += 2
                    continue
                quote = None
            i += 1
            continue

        # Comentarios MySQL: -- (seguido de espacio/control), # y /* ... */.
        if char == "-" and nxt == "-" and (i + 2 == len(sql) or sql[i + 2].isspace()):
            i += 2
            while i < len(sql) and sql[i] not in "\r\n":
                i += 1
            statement.append(" ")
            continue
        if char == "#":
            i += 1
            while i < len(sql) and sql[i] not in "\r\n":
                i += 1
            statement.append(" ")
            continue
        if char == "/" and nxt == "*":
            end = sql.find("*/", i + 2)
            i = len(sql) if end < 0 else end + 2
            statement.append(" ")
            continue

        if char in "'\"`":
            quote = char
            statement.append(char)
        elif char == ";":
            yield "".join(statement)
            statement.clear()
        else:
            statement.append(char)
        i += 1

    if statement:
        yield "".join(statement)


def count_value_tuples(values_sql: str) -> int:
    """Cuenta grupos de tupla de VALUES, ignorando paréntesis dentro de literales."""
    count = 0
    depth = 0
    quote: str | None = None
    i = 0
    while i < len(values_sql):
        char = values_sql[i]
        nxt = values_sql[i + 1] if i + 1 < len(values_sql) else ""

        if quote:
            if char == "\\" and quote != "`" and nxt:
                i += 2
                continue
            if char == quote:
                if nxt == quote:
                    i += 2
                    continue
                quote = None
            i += 1
            continue

        if char in "'\"`":
            quote = char
        elif char == "(" and depth == 0:
            count += 1
            depth = 1
        elif char == "(" and depth > 0:
            depth += 1
        elif char == ")" and depth > 0:
            depth -= 1
        i += 1
    return count


def audit(sql: str) -> tuple[dict[str, int], int]:
    """Devuelve conteos por tabla y el total de tuplas INSERT."""
    tables: dict[str, int] = {}
    total = 0

    for statement in sql_statements(sql):
        create_match = CREATE_TABLE_RE.match(statement)
        if create_match:
            name = unquote_identifier(create_match.group(1))
            tables.setdefault(name, 0)
            continue

        insert_match = INSERT_RE.match(statement)
        if insert_match:
            name = unquote_identifier(insert_match.group(1))
            # VALUES empieza inmediatamente después de la cabecera reconocida.
            values_pos = insert_match.end()
            rows = count_value_tuples(statement[values_pos:])
            tables.setdefault(name, 0)
            tables[name] += rows
            total += rows

    return tables, total


def write_report(report_path: Path, table_counts: dict[str, int], total: int) -> None:
    """Escribe solo nombres de tablas y cantidades; nunca incluye valores de filas."""
    report_path.parent.mkdir(parents=True, exist_ok=True)
    with report_path.open("w", newline="", encoding="utf-8-sig") as report:
        writer = csv.writer(report)
        writer.writerow(("tipo", "tabla", "tuplas", "tiene_registros"))
        for table_name in sorted(table_counts, key=str.casefold):
            rows = table_counts[table_name]
            writer.writerow(("tabla", table_name, rows, "sí" if rows else "no"))
        writer.writerow(("total", "TODAS_LAS_TABLAS", total, ""))


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Audita conteos de INSERT en un dump MySQL sin ejecutar SQL ni mostrar datos."
    )
    parser.add_argument("dump", nargs="?", type=Path, default=DEFAULT_DUMP, help="Ruta del respaldo SQL")
    parser.add_argument("-o", "--output", type=Path, default=DEFAULT_REPORT, help="Ruta del reporte CSV")
    args = parser.parse_args()

    try:
        sql, encoding = decode_dump(args.dump)
    except OSError as exc:
        print(f"Error al leer el respaldo: {exc}", file=sys.stderr)
        return 2

    counts, total = audit(sql)
    write_report(args.output, counts, total)

    print(f"Codificación de lectura: {encoding}")
    print(f"Tablas identificadas: {len(counts)}")
    for table_name in sorted(counts, key=str.casefold):
        rows = counts[table_name]
        status = "sin registros" if rows == 0 else f"{rows:,} registros"
        print(f"{table_name}: {status}")
    print(f"Total general: {total:,} tuplas")
    print(f"Reporte CSV: {args.output.resolve()}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
