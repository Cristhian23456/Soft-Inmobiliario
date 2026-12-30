import { formatoM2, formatoUSD } from "./formato";

/**
 * Enlace "click to chat" de WhatsApp. Con número (formato 593…) abre ese chat;
 * sin número, WhatsApp pide elegir el contacto.
 */
export function enlaceWhatsApp(telefonoE164: string | null | undefined, mensaje: string): string {
  const numero = (telefonoE164 ?? "").replace(/\D/g, "");
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;
}

type DatosLote = {
  proyecto: string;
  codigo: string;
  manzana?: string | null;
  area_m2: number;
  precio_total: number | null;
};

export function describirLote(l: DatosLote): string {
  const nombre = l.manzana ? `lote ${l.codigo} de la manzana ${l.manzana}` : `lote ${l.codigo}`;
  return `${nombre} del proyecto ${l.proyecto}: ${formatoM2(l.area_m2)}, precio total ${formatoUSD(l.precio_total)}`;
}

/** Mensaje para un cliente: saludo, quién escribe y, si hay, el lote de interés. */
export function mensajeParaCliente(o: { cliente: string; vendedor?: string; empresa: string; lote?: DatosLote | null }): string {
  const quien = o.vendedor ? `le saluda ${o.vendedor} de ${o.empresa}` : `le saludamos de ${o.empresa}`;
  const lote = o.lote ? ` Le comparto la información del ${describirLote(o.lote)}.` : "";
  return `Hola ${o.cliente}, ${quien}.${lote}`;
}

/** Mensaje para compartir un lote con cualquier contacto. */
export function mensajeCompartirLote(o: { empresa: string; lote: DatosLote }): string {
  const texto = describirLote(o.lote);
  return `${texto.charAt(0).toUpperCase()}${texto.slice(1)}. Más información: ${o.empresa}.`;
}
