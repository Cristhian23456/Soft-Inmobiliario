import { describe, expect, it } from "vitest";
import { formatoUSD, tiempoRestante } from "./formato";

const ahora = Date.parse("2026-12-29T12:00:00Z");
const en = (min: number) => new Date(ahora + min * 60_000).toISOString();

describe("tiempoRestante", () => {
  it("minutos, horas y días", () => {
    expect(tiempoRestante(en(30), ahora)).toBe("vence en 30 min");
    expect(tiempoRestante(en(5 * 60), ahora)).toBe("vence en 5 h");
    expect(tiempoRestante(en(72 * 60), ahora)).toBe("vence en 3 días");
  });
  it("vencido y vacío", () => {
    expect(tiempoRestante(en(-1), ahora)).toBe("vencido");
    expect(tiempoRestante(null, ahora)).toBe("");
  });
});

describe("formatoUSD", () => {
  it("formatea dólares", () => {
    expect(formatoUSD(60000).replace(/\s/g, " ")).toMatch(/60\.000,00/);
    expect(formatoUSD(null)).toBe("—");
  });
});
