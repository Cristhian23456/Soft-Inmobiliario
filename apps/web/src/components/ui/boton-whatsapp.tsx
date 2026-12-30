/** Enlace con estilo de botón que abre WhatsApp en una pestaña nueva. */
export function BotonWhatsApp({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
    >
      {children}
    </a>
  );
}
