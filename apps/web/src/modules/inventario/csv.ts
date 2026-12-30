import { parsearNumero } from "@/lib/numeros";

/** Fila lista para enviar a la base (`importar_lotes`). `fila` es el número de línea en el archivo. */
export type FilaImportar = { fila: number; codigo: string; manzana: string; area_m2: number; precio_m2: number };
export type ErrorFila = { fila: number; mensaje: string };

export const MAX_FILAS = 2000;

/** Nombres de columna aceptados (sin tildes, en minúsculas) → nombre interno. */
const ALIAS: Record<string, keyof Omit<FilaImportar, "fila">> = {
  codigo: "codigo",
  lote: "codigo",
  numero: "codigo",
  manzana: "manzana",
  mz: "manzana",
  area: "area_m2",
  area_m2: "area_m2",
  "area (m2)": "area_m2",
  superficie: "area_m2",
  precio_m2: "precio_m2",
  "precio m2": "precio_m2",
  "precio por m2": "precio_m2",
  precio: "precio_m2",
};

export function normalizarEncabezado(h: string): string {
  return h
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/²/g, "2")
    .trim()
    .toLowerCase();
}

/**
 * Valida las filas leídas de un CSV (objetos encabezado → texto).
 * Devuelve las filas válidas y los errores por número de línea (la línea 1 es el encabezado).
 */
export function validarFilasCsv(registros: Record<string, string>[]): { filas: FilaImportar[]; errores: ErrorFila[] } {
  const errores: ErrorFila[] = [];
  const filas: FilaImportar[] = [];

  if (registros.length === 0) return { filas, errores: [{ fila: 1, mensaje: "El archivo no tiene lotes." }] };
  if (registros.length > MAX_FILAS) {
    return { filas, errores: [{ fila: 1, mensaje: `Máximo ${MAX_FILAS} lotes por archivo.` }] };
  }

  const columnas = new Set(Object.keys(registros[0]).map((h) => ALIAS[normalizarEncabezado(h)]).filter(Boolean));
  const faltan = (["codigo", "area_m2", "precio_m2"] as const).filter((c) => !columnas.has(c));
  if (faltan.length) {
    return { filas, errores: [{ fila: 1, mensaje: `Faltan columnas: ${faltan.join(", ")}. Usa la plantilla.` }] };
  }

  const vistos = new Map<string, number>();
  registros.forEach((r, i) => {
    const fila = i + 2;
    const v: Record<string, string> = {};
    for (const [h, valor] of Object.entries(r)) {
      const clave = ALIAS[normalizarEncabezado(h)];
      if (clave) v[clave] = String(valor ?? "").trim();
    }
    const area = parsearNumero(v.area_m2 ?? "");
    const precio = parsearNumero(v.precio_m2 ?? "");
    const problemas: string[] = [];
    if (!v.codigo) problemas.push("falta el código");
    else if (v.codigo.length > 30) problemas.push("código muy largo");
    if (!Number.isFinite(area) || area <= 0) problemas.push("área inválida");
    if (!Number.isFinite(precio) || precio < 0) problemas.push("precio inválido");

    const clave = `${(v.manzana ?? "").toLowerCase()}|${(v.codigo ?? "").toLowerCase()}`;
    if (v.codigo && vistos.has(clave)) problemas.push(`repetido (igual que la fila ${vistos.get(clave)})`);
    else vistos.set(clave, fila);

    if (problemas.length) errores.push({ fila, mensaje: problemas.join(", ") });
    else filas.push({ fila, codigo: v.codigo, manzana: v.manzana ?? "", area_m2: area, precio_m2: precio });
  });

  return { filas, errores };
}
