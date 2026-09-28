import { describe, expect, it } from "vitest";
import {
  findGIFIByCode,
  findGIFIByExpenseType,
  getGIFICatalogue,
  isValidGIFICode,
} from "./gifi-rules";

describe("GIFI Rules", () => {
  it("returns the GIFI catalogue", () => {
    const catalogue = getGIFICatalogue();

    expect(catalogue.length).toBeGreaterThan(0);
  });

  it("finds advertising by GIFI code", () => {
    const result = findGIFIByCode("8521");

    expect(result).not.toBeNull();
    expect(result?.code).toBe("8521");
    expect(result?.description).toBe("Advertising");
  });

  it("finds office expenses by GIFI code", () => {
    const result = findGIFIByCode("8810");

    expect(result).not.toBeNull();
    expect(result?.description).toBe("Office expenses");
  });

  it("finds meals and entertainment by GIFI code", () => {
    const result = findGIFIByCode("8523");

    expect(result).not.toBeNull();
    expect(result?.description).toBe("Meals and entertainment");
  });

  it("finds travel expenses by GIFI code", () => {
    const result = findGIFIByCode("9200");

    expect(result).not.toBeNull();
    expect(result?.description).toBe("Travel expenses");
  });

  it("finds telephone and telecommunications by GIFI code", () => {
    const result = findGIFIByCode("9225");

    expect(result).not.toBeNull();
    expect(result?.description).toBe(
      "Telephone and telecommunications",
    );
  });

  it("returns null for an unknown GIFI code", () => {
    const result = findGIFIByCode("999999");

    expect(result).toBeNull();
  });

  it("finds GIFI codes by expense type", () => {
    const result = findGIFIByExpenseType("advertising");

    expect(result).toHaveLength(1);
    expect(result[0]?.code).toBe("8521");
  });

  it("matches expense types case-insensitively", () => {
    const result = findGIFIByExpenseType("MEALS");

    expect(result).toHaveLength(1);
    expect(result[0]?.code).toBe("8523");
  });

  it("finds office supplies separately from general office expenses", () => {
    const result = findGIFIByExpenseType("office supplies");

    expect(result).toHaveLength(1);
    expect(result[0]?.code).toBe("8811");
  });

  it("finds telephone expenses", () => {
    const result = findGIFIByExpenseType("telephone");

    expect(result).toHaveLength(1);
    expect(result[0]?.code).toBe("9225");
  });

  it("finds travel expenses", () => {
    const result = findGIFIByExpenseType("travel");

    expect(result).toHaveLength(1);
    expect(result[0]?.code).toBe("9200");
  });

  it("returns an empty array for an unknown expense type", () => {
    const result = findGIFIByExpenseType("spaceship fuel");

    expect(result).toEqual([]);
  });

  it("returns an empty array for blank expense type", () => {
    const result = findGIFIByExpenseType("   ");

    expect(result).toEqual([]);
  });

  it("validates a known GIFI code", () => {
    expect(isValidGIFICode("8521")).toBe(true);
  });

  it("rejects an unknown GIFI code", () => {
    expect(isValidGIFICode("999999")).toBe(false);
  });

  it("trims whitespace when looking up a code", () => {
    const result = findGIFIByCode(" 8521 ");

    expect(result?.code).toBe("8521");
  });
});