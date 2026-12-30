import { describe, expect, it } from "vitest";
import { parsearNumero } from "./numeros";

describe("parsearNumero", () => {
  it.each([
    ["300", 300],
    ["300.5", 300.5],
    ["300.50", 300.5],
    ["300,5", 300.5],
    ["1.234,50", 1234.5],
    ["30.000", 30000],
    ["1.500", 1500],
    ["1.234.567", 1234567],
    ["$ 200", 200],
    ["-5", -5],
  ])("%s → %d", (texto, esperado) => {
    expect(parsearNumero(texto)).toBe(esperado);
  });

  it.each(["", "abc", "1,2,3", "12a"])("'%s' no es número", (texto) => {
    expect(parsearNumero(texto)).toBeNaN();
  });
});
