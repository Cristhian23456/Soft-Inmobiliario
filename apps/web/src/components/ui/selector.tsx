import type { SelectHTMLAttributes } from "react";

type Props = SelectHTMLAttributes<HTMLSelectElement> & {
  etiqueta: string;
  nombre: string;
  opciones: { valor: string; texto: string }[];
  errores?: string[];
};

export function Selector({ etiqueta, nombre, opciones, errores, className, ...props }: Props) {
  return (
    <div className="space-y-1">
      <label htmlFor={nombre} className="block text-sm font-medium text-slate-700">
        {etiqueta}
      </label>
      <select
        id={nombre}
        name={nombre}
        aria-invalid={Boolean(errores?.length)}
        className={`block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm outline-none focus:border-marca-500 focus:ring-2 focus:ring-marca-100 ${className ?? ""}`}
        {...props}
      >
        {opciones.map((o) => (
          <option key={o.valor} value={o.valor}>
            {o.texto}
          </option>
        ))}
      </select>
      {errores?.map((e) => (
        <p key={e} className="text-xs text-red-600">
          {e}
        </p>
      ))}
    </div>
  );
}
