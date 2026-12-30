"use client";

import Link from "next/link";

/** Si una página o acción del panel falla, se muestra esto en lugar de una pantalla en blanco. */
export default function ErrorPanel({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-red-200 bg-white p-6 text-center">
      <h1 className="text-lg font-semibold">Algo salió mal</h1>
      <p className="mt-2 text-sm text-slate-600">{error.message || "Ocurrió un error inesperado."}</p>
      <div className="mt-4 flex justify-center gap-3 text-sm">
        <button onClick={reset} className="rounded-lg bg-marca-600 px-4 py-2 font-medium text-white hover:bg-marca-700">
          Intentar de nuevo
        </button>
        <Link href="/" className="rounded-lg border border-slate-300 px-4 py-2 hover:bg-slate-50">
          Ir al inicio
        </Link>
      </div>
    </div>
  );
}
