import { describe, expect, it } from "vitest";
import {
  determineDocumentationTier,
  validateCRADocumentation,
} from "./documentation-rules";

describe("CRA Documentation Rules", () => {
  describe("determineDocumentationTier", () => {
    it("assigns amounts below $30 to Tier 1", () => {
      expect(determineDocumentationTier(29.99)).toBe(1);
    });

    it("assigns exactly $30 to Tier 2", () => {
      expect(determineDocumentationTier(30)).toBe(2);
    });

    it("assigns amounts below $150 to Tier 2", () => {
      expect(determineDocumentationTier(149.99)).toBe(2);
    });

    it("assigns exactly $150 to Tier 3", () => {
      expect(determineDocumentationTier(150)).toBe(3);
    });

    it("assigns larger amounts to Tier 3", () => {
      expect(determineDocumentationTier(1000)).toBe(3);
    });

    it("accepts zero as Tier 1", () => {
      expect(determineDocumentationTier(0)).toBe(1);
    });

    it("rejects negative amounts", () => {
      expect(() => determineDocumentationTier(-1)).toThrow(
        "totalAmount must be a finite non-negative number",
      );
    });

    it("rejects NaN", () => {
      expect(() => determineDocumentationTier(Number.NaN)).toThrow(
        "totalAmount must be a finite non-negative number",
      );
    });

    it("rejects Infinity", () => {
      expect(() =>
        determineDocumentationTier(Number.POSITIVE_INFINITY),
      ).toThrow("totalAmount must be a finite non-negative number");
    });
  });

  describe("validateCRADocumentation", () => {
    it("marks complete Tier 1 documentation as eligible", () => {
      const result = validateCRADocumentation({
        totalAmount: 29.99,
        receiptEvidence: true,
      });

      expect(result.tier).toBe(1);
      expect(result.status).toBe("eligible");
      expect(result.missingInformation).toEqual([]);
      expect(result.reasonCode).toBe(
        "DOCUMENTATION_TIER_1_SATISFIED",
      );
    });

    it("marks incomplete Tier 2 documentation for review", () => {
      const result = validateCRADocumentation({
        totalAmount: 100,
        vendorName: "Example Vendor",
      });

      expect(result.tier).toBe(2);
      expect(result.status).toBe("review");

      expect(result.missingInformation).toContain("Receipt date");
      expect(result.missingInformation).toContain(
        "Receipt or invoice number",
      );
      expect(result.missingInformation).toContain(
        "Subtotal or amount before tax",
      );
      expect(result.missingInformation).toContain("GST/HST amount");
      expect(result.missingInformation).toContain(
        "Evidence sufficient to determine the ITC amount",
      );
    });

    it("marks complete Tier 2 documentation as eligible", () => {
      const result = validateCRADocumentation({
        totalAmount: 100,
        vendorName: "Example Vendor",
        receiptDate: "2026-09-27",
        receiptNumber: "INV-1001",
        subtotal: 90,
        taxAmount: 10,
        receiptEvidence: true,
      });

      expect(result.tier).toBe(2);
      expect(result.status).toBe("eligible");
      expect(result.missingInformation).toEqual([]);
    });

    it("marks incomplete Tier 3 documentation for review", () => {
      const result = validateCRADocumentation({
        totalAmount: 150,
        vendorName: "Example Vendor",
        receiptDate: "2026-09-27",
        receiptNumber: "INV-150",
        subtotal: 135,
        taxAmount: 15,
        receiptEvidence: true,
      });

      expect(result.tier).toBe(3);
      expect(result.status).toBe("review");

      expect(result.missingInformation).toContain(
        "GST/HST registration number where required",
      );
    });

    it("marks complete Tier 3 documentation as eligible", () => {
      const result = validateCRADocumentation({
        totalAmount: 150,
        vendorName: "Example Vendor",
        receiptDate: "2026-09-27",
        receiptNumber: "INV-150",
        subtotal: 135,
        taxAmount: 15,
        gstHstNumber: "123456789RT0001",
        receiptEvidence: true,
      });

      expect(result.tier).toBe(3);
      expect(result.status).toBe("eligible");
      expect(result.missingInformation).toEqual([]);
    });

    it("treats whitespace-only strings as missing", () => {
      const result = validateCRADocumentation({
        totalAmount: 100,
        vendorName: "   ",
        receiptDate: "2026-09-27",
        receiptNumber: "INV-100",
        subtotal: 90,
        taxAmount: 10,
        receiptEvidence: true,
      });

      expect(result.status).toBe("review");
      expect(result.missingInformation).toContain(
        "Vendor or supplier name",
      );
    });

    it("rejects a negative total amount", () => {
      expect(() =>
        validateCRADocumentation({
          totalAmount: -10,
        }),
      ).toThrow("totalAmount must be a finite non-negative number");
    });
  });
});