import { z } from "zod";
import { textoOpcional } from "@/lib/formularios";

export const esquemaEmpresa = z.object({
  nombre: z.string().trim().min(2, { error: "Escribe el nombre de la empresa." }).max(120),
  tipo: z.enum(["inmobiliaria", "estudio", "tienda"], { error: "Elige un tipo." }),
  ruc: textoOpcional.pipe(
    z.string().regex(/^\d{13}$/, { error: "El RUC tiene 13 dígitos." }).optional(),
  ),
});
