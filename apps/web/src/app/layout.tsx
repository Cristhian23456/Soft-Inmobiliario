import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Soft-Inmobiliario", template: "%s · Soft-Inmobiliario" },
  description: "Gestión de lotes, clientes y cobranza para inmobiliarias de Loja",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full bg-slate-50 text-slate-900">{children}</body>
    </html>
  );
}
