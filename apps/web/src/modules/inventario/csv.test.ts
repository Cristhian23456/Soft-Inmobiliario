import { describe, expect, it } from "vitest";
import { validarFilasCsv } from "./csv";

describe("validarFilasCsv", () => {
  it("acepta encabezados con tildes y alias, y números de Ecuador", () => {
    const { filas, errores } = validarFilasCsv([
      { Lote: "1", Manzana: "A", "Área (m²)": "300", "Precio por m²": "200" },
      { Lote: "2", Manzana: "A", "Área (m²)": "280,5", "Precio por m²": "1.200" },
    ]);
    expect(errores).toEqual([]);
    expect(filas).toEqual([
      { fila: 2, codigo: "1", manzana: "A", area_m2: 300, precio_m2: 200 },
      { fila: 3, codigo: "2", manzana: "A", area_m2: 280.5, precio_m2: 1200 },
    ]);
  });

  it("permite el mismo código en manzanas distintas, pero no repetido en la misma", () => {
    const { errores } = validarFilasCsv([
      { codigo: "1", manzana: "A", area_m2: "300", precio_m2: "200" },
      { codigo: "1", manzana: "B", area_m2: "300", precio_m2: "200" },
      { codigo: "1", manzana: "a", area_m2: "300", precio_m2: "200" },
    ]);
    expect(errores).toEqual([{ fila: 4, mensaje: "repetido (igual que la fila 2)" }]);
  });

  it("reporta errores por fila", () => {
    const { filas, errores } = validarFilasCsv([
      { codigo: "", area_m2: "0", precio_m2: "-1" },
      { codigo: "5", area_m2: "abc", precio_m2: "10" },
    ]);
    expect(filas).toEqual([]);
    expect(errores).toEqual([
      { fila: 2, mensaje: "falta el código, área inválida, precio inválido" },
      { fila: 3, mensaje: "área inválida" },
    ]);
  });

  it("exige las columnas obligatorias", () => {
    const { errores } = validarFilasCsv([{ codigo: "1", manzana: "A" }]);
    expect(errores[0].mensaje).toContain("Faltan columnas: area_m2, precio_m2");
  });
});
