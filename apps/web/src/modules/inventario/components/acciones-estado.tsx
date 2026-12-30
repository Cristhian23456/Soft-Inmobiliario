"use client";

import { useActionState } from "react";
import { Alerta } from "@/components/ui/alerta";
import { BotonEnviar } from "@/components/ui/boton-enviar";
import { apartarLote, cambiarEstadoLote } from "../actions";
import { TRANSICIONES, type EstadoLote } from "../types";

const DURACIONES = [
  { horas: 24, texto: "24 horas" },
  { horas: 48, texto: "48 horas" },
  { horas: 72, texto: "3 días" },
  { horas: 168, texto: "1 semana" },
];

export function AccionesEstado({ loteId, estado, admin }: { loteId: string; estado: EstadoLote; admin: boolean }) {
  const [resApartar, apartar] = useActionState(apartarLote.bind(null, loteId), {});
  const [resCambio, cambiar] = useActionState(cambiarEstadoLote.bind(null, loteId), {});
  const opciones = TRANSICIONES[estado].filter((t) => admin || !t.soloAdmin);
  const resultado = resApartar.error || resApartar.exito ? resApartar : resCambio;

  if (opciones.length === 0) {
    return <p className="text-sm text-slate-500">Este lote ya está escriturado: no tiene más cambios de estado.</p>;
  }

  return (
    <div className="space-y-3">
      {resultado.error && <Alerta tipo="error">{resultado.error}</Alerta>}
      {resultado.exito && <Alerta tipo="exito">{resultado.exito}</Alerta>}
      <div className="flex flex-wrap items-end gap-2">
        {opciones.map((t) =>
          t.hacia === "apartado" ? (
            <form key={t.hacia} action={apartar} className="flex flex-wrap items-end gap-2">
              <label className="text-xs text-slate-600">
                Apartar por
                <select
                  name="horas"
                  defaultValue={72}
                  className="mt-1 block rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {DURACIONES.map((d) => (
                    <option key={d.horas} value={d.horas}>
                      {d.texto}
                    </option>
                  ))}
                </select>
              </label>
              <BotonEnviar pendiente="Apartando…">{t.texto}</BotonEnviar>
            </form>
          ) : (
            <form key={t.hacia} action={cambiar}>
              <input type="hidden" name="estado" value={t.hacia} />
              <BotonEnviar variante={t.variante} pendiente="Guardando…">
                {t.texto}
              </BotonEnviar>
            </form>
          ),
        )}
      </div>
    </div>
  );
}
