import { describe, expect, it } from "vitest";
import { esquemaLote, esquemaProyecto } from "./schemas";

const lote = (datos: Record<string, string>) =>
  esquemaLote.safeParse({ codigo: "L-01", manzana_id: "", area_m2: "300", precio_m2: "200", ...datos });

describe("esquemaLote", () => {
  it("acepta números con punto o coma decimal", () => {
    expect(lote({ area_m2: "300.5" }).data?.area_m2).toBe(300.5);
    expect(lote({ area_m2: "300,5" }).data?.area_m2).toBe(300.5);
    expect(lote({ precio_m2: "1.234,50" }).data?.precio_m2).toBe(1234.5);
  });

  it("convierte la manzana vacía en null", () => {
    expect(lote({}).data?.manzana_id).toBeNull();
  });

  it("rechaza área cero, precio negativo y texto", () => {
    expect(lote({ area_m2: "0" }).success).toBe(false);
    expect(lote({ precio_m2: "-1" }).success).toBe(false);
    expect(lote({ area_m2: "abc" }).success).toBe(false);
    expect(lote({ area_m2: "" }).success).toBe(false);
  });
});

describe("esquemaProyecto", () => {
  it("el área total es opcional", () => {
    const r = esquemaProyecto.safeParse({ nombre: "Los Pinos", descripcion: "", area_total_m2: "" });
    expect(r.success).toBe(true);
    expect(r.data?.area_total_m2).toBeUndefined();
    expect(r.data?.descripcion).toBeUndefined();
  });

  it("valida el área si se escribe", () => {
    expect(esquemaProyecto.safeParse({ nombre: "X Y", area_total_m2: "30.000" }).data?.area_total_m2).toBe(30000);
    expect(esquemaProyecto.safeParse({ nombre: "X Y", area_total_m2: "-5" }).success).toBe(false);
  });
});
