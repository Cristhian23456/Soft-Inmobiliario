import { BotonEnviar } from "./boton-enviar";

/** Bloque plegable para acciones destructivas: exige marcar una casilla antes de confirmar. */
export function ZonaPeligro({
  titulo,
  advertencia,
  accion,
  textoBoton,
}: {
  titulo: string;
  advertencia: string;
  accion: () => Promise<void>;
  textoBoton: string;
}) {
  return (
    <details className="mt-10 max-w-lg rounded-xl border border-red-200 bg-red-50/50 p-4">
      <summary className="cursor-pointer text-sm font-medium text-red-700">{titulo}</summary>
      <form action={accion} className="mt-3 space-y-3">
        <p className="text-sm text-red-800">{advertencia}</p>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" required className="size-4" /> Entiendo que no se puede deshacer
        </label>
        <BotonEnviar variante="peligro" pendiente="Eliminando…">
          {textoBoton}
        </BotonEnviar>
      </form>
    </details>
  );
}
