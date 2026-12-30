import { z } from "zod";

/** Estado que devuelve una Server Action a un formulario con useActionState. */
export type EstadoFormulario = {
  error?: string;
  exito?: string;
  errores?: Record<string, string[] | undefined>;
  valores?: Record<string, string>;
};

/** Valida FormData con un esquema Zod y devuelve datos o un estado de error listo para el formulario. */
export function validar<T extends z.ZodType>(
  esquema: T,
  formData: FormData,
): { ok: true; datos: z.infer<T> } | { ok: false; estado: EstadoFormulario } {
  const valores = valoresDe(formData);
  const r = esquema.safeParse(valores);
  if (r.success) return { ok: true, datos: r.data };
  return {
    ok: false,
    estado: {
      error: "Revisa los campos marcados.",
      errores: z.flattenError(r.error).fieldErrors as Record<string, string[]>,
      valores,
    },
  };
}

/** Texto vacío → undefined, para campos opcionales. */
export const textoOpcional = z
  .string()
  .trim()
  .transform((v) => (v === "" ? undefined : v))
  .optional();

/** Valores de texto del formulario, para volver a llenar los campos tras un error. */
export function valoresDe(formData: FormData): Record<string, string> {
  return Object.fromEntries(
    [...formData.entries()].filter(([, v]) => typeof v === "string") as [string, string][],
  );
}
