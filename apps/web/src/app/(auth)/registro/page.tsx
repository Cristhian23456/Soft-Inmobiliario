import type { Metadata } from "next";
import { FormularioRegistro } from "@/modules/auth/components/formulario-registro";

export const metadata: Metadata = { title: "Crear cuenta" };

export default function RegistroPage() {
  return (
    <>
      <h1 className="mb-4 text-lg font-semibold">Crear cuenta</h1>
      <FormularioRegistro />
    </>
  );
}
