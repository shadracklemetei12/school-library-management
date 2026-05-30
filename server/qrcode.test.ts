import { describe, it, expect } from "vitest";
import {
  generateBookQRCode,
  generateBookBarcode,
  parseBookQRCode,
  isValidBarcode,
} from "./qrcode";

describe("QR Code Utilities", () => {
  describe("generateBookQRCode", () => {
    it("should generate valid QR code data", () => {
      const qrData = generateBookQRCode(123, "978-0-123456-78-9");
      expect(qrData).toContain("BOOK|123|978-0-123456-78-9|");
    });

    it("should include timestamp in QR code", () => {
      const before = Date.now();
      const qrData = generateBookQRCode(1, "123");
      const after = Date.now();

      const parts = qrData.split("|");
      const timestamp = parseInt(parts[3], 10);

      expect(timestamp).toBeGreaterThanOrEqual(before);
      expect(timestamp).toBeLessThanOrEqual(after);
    });
  });

  describe("generateBookBarcode", () => {
    it("should use ISBN as barcode when available", () => {
      const barcode = generateBookBarcode(1, "978-0-123456-78-9");
      expect(barcode).toBe("978-0-123456-78-9");
    });

    it("should generate library barcode when ISBN not available", () => {
      const barcode = generateBookBarcode(42, "");
      expect(barcode).toBe("LIB00000042");
    });

    it("should pad book ID correctly", () => {
      const barcode = generateBookBarcode(1, "");
      expect(barcode).toBe("LIB00000001");
    });
  });

  describe("parseBookQRCode", () => {
    it("should parse valid QR code data", () => {
      const qrData = "BOOK|123|978-0-123456-78-9|1234567890";
      const parsed = parseBookQRCode(qrData);

      expect(parsed).toEqual({
        bookId: 123,
        isbn: "978-0-123456-78-9",
        timestamp: 1234567890,
      });
    });

    it("should return null for invalid QR code data", () => {
      expect(parseBookQRCode("INVALID")).toBeNull();
      expect(parseBookQRCode("BOOK|123")).toBeNull();
      expect(parseBookQRCode("")).toBeNull();
    });

    it("should handle round-trip encoding/decoding", () => {
      const bookId = 456;
      const isbn = "978-0-987654-32-1";
      const qrData = generateBookQRCode(bookId, isbn);
      const parsed = parseBookQRCode(qrData);

      expect(parsed?.bookId).toBe(bookId);
      expect(parsed?.isbn).toBe(isbn);
    });
  });

  describe("isValidBarcode", () => {
    it("should validate library barcodes", () => {
      expect(isValidBarcode("LIB00000001")).toBe(true);
      expect(isValidBarcode("LIB12345678")).toBe(true);
    });

    it("should reject invalid library barcodes", () => {
      expect(isValidBarcode("LIB123")).toBe(false);
      expect(isValidBarcode("LIB123456789")).toBe(false);
    });

    it("should validate ISBN-10", () => {
      expect(isValidBarcode("0123456789")).toBe(true);
    });

    it("should validate ISBN-13", () => {
      expect(isValidBarcode("9780123456789")).toBe(true);
    });

    it("should reject invalid ISBNs", () => {
      expect(isValidBarcode("123")).toBe(false);
      expect(isValidBarcode("12345678901234")).toBe(false);
      expect(isValidBarcode("ABC123456789")).toBe(false);
    });
  });
});
