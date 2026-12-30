"use client";

import { useFormStatus } from "react-dom";
import { Boton } from "./boton";

/** Botón de envío que se desactiva y cambia de texto mientras el formulario se procesa. */
export function BotonEnviar({
  children,
  pendiente = "Guardando…",
  variante,
  className,
}: {
  children: React.ReactNode;
  pendiente?: string;
  variante?: "primario" | "secundario" | "peligro" | "fantasma";
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <Boton type="submit" disabled={pending} variante={variante} className={className}>
      {pending ? pendiente : children}
    </Boton>
  );
}
