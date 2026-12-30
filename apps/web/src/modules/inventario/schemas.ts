import { z } from "zod";
import { textoOpcional } from "@/lib/formularios";

/** Número decimal escrito por el usuario; acepta coma o punto ("1.234,50" o "1234.50"). */
export const numeroDecimal = (mensaje: string) =>
  z
    .string()
    .trim()
    .transform((v) => v.replace(/\s/g, ""))
    .transform((v) => (v.includes(",") ? v.replace(/\./g, "").replace(",", ".") : v))
    .refine((v) => v !== "" && Number.isFinite(Number(v)), { error: mensaje })
    .transform(Number);

export const esquemaProyecto = z.object({
  nombre: z.string().trim().min(2, { error: "Escribe el nombre del proyecto." }).max(120),
  descripcion: textoOpcional,
  area_total_m2: z
    .string()
    .trim()
    .transform((v) => (v === "" ? undefined : v))
    .optional()
    .pipe(numeroDecimal("Área inválida.").pipe(z.number().positive({ error: "Debe ser mayor a 0." })).optional()),
});

export const esquemaManzana = z.object({
  codigo: z.string().trim().min(1, { error: "Escribe el código." }).max(20),
});

export const esquemaLote = z.object({
  codigo: z.string().trim().min(1, { error: "Escribe el código del lote." }).max(30),
  manzana_id: z
    .string()
    .transform((v) => (v === "" ? null : v))
    .pipe(z.uuid().nullable()),
  area_m2: numeroDecimal("Área inválida.").pipe(z.number().positive({ error: "El área debe ser mayor a 0." })),
  precio_m2: numeroDecimal("Precio inválido.").pipe(z.number().min(0, { error: "El precio no puede ser negativo." })),
});
