import Link from "next/link";

export default function NoEncontrado() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 px-4 text-center">
      <p className="text-5xl font-bold text-slate-300">404</p>
      <h1 className="text-lg font-semibold">No encontramos esta página</h1>
      <p className="text-sm text-slate-500">No existe o no tienes acceso a ella.</p>
      <Link href="/" className="text-sm font-medium text-marca-600 hover:underline">
        Volver al inicio
      </Link>
    </main>
  );
}
