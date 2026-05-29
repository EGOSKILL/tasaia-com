"""
home_sales_history.py
=====================
Histórico anual de compraventas de vivienda por municipio.

Fuente principal:
  Ministerio de Vivienda y Agenda Urbana (MIVAU) / Ministerio de Transportes
  "Estadística de Transacciones Inmobiliarias — Desagregación territorial: municipios"
  Boletín Online 2: https://apps.fomento.gob.es/BoletinOnline2/?nivel=2&orden=34000000

  Los ficheros .XLS contienen series trimestrales desde 2004 con todos los
  municipios españoles. La periodicidad oficial es trimestral; aquí se agrega a año.

Fuente fallback (solo si falla la municipal):
  Misma estadística pero desagregación provincial (CCAA y provincias).
  ⚠️  NO es dato municipal — solo se usa como proxy cuando falla la fuente principal.

Uso:
    python home_sales_history.py

Requisitos:
    pip install requests pandas openpyxl xlrd
"""

import re
import sys
import logging
import requests
import pandas as pd
from io import BytesIO

# ─────────────────────────────────────────────────────────────────────────────
# CONFIGURACIÓN DE LOGGING
# ─────────────────────────────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(levelname)s | %(message)s"
)
log = logging.getLogger(__name__)


# ─────────────────────────────────────────────────────────────────────────────
# URLS OFICIALES — MIVAU / Ministerio de Transportes
# Verificadas el 2026-03-23 en:
#   https://apps.fomento.gob.es/BoletinOnline2/?nivel=2&orden=34000000
# ─────────────────────────────────────────────────────────────────────────────

# Desagregación MUNICIPAL — serie elegible con el parámetro `series` de la
# función principal. La clave es el nombre descriptivo; el valor, la URL.
MUNICIPAL_SERIES = {
    "total":          "https://apps.fomento.gob.es/BoletinOnline2/sedal/34010210.XLS",
    "libre":          "https://apps.fomento.gob.es/BoletinOnline2/sedal/34010220.XLS",
    "protegida":      "https://apps.fomento.gob.es/BoletinOnline2/sedal/34010230.XLS",
    "nueva":          "https://apps.fomento.gob.es/BoletinOnline2/sedal/34010240.XLS",
    "segunda_mano":   "https://apps.fomento.gob.es/BoletinOnline2/sedal/34010250.XLS",
}

# Desagregación PROVINCIAL (fallback)
PROVINCIAL_URL = "https://apps.fomento.gob.es/BoletinOnline2/sedal/34010110.XLS"

# URLs alternativas en www.fomento.gob.es (mismo contenido, distinto servidor)
MUNICIPAL_SERIES_ALT = {
    k: v.replace("apps.fomento.gob.es/BoletinOnline2/sedal",
                 "www.fomento.gob.es/be2/sedal")
    for k, v in MUNICIPAL_SERIES.items()
}
PROVINCIAL_URL_ALT = PROVINCIAL_URL.replace(
    "apps.fomento.gob.es/BoletinOnline2/sedal",
    "www.fomento.gob.es/be2/sedal"
)


# ─────────────────────────────────────────────────────────────────────────────
# MUNICIPIOS OBJETIVO
# ─────────────────────────────────────────────────────────────────────────────

# Nombre canónico (clave) → variantes que puede usar la fuente (lista).
# La fuente suele usar la forma "Donostia-San Sebastián" o "San Sebastián"
# dependiendo de la edición del fichero.
TARGET_MUNICIPALITIES = {
    "Barcelona":     ["Barcelona"],
    "Madrid":        ["Madrid"],
    "Valencia":      ["Valencia", "València"],
    "Bilbao":        ["Bilbao", "Bilbo"],
    "San Sebastián": ["San Sebastián", "Donostia-San Sebastián",
                      "Donostia/San Sebastián", "Donostia"],
}

# Provincias proxy para el fallback (⚠️ NO son datos municipales)
PROVINCE_PROXY = {
    "Barcelona":     ["Barcelona"],
    "Madrid":        ["Madrid"],
    "Valencia":      ["Valencia", "València"],
    "Bilbao":        ["Bizkaia", "Vizcaya"],
    "San Sebastián": ["Gipuzkoa", "Guipúzcoa", "Guipuzcoa"],
}


# ─────────────────────────────────────────────────────────────────────────────
# HELPERS
# ─────────────────────────────────────────────────────────────────────────────

def _normalize(text: str) -> str:
    """Minúsculas + quita tildes + espacios extra.  Permite comparar robustamente."""
    import unicodedata
    nfkd = unicodedata.normalize("NFD", str(text or ""))
    without_accents = "".join(c for c in nfkd if not unicodedata.combining(c))
    return re.sub(r"\s+", " ", without_accents).strip().lower()


def _build_lookup(mapping: dict) -> dict:
    """
    Construye un dict { forma_normalizada → nombre_canónico }
    para búsqueda O(1) insensible a tildes y mayúsculas.
    """
    lookup = {}
    for canonical, variants in mapping.items():
        for v in variants:
            lookup[_normalize(v)] = canonical
    return lookup


def _fetch_xls(url: str, timeout: int = 60) -> bytes:
    """
    Descarga un fichero XLS del Ministerio.
    Intenta primero la URL primaria y luego la alternativa.
    Devuelve los bytes crudos o lanza ConnectionError si ambas fallan.
    """
    headers = {
        "User-Agent": (
            "Mozilla/5.0 (compatible; home_sales_history/1.0; "
            "+https://github.com/example/home_sales_history)"
        ),
        "Accept": "application/vnd.ms-excel, application/octet-stream, */*",
        "Referer": "https://apps.fomento.gob.es/BoletinOnline2/?nivel=2&orden=34000000",
    }
    # URL alternativa: mismo fichero en www.fomento.gob.es
    alt_url = url.replace(
        "apps.fomento.gob.es/BoletinOnline2/sedal",
        "www.fomento.gob.es/be2/sedal"
    )
    for attempt_url in [url, alt_url]:
        try:
            log.info(f"  GET {attempt_url}")
            r = requests.get(attempt_url, headers=headers, timeout=timeout)
            r.raise_for_status()
            log.info(f"  ✓  {len(r.content):,} bytes, HTTP {r.status_code}")
            return r.content
        except Exception as exc:
            log.warning(f"  ✗  {attempt_url} → {exc}")
    raise ConnectionError(f"No se pudo descargar ninguna URL para: {url}")


def _detect_quarter_columns(df: pd.DataFrame) -> dict:
    """
    Busca columnas con formato trimestral: '1T2004', '2T2004', 'T1 2004',
    '2004T1', '1T04', etc.  Devuelve { nombre_columna: (año, trimestre) }.
    """
    patterns = [
        # "1T2004" o "1T04"
        re.compile(r"^([1-4])[Tt](\d{2,4})$"),
        # "T1 2004" o "T12004"
        re.compile(r"^[Tt]([1-4])\s*(\d{2,4})$"),
        # "2004T1" o "2004 T1"
        re.compile(r"^(\d{4})\s*[Tt]([1-4])$"),
        # "2004-T1" o "2004-1"
        re.compile(r"^(\d{4})[-/]([1-4])$"),
    ]
    result = {}
    for col in df.columns:
        col_str = str(col).strip()
        for pat in patterns:
            m = pat.match(col_str)
            if m:
                g1, g2 = m.group(1), m.group(2)
                # Distinguir cuál es año y cuál es trimestre
                if len(g1) >= 3:           # primer grupo es año (ej: 2004T1)
                    year, qtr = int(g1), int(g2)
                elif len(g2) >= 3:         # segundo grupo es año (ej: 1T2004)
                    qtr, year = int(g1), int(g2)
                else:                      # año de 2 dígitos → 20xx
                    qtr, year = int(g1), 2000 + int(g2)
                result[col] = (year, qtr)
                break
    return result


def _parse_xls_to_long(
    raw_bytes: bytes,
    name_lookup: dict,
    source_series: str,
    source_label: str,
) -> pd.DataFrame:
    """
    Parsea el XLS del Ministerio y devuelve un DataFrame largo con columnas:
        municipality | year | value | source | source_series

    Estrategia de parseo:
    1. Lee todas las hojas; usa la primera que tenga >50 filas con datos.
    2. Detecta la fila de cabecera buscando la primera fila que contenga
       columnas de trimestres.
    3. Detecta la columna de nombre de municipio (primera columna de texto).
    4. Agrega por año sumando los 4 trimestres.
    """
    # ── Intentar con openpyxl (xlsx) y con xlrd (xls legacy) ────────────────
    dfs = {}
    for engine in ["xlrd", "openpyxl"]:
        try:
            dfs = pd.read_excel(BytesIO(raw_bytes), sheet_name=None,
                                header=None, engine=engine)
            if dfs:
                log.info(f"    Leído con engine={engine}, hojas={list(dfs.keys())}")
                break
        except Exception as exc:
            log.debug(f"    engine={engine} falló: {exc}")
    if not dfs:
        raise ValueError("No se pudo leer el fichero con xlrd ni openpyxl.")

    # ── Seleccionar la hoja con más datos ────────────────────────────────────
    sheet = max(dfs.values(), key=lambda d: d.shape[0])

    # ── Localizar la fila de cabecera (contiene columnas trimestrales) ───────
    header_row_idx = None
    for i, row in sheet.iterrows():
        row_str = " ".join(str(v) for v in row.values)
        # Buscamos al menos 4 tokens que parezcan trimestres
        if len(re.findall(r"[1-4][Tt]\d{2,4}|[Tt][1-4]\s*\d{4}", row_str)) >= 4:
            header_row_idx = i
            break

    if header_row_idx is None:
        raise ValueError(
            "No se encontró fila de cabecera con columnas trimestrales. "
            "Puede que el formato del XLS haya cambiado. "
            "Revisa el fichero manualmente."
        )

    log.info(f"    Fila cabecera detectada en índice {header_row_idx}")

    # Re-leer con esa fila como cabecera
    sheet.columns = sheet.iloc[header_row_idx].values
    data = sheet.iloc[header_row_idx + 1 :].reset_index(drop=True)
    data.columns = [str(c).strip() for c in data.columns]

    # ── Detectar columnas de trimestres ──────────────────────────────────────
    qtr_cols = _detect_quarter_columns(data)
    if not qtr_cols:
        raise ValueError(
            "No se detectaron columnas trimestrales en los datos. "
            "Formato desconocido; revisa el XLS descargado."
        )
    log.info(
        f"    Trimestres detectados: {min(v[0] for v in qtr_cols.values())}–"
        f"{max(v[0] for v in qtr_cols.values())} "
        f"({len(qtr_cols)} columnas)"
    )

    # ── Detectar columna de nombre de municipio/provincia ────────────────────
    # Es la primera columna con valores de texto no-numéricos y no vacíos
    muni_col = None
    for col in data.columns:
        sample = data[col].dropna()
        # Al menos el 50 % deben ser strings con letras
        n_text = sample.apply(
            lambda x: bool(re.search(r"[a-zA-ZáéíóúüñÁÉÍÓÚÜÑ]", str(x)))
        ).sum()
        if n_text / max(len(sample), 1) > 0.5:
            muni_col = col
            break

    if muni_col is None:
        raise ValueError(
            "No se encontró la columna de nombre de municipio/provincia. "
            "Formato inesperado en el XLS."
        )
    log.info(f"    Columna de entidad territorial: '{muni_col}'")

    # ── Convertir a numérico las columnas trimestrales ───────────────────────
    for col in qtr_cols:
        data[col] = pd.to_numeric(data[col], errors="coerce")

    # ── Filtrar municipios de interés ────────────────────────────────────────
    rows = []
    found_canonical = set()

    for _, row in data.iterrows():
        raw_name = str(row[muni_col]).strip()
        norm_name = _normalize(raw_name)
        canonical = name_lookup.get(norm_name)
        if canonical is None:
            continue

        found_canonical.add(canonical)

        # Agrupar trimestres por año
        year_totals: dict[int, float] = {}
        for col, (year, _qtr) in qtr_cols.items():
            val = row[col]
            if pd.notna(val):
                year_totals[year] = year_totals.get(year, 0.0) + float(val)

        for year, total in year_totals.items():
            rows.append({
                "municipality": canonical,
                "year": year,
                "value": round(total),
                "source": source_label,
                "source_series": source_series,
            })

    missing = set(name_lookup.values()) - found_canonical
    if missing:
        log.warning(
            f"    ⚠️  Municipios/provincias NO encontrados en el XLS: {missing}"
        )

    return pd.DataFrame(rows)


# ─────────────────────────────────────────────────────────────────────────────
# FUNCIÓN PRINCIPAL
# ─────────────────────────────────────────────────────────────────────────────

def create_home_sales_history_for_cities(
    series: str = "total",
    output_municipal: str = "sales_by_city_year.csv",
    output_provincial_proxy: str = "sales_by_province_proxy_year.csv",
    summary_years: int = 10,
) -> pd.DataFrame | None:
    """
    Descarga la estadística oficial de Transacciones Inmobiliarias del MIVAU
    y construye una serie anual de compraventas para los municipios objetivo.

    Parámetros
    ----------
    series : str
        Qué serie municipal usar. Opciones:
          "total"         → Total compraventas de vivienda         (por defecto)
          "libre"         → Solo vivienda libre
          "protegida"     → Solo vivienda protegida
          "nueva"         → Solo vivienda nueva (libre + protegida)
          "segunda_mano"  → Solo vivienda de segunda mano
    output_municipal : str
        Ruta del CSV de salida principal (datos municipales).
    output_provincial_proxy : str
        Ruta del CSV de salida fallback (datos provinciales).
        ⚠️  SOLO se genera si falla la fuente municipal.
    summary_years : int
        Cuántos años recientes mostrar en la tabla resumen de consola.

    Retorna
    -------
    pd.DataFrame o None
        DataFrame con los datos municipales, o None si todo falló.
    """

    if series not in MUNICIPAL_SERIES:
        raise ValueError(
            f"Serie '{series}' desconocida. "
            f"Opciones válidas: {list(MUNICIPAL_SERIES.keys())}"
        )

    log.info("=" * 65)
    log.info("TRANSACCIONES INMOBILIARIAS — HISTÓRICO MUNICIPAL")
    log.info(f"Serie seleccionada: '{series}'")
    log.info(f"Fuente: {MUNICIPAL_SERIES[series]}")
    log.info("=" * 65)

    muni_lookup = _build_lookup(TARGET_MUNICIPALITIES)

    # ── PASO 1: Intentar fuente municipal ─────────────────────────────────────
    log.info("\n[PASO 1] Descargando fichero municipal del MIVAU...")
    municipal_ok = False
    df_result = None

    try:
        raw = _fetch_xls(MUNICIPAL_SERIES[series])
        log.info("[PASO 2] Parseando estructura del XLS...")
        df_result = _parse_xls_to_long(
            raw_bytes=raw,
            name_lookup=muni_lookup,
            source_series=f"MIVAU_municipios_{series}",
            source_label="Ministerio de Vivienda y Agenda Urbana — Transacciones por municipios",
        )

        if df_result.empty:
            raise ValueError(
                "El fichero se descargó pero ningún municipio objetivo fue encontrado. "
                "Comprueba las variantes de nombre en TARGET_MUNICIPALITIES."
            )

        municipal_ok = True
        log.info(
            f"[PASO 3] Municipios encontrados: "
            f"{sorted(df_result['municipality'].unique())}"
        )

    except Exception as exc:
        log.error(
            f"\n{'='*65}\n"
            f"FALLO EN FUENTE MUNICIPAL\n"
            f"Error: {exc}\n"
            f"{'='*65}"
        )

    # ── PASO 4: Si falló municipal → fallback provincial ──────────────────────
    if not municipal_ok:
        log.warning(
            "\n⚠️  ACTIVANDO FALLBACK PROVINCIAL ⚠️\n"
            "Los datos que siguen son PROVINCIALES, NO municipales.\n"
            "Son un PROXY aproximado; no deben usarse como dato municipal.\n"
            "  Barcelona     → Provincia de Barcelona\n"
            "  Madrid        → Provincia de Madrid\n"
            "  Valencia      → Provincia de Valencia\n"
            "  Bilbao        → Provincia de Bizkaia\n"
            "  San Sebastián → Provincia de Gipuzkoa\n"
        )

        prov_lookup = _build_lookup(PROVINCE_PROXY)

        try:
            log.info(f"[FALLBACK] Descargando fichero provincial: {PROVINCIAL_URL}")
            raw_prov = _fetch_xls(PROVINCIAL_URL)

            log.info("[FALLBACK] Parseando fichero provincial...")
            df_prov = _parse_xls_to_long(
                raw_bytes=raw_prov,
                name_lookup=prov_lookup,
                source_series="MIVAU_provincias_total_PROXY",
                source_label=(
                    "⚠️ PROXY PROVINCIAL — Ministerio de Vivienda y Agenda Urbana — "
                    "Transacciones por CCAA y provincias — NO ES DATO MUNICIPAL"
                ),
            )

            if df_prov.empty:
                log.error("[FALLBACK] Tampoco se encontraron datos provinciales.")
                return None

            # Ordenar y exportar proxy
            df_prov = df_prov.sort_values(["municipality", "year"]).reset_index(drop=True)
            df_prov.to_csv(output_provincial_proxy, index=False, encoding="utf-8-sig")
            log.warning(
                f"\n⚠️  Fichero proxy provincial guardado en: {output_provincial_proxy}\n"
                "    RECUERDA: estos son datos PROVINCIALES, NO municipales."
            )

            # Mostrar resumen (con advertencia)
            _print_summary(df_prov, summary_years, label="PROXY PROVINCIAL")
            return None  # No hay dato municipal; devolvemos None explícitamente

        except Exception as exc2:
            log.error(f"[FALLBACK] Falló también la fuente provincial: {exc2}")
            log.error("No fue posible obtener datos de ninguna fuente. Abortando.")
            return None

    # ── PASO 5: Limpiar, ordenar y exportar datos municipales ─────────────────
    df_result = df_result.sort_values(["municipality", "year"]).reset_index(drop=True)

    # Asegurar tipos correctos
    df_result["year"] = df_result["year"].astype(int)
    df_result["value"] = df_result["value"].astype(int)

    df_result.to_csv(output_municipal, index=False, encoding="utf-8-sig")
    log.info(f"\n✓  CSV exportado: {output_municipal}  ({len(df_result)} filas)")

    # Tabla resumen en consola
    _print_summary(df_result, summary_years, label="MUNICIPAL")

    return df_result


# ─────────────────────────────────────────────────────────────────────────────
# TABLA RESUMEN EN CONSOLA
# ─────────────────────────────────────────────────────────────────────────────

def _print_summary(df: pd.DataFrame, n_years: int, label: str = "") -> None:
    """Imprime en consola una tabla resumen con los últimos n_years años."""

    if df.empty:
        log.info("(sin datos para mostrar en la tabla resumen)")
        return

    max_year = df["year"].max()
    cutoff = max_year - n_years + 1
    subset = df[df["year"] >= cutoff].copy()

    pivot = subset.pivot_table(
        index="year", columns="municipality", values="value", aggfunc="sum"
    )
    pivot = pivot.sort_index()

    # Ordenar columnas alfabéticamente
    pivot = pivot[sorted(pivot.columns)]

    # Formatear números con separador de miles
    pivot_fmt = pivot.applymap(
        lambda x: f"{int(x):>10,}".replace(",", ".") if pd.notna(x) else "         —"
    )

    title = (
        f"\n{'='*65}\n"
        f"RESUMEN — {label} — Últimos {n_years} años "
        f"(compraventas de vivienda)\n"
        f"{'='*65}"
    )
    print(title)
    print(pivot_fmt.to_string())
    print("=" * 65)
    if "PROXY" in label:
        print("⚠️  ADVERTENCIA: datos PROVINCIALES, NO municipales")
        print("=" * 65)
    print()


# ─────────────────────────────────────────────────────────────────────────────
# ENTRY POINT
# ─────────────────────────────────────────────────────────────────────────────

if __name__ == "__main__":
    # Por defecto: serie total.
    # Para cambiar de serie pasa el argumento como string, p. ej.:
    #   df = create_home_sales_history_for_cities(series="libre")

    result = create_home_sales_history_for_cities(series="total")

    if result is not None:
        print(f"Datos municipales listos: {len(result)} filas, "
              f"{result['municipality'].nunique()} municipios, "
              f"años {result['year'].min()}–{result['year'].max()}")
        sys.exit(0)
    else:
        print("No se obtuvieron datos municipales. Ver logs arriba.")
        sys.exit(1)
