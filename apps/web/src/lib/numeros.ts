/**
 * Convierte un número escrito por una persona en Ecuador a `number`.
 * - Con coma: la coma es decimal y los puntos son miles ("1.234,50" → 1234.5).
 * - Solo puntos en grupos de 3 ("30.000", "1.234.567"): son miles → 30000.
 * - Un punto con otra cantidad de decimales ("300.5", "300.50"): es decimal.
 * Devuelve NaN si no es un número.
 */
export function parsearNumero(texto: string): number {
  const v = texto.replace(/\s/g, "").replace(/^\$/, "");
  if (v === "") return Number.NaN;
  let normal = v;
  if (v.includes(",")) normal = v.replace(/\./g, "").replace(",", ".");
  else if (/^-?\d{1,3}(\.\d{3})+$/.test(v)) normal = v.replace(/\./g, "");
  return /^-?\d+(\.\d+)?$/.test(normal) ? Number(normal) : Number.NaN;
}
