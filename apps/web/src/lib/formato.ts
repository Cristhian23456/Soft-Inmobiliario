const usd = new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD" });
const numero = new Intl.NumberFormat("es-EC", { maximumFractionDigits: 2 });
const fechaHora = new Intl.DateTimeFormat("es-EC", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "America/Guayaquil",
});
const fecha = new Intl.DateTimeFormat("es-EC", { dateStyle: "medium", timeZone: "America/Guayaquil" });

export const formatoUSD = (v: number | null | undefined) => (v == null ? "—" : usd.format(v));
export const formatoM2 = (v: number | null | undefined) => (v == null ? "—" : `${numero.format(v)} m²`);
export const formatoFechaHora = (v: string | null | undefined) => (v ? fechaHora.format(new Date(v)) : "—");
export const formatoFecha = (v: string | null | undefined) => (v ? fecha.format(new Date(v)) : "—");

/** "vence en 5 h", "vence en 2 días" o "vencido", respecto de `ahora` (ms). */
export function tiempoRestante(hasta: string | null | undefined, ahora: number): string {
  if (!hasta) return "";
  const ms = new Date(hasta).getTime() - ahora;
  if (ms <= 0) return "vencido";
  const horas = Math.floor(ms / 3_600_000);
  if (horas < 1) return `vence en ${Math.max(1, Math.round(ms / 60_000))} min`;
  if (horas < 48) return `vence en ${horas} h`;
  return `vence en ${Math.floor(horas / 24)} días`;
}
