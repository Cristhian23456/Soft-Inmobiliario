import { describe, expect, it } from "vitest";
import { enlaceWhatsApp, mensajeCompartirLote, mensajeParaCliente } from "./whatsapp";

const lote = { proyecto: "Los Pinos", codigo: "12", manzana: "A", area_m2: 300, precio_total: 60000 };
const sinEspeciales = (s: string) => s.replace(/\s/g, " ");

describe("whatsapp", () => {
  it("arma el enlace con número y texto codificado", () => {
    expect(enlaceWhatsApp("593991234567", "Hola ñandú & co")).toBe(
      "https://wa.me/593991234567?text=Hola%20%C3%B1and%C3%BA%20%26%20co",
    );
    expect(enlaceWhatsApp(null, "x")).toBe("https://wa.me/?text=x");
  });

  it("mensaje para cliente con lote", () => {
    const m = sinEspeciales(mensajeParaCliente({ cliente: "Juan", vendedor: "Ana", empresa: "Inmo Loja", lote }));
    expect(m).toMatch(/^Hola Juan, le saluda Ana de Inmo Loja\. Le comparto la información del lote 12 de la manzana A del proyecto Los Pinos: 300 m², precio total \$ ?60\.000,00\.$/);
    expect(mensajeParaCliente({ cliente: "Juan", empresa: "Inmo Loja" })).toBe("Hola Juan, le saludamos de Inmo Loja.");
  });

  it("mensaje para compartir un lote", () => {
    expect(sinEspeciales(mensajeCompartirLote({ empresa: "Inmo Loja", lote: { ...lote, manzana: null } }))).toContain(
      "Lote 12 del proyecto Los Pinos",
    );
  });
});
