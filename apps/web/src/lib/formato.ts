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
