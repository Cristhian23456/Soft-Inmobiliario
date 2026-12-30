/**
 * Devuelve una ruta interna segura para redirigir después de iniciar sesión, o null.
 * Evita "open redirect": solo rutas que empiezan con una sola "/" (no "//otro-sitio.com").
 */
export function destinoSeguro(valor: unknown): string | null {
  if (typeof valor !== "string") return null;
  if (!valor.startsWith("/") || valor.startsWith("//") || valor.startsWith("/\\")) return null;
  return valor;
}
