"use client";

import { useActionState, useState } from "react";
import { Campo } from "@/components/ui/campo";
import { Selector } from "@/components/ui/selector";
import { Alerta } from "@/components/ui/alerta";
import { BotonEnviar } from "@/components/ui/boton-enviar";
import type { EstadoFormulario } from "@/lib/formularios";
import { formatoUSD } from "@/lib/formato";

type Accion = (previo: EstadoFormulario, formData: FormData) => Promise<EstadoFormulario>;

const aNumero = (v: string) => {
  const limpio = v.replace(/\s/g, "");
  const n = Number(limpio.includes(",") ? limpio.replace(/\./g, "").replace(",", ".") : limpio);
  return Number.isFinite(n) ? n : 0;
};

export function FormularioLote({
  accion,
  manzanas,
  inicial,
  esNuevo = false,
}: {
  accion: Accion;
  manzanas: { id: string; codigo: string }[];
  inicial?: { codigo: string; manzana_id: string | null; area_m2: number; precio_m2: number };
  esNuevo?: boolean;
}) {
  const [estado, enviar] = useActionState(accion, {});
  const v = estado.valores;
  const [area, setArea] = useState(String(v?.area_m2 ?? inicial?.area_m2 ?? ""));
  const [precio, setPrecio] = useState(String(v?.precio_m2 ?? inicial?.precio_m2 ?? ""));
  const total = Math.round(aNumero(area) * aNumero(precio) * 100) / 100;

  return (
    <form action={enviar} className="max-w-lg space-y-4" noValidate key={estado.exito}>
      {estado.error && <Alerta tipo="error">{estado.error}</Alerta>}
      {estado.exito && <Alerta tipo="exito">{estado.exito}</Alerta>}
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo
          etiqueta="Código del lote"
          nombre="codigo"
          required
          placeholder="L-01"
          defaultValue={estado.exito ? "" : (v?.codigo ?? inicial?.codigo)}
          errores={estado.errores?.codigo}
        />
        <Selector
          etiqueta="Manzana"
          nombre="manzana_id"
          defaultValue={v?.manzana_id ?? inicial?.manzana_id ?? ""}
          opciones={[{ valor: "", texto: "Sin manzana" }, ...manzanas.map((m) => ({ valor: m.id, texto: m.codigo }))]}
          errores={estado.errores?.manzana_id}
        />
        <Campo
          etiqueta="Área (m²)"
          nombre="area_m2"
          inputMode="decimal"
          required
          placeholder="300"
          value={area}
          onChange={(e) => setArea(e.target.value)}
          errores={estado.errores?.area_m2}
        />
        <Campo
          etiqueta="Precio por m² (USD)"
          nombre="precio_m2"
          inputMode="decimal"
          required
          placeholder="200"
          value={precio}
          onChange={(e) => setPrecio(e.target.value)}
          errores={estado.errores?.precio_m2}
        />
      </div>
      <p className="rounded-lg bg-slate-100 px-3 py-2 text-sm">
        Precio total: <strong className="tabular-nums">{formatoUSD(total)}</strong>
        <span className="block text-xs text-slate-500">La base de datos lo calcula y guarda automáticamente.</span>
      </p>
      <div className="flex flex-wrap gap-2">
        <BotonEnviar>{esNuevo ? "Crear lote" : "Guardar cambios"}</BotonEnviar>
        {esNuevo && (
          <button
            type="submit"
            name="otro"
            value="1"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
          >
            Crear y cargar otro
          </button>
        )}
      </div>
    </form>
  );
}
