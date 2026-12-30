import type { Metadata } from "next";
import { FormularioLogin } from "@/modules/auth/components/formulario-login";

export const metadata: Metadata = { title: "Iniciar sesión" };

export default function LoginPage() {
  return (
    <>
      <h1 className="mb-4 text-lg font-semibold">Iniciar sesión</h1>
      <FormularioLogin />
    </>
  );
}
