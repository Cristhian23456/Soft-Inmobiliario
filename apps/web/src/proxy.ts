import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

/** Rutas que se pueden abrir sin sesión. */
const PUBLICAS = ["/login", "/registro", "/auth/", "/invitacion/", "/p/"];
/** Rutas que no tienen sentido con sesión iniciada. */
const SOLO_SIN_SESION = ["/login", "/registro"];

const empiezaCon = (ruta: string, lista: string[]) =>
  lista.some((p) => ruta === p || ruta.startsWith(p.endsWith("/") ? p : `${p}/`));

export async function proxy(request: NextRequest) {
  const { response, claims } = await updateSession(request);
  const ruta = request.nextUrl.pathname;

  const redirigir = (destino: string) => {
    const url = request.nextUrl.clone();
    url.pathname = destino;
    url.search = "";
    const r = NextResponse.redirect(url);
    // Conserva las cookies de sesión renovadas.
    response.cookies.getAll().forEach((c) => r.cookies.set(c));
    return r;
  };

  if (!claims && !empiezaCon(ruta, PUBLICAS)) return redirigir("/login");
  if (claims && empiezaCon(ruta, SOLO_SIN_SESION)) return redirigir("/");
  return response;
}

export const config = {
  matcher: [
    // Todo excepto archivos estáticos e imágenes.
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|csv)$).*)",
  ],
};
