"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import Papa from "papaparse";
import { Alerta } from "@/components/ui/alerta";
import { Boton } from "@/components/ui/boton";
import { formatoM2, formatoUSD } from "@/lib/formato";
import { validarFilasCsv, type ErrorFila, type FilaImportar } from "../csv";
import { importarLotes } from "../actions";

type Lectura = { nombre: string; filas: FilaImportar[]; errores: ErrorFila[] };

export function ImportadorLotes({ proyectoId, volverA }: { proyectoId: string; volverA: string }) {
  const [lectura, setLectura] = useState<Lectura | null>(null);
  const [resultado, setResultado] = useState<{ error?: string; importados?: number } | null>(null);
  const [pendiente, iniciar] = useTransition();

  function leer(archivo: File) {
    setResultado(null);
    Papa.parse<Record<string, string>>(archivo, {
      header: true,
      skipEmptyLines: "greedy",
      // Detecta coma o punto y coma (Excel en español guarda con ";").
      delimitersToGuess: [",", ";", "\t"],
      complete: (r) => setLectura({ nombre: archivo.name, ...validarFilasCsv(r.data) }),
      error: (e) => setLectura({ nombre: archivo.name, filas: [], errores: [{ fila: 1, mensaje: e.message }] }),
    });
  }

  function importar() {
    if (!lectura) return;
    iniciar(async () => {
      const r = await importarLotes(proyectoId, lectura.filas);
      setResultado(r);
      if (r.importados) setLectura(null);
    });
  }

  return (
    <div className="max-w-4xl space-y-5">
      <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm">
        <p>
          Columnas: <code>codigo</code>, <code>manzana</code> (opcional), <code>area_m2</code>, <code>precio_m2</code>. Se
          aceptan comas o puntos decimales y archivos guardados desde Excel.
        </p>
        <a href="/plantilla-lotes.csv" download className="mt-2 inline-block font-medium text-marca-600 hover:underline">
          Descargar plantilla CSV
        </a>
      </div>

      <label className="block">
        <span className="text-sm font-medium text-slate-700">Archivo CSV</span>
        <input
          type="file"
          accept=".csv,text/csv"
          onChange={(e) => e.target.files?.[0] && leer(e.target.files[0])}
          className="mt-1 block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-marca-50 file:px-4 file:py-2 file:text-marca-700"
        />
      </label>

      {resultado?.error && <Alerta tipo="error">{resultado.error}</Alerta>}
      {resultado?.importados != null && (
        <Alerta tipo="exito">
          Se importaron {resultado.importados} lotes.{" "}
          <Link href={volverA} className="font-medium underline">
            Ver el proyecto
          </Link>
        </Alerta>
      )}

      {lectura && (
        <section className="space-y-3">
          <p className="text-sm">
            <strong>{lectura.nombre}</strong>: {lectura.filas.length} lotes válidos
            {lectura.errores.length > 0 && <span className="text-red-600">, {lectura.errores.length} con errores</span>}.
          </p>

          {lectura.errores.length > 0 && (
            <Alerta tipo="error">
              <p className="font-medium">Corrige estas filas en el archivo y vuelve a cargarlo:</p>
              <ul className="mt-1 list-disc pl-5">
                {lectura.errores.slice(0, 50).map((e) => (
                  <li key={e.fila}>
                    Fila {e.fila}: {e.mensaje}
                  </li>
                ))}
              </ul>
              {lectura.errores.length > 50 && <p>…y {lectura.errores.length - 50} más.</p>}
            </Alerta>
          )}

          {lectura.filas.length > 0 && (
            <div className="max-h-96 overflow-auto rounded-xl border border-slate-200 bg-white">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-slate-50 text-left text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-3 py-2">Fila</th>
                    <th className="px-3 py-2">Manzana</th>
                    <th className="px-3 py-2">Lote</th>
                    <th className="px-3 py-2 text-right">Área</th>
                    <th className="px-3 py-2 text-right">Precio/m²</th>
                    <th className="px-3 py-2 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {lectura.filas.slice(0, 200).map((f) => (
                    <tr key={f.fila}>
                      <td className="px-3 py-1.5 text-slate-500">{f.fila}</td>
                      <td className="px-3 py-1.5">{f.manzana || "—"}</td>
                      <td className="px-3 py-1.5 font-medium">{f.codigo}</td>
                      <td className="px-3 py-1.5 text-right tabular-nums">{formatoM2(f.area_m2)}</td>
                      <td className="px-3 py-1.5 text-right tabular-nums">{formatoUSD(f.precio_m2)}</td>
                      <td className="px-3 py-1.5 text-right tabular-nums">{formatoUSD(f.area_m2 * f.precio_m2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {lectura.filas.length > 200 && (
                <p className="p-2 text-center text-xs text-slate-500">Vista previa de las primeras 200 filas.</p>
              )}
            </div>
          )}

          <Boton onClick={importar} disabled={pendiente || lectura.errores.length > 0 || lectura.filas.length === 0}>
            {pendiente ? "Importando…" : `Importar ${lectura.filas.length} lotes`}
          </Boton>
          <p className="text-xs text-slate-500">
            Es todo o nada: si una fila falla en la base (por ejemplo, un lote que ya existe), no se guarda ninguna.
          </p>
        </section>
      )}
    </div>
  );
}
