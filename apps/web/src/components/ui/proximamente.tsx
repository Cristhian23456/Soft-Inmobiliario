export function Proximamente({ titulo, sprint }: { titulo: string; sprint: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
      <h1 className="text-lg font-semibold">{titulo}</h1>
      <p className="mt-1 text-sm text-slate-500">Esta sección llega en el {sprint}.</p>
    </div>
  );
}
