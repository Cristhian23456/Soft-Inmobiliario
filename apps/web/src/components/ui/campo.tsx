import type { InputHTMLAttributes } from "react";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  etiqueta: string;
  nombre: string;
  errores?: string[];
  ayuda?: string;
};

/** Campo de formulario con etiqueta, ayuda y errores de validación. */
export function Campo({ etiqueta, nombre, errores, ayuda, className, ...props }: Props) {
  const idError = errores?.length ? `${nombre}-error` : undefined;
  return (
    <div className="space-y-1">
      <label htmlFor={nombre} className="block text-sm font-medium text-slate-700">
        {etiqueta}
      </label>
      <input
        id={nombre}
        name={nombre}
        aria-invalid={Boolean(errores?.length)}
        aria-describedby={idError}
        className={`block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm outline-none focus:border-marca-500 focus:ring-2 focus:ring-marca-100 aria-invalid:border-red-500 ${className ?? ""}`}
        {...props}
      />
      {ayuda && !errores?.length && <p className="text-xs text-slate-500">{ayuda}</p>}
      {errores?.map((e) => (
        <p key={e} id={idError} className="text-xs text-red-600">
          {e}
        </p>
      ))}
    </div>
  );
}
