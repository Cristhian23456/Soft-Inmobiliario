export function EtiquetaEtapa({ etapa }: { etapa: { nombre: string; es_ganada: boolean; es_perdida: boolean } | null }) {
  if (!etapa) return null;
  const clase = etapa.es_ganada
    ? "bg-emerald-100 text-emerald-800"
    : etapa.es_perdida
      ? "bg-slate-200 text-slate-600"
      : "bg-sky-100 text-sky-800";
  return <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${clase}`}>{etapa.nombre}</span>;
}
