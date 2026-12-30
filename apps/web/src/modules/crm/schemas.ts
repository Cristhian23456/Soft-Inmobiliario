import { z } from "zod";
import { textoOpcional } from "@/lib/formularios";
import { parsearNumero } from "@/lib/numeros";
import { LISTA_ORIGENES } from "./types";

const uuidOpcional = z
  .string()
  .optional()
  .transform((v) => (v ? v : null))
  .pipe(z.uuid().nullable());

/** Teléfono de Ecuador: 9 a 12 dígitos tras quitar espacios, guiones y "+". */
const telefono = textoOpcional.pipe(
  z
    .string()
    .refine((v) => /^\d{9,12}$/.test(v.replace(/[\s\-+()]/g, "")), { error: "Teléfono inválido (ej. 099 123 4567)." })
    .optional(),
);

const monto = textoOpcional.pipe(
  z
    .string()
    .transform(parsearNumero)
    .refine((n) => Number.isFinite(n) && n >= 0, { error: "Monto inválido." })
    .optional(),
);

const casilla = z
  .string()
  .optional()
  .transform((v) => v === "on" || v === "true");

export const esquemaNuevoLead = z.object({
  nombre: z.string().trim().min(2, { error: "Escribe el nombre del cliente." }).max(120),
  telefono,
  email: textoOpcional.pipe(z.email({ error: "Correo inválido." }).optional()),
  origen: z.enum(LISTA_ORIGENES as [string, ...string[]], { error: "Elige el origen." }),
  proyecto_id: uuidOpcional,
  presupuesto: monto,
  vendedor_id: uuidOpcional,
  consentimiento: casilla,
  notas: textoOpcional,
});

export const esquemaLead = z.object({
  etapa_id: z.uuid({ error: "Elige una etapa." }),
  vendedor_id: uuidOpcional,
  proyecto_id: uuidOpcional,
  lote_id: uuidOpcional,
  presupuesto: monto,
  consentimiento: casilla,
});

export const esquemaCliente = z.object({
  nombre: z.string().trim().min(2, { error: "Escribe el nombre." }).max(120),
  telefono,
  email: textoOpcional.pipe(z.email({ error: "Correo inválido." }).optional()),
  cedula: textoOpcional.pipe(z.string().regex(/^\d{10}$/, { error: "La cédula tiene 10 dígitos." }).optional()),
});

export const esquemaNota = z.object({
  texto: z.string().trim().min(1, { error: "Escribe la nota." }).max(2000),
});
