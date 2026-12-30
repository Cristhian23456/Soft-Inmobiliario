import { connection } from "next/server";

/**
 * Hora actual en milisegundos para una petición.
 * `connection()` le dice a Next.js que esta parte depende del momento de la petición
 * (no se puede prerenderizar ni cachear), que es lo correcto para "vence en X horas".
 */
export async function ahoraMs(): Promise<number> {
  await connection();
  return Date.now();
}
