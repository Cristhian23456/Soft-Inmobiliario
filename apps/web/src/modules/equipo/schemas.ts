import { z } from "zod";

export const ROLES_INVITABLES = ["dueno", "gerente", "vendedor", "cobranza", "arquitecto", "maestro", "encargado"] as const;

export const esquemaInvitacion = z.object({
  email: z.email({ error: "Escribe un correo válido." }).transform((v) => v.toLowerCase()),
  rol: z.enum(ROLES_INVITABLES, { error: "Elige un rol." }),
});

export const esquemaRol = z.object({ rol: z.enum(ROLES_INVITABLES, { error: "Elige un rol." }) });
