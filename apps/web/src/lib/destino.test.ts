import { describe, expect, it } from "vitest";
import { destinoSeguro } from "./destino";

describe("destinoSeguro", () => {
  it("acepta rutas internas", () => {
    expect(destinoSeguro("/invitacion/abc")).toBe("/invitacion/abc");
  });
  it.each(["https://malo.com", "//malo.com", "/\\malo.com", "", null, 3])("rechaza %s", (v) => {
    expect(destinoSeguro(v)).toBeNull();
  });
});
