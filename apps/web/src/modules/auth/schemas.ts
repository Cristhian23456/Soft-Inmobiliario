import { z } from "zod";

export const esquemaLogin = z.object({
  email: z.email({ error: "Escribe un correo válido." }),
  password: z.string().min(1, { error: "Escribe tu contraseña." }),
});

export const esquemaRegistro = z
  .object({
    nombre: z.string().trim().min(2, { error: "Escribe tu nombre." }).max(80),
    email: z.email({ error: "Escribe un correo válido." }),
    password: z.string().min(8, { error: "Mínimo 8 caracteres." }),
    confirmar: z.string(),
  })
  .refine((d) => d.password === d.confirmar, {
    error: "Las contraseñas no coinciden.",
    path: ["confirmar"],
  });
