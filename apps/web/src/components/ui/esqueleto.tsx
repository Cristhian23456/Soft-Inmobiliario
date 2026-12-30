/** Bloques grises animados mientras llega el contenido. */
export function Esqueleto({ filas = 4 }: { filas?: number }) {
  return (
    <div className="animate-pulse space-y-3" aria-busy="true" aria-label="Cargando">
      <div className="h-7 w-48 rounded bg-slate-200" />
      {Array.from({ length: filas }, (_, i) => (
        <div key={i} className="h-12 rounded-lg bg-slate-200/70" />
      ))}
    </div>
  );
}
