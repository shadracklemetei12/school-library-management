/**
 * QR Code generation utility for books
 * Generates QR codes that encode book information for quick scanning
 */

/**
 * Generate QR code data for a book
 * Returns a string that can be encoded as QR code
 */
export function generateBookQRCode(bookId: number, isbn: string): string {
  // Format: BOOK|{bookId}|{isbn}|{timestamp}
  // This creates a unique QR code that identifies the book and borrowing transaction
  const timestamp = Date.now();
  return `BOOK|${bookId}|${isbn}|${timestamp}`;
}

/**
 * Generate barcode data for a book
 * Returns a string that can be encoded as barcode
 */
export function generateBookBarcode(bookId: number, isbn: string): string {
  // Use ISBN as primary barcode, with book ID as fallback
  if (isbn && isbn.length > 0) {
    return isbn;
  }
  // If no ISBN, create a barcode from book ID
  return `LIB${String(bookId).padStart(8, "0")}`;
}

/**
 * Parse QR code data to extract book information
 */
export function parseBookQRCode(qrData: string): {
  bookId: number;
  isbn: string;
  timestamp: number;
} | null {
  try {
    const parts = qrData.split("|");
    if (parts.length < 4 || parts[0] !== "BOOK") {
      return null;
    }

    return {
      bookId: parseInt(parts[1], 10),
      isbn: parts[2],
      timestamp: parseInt(parts[3], 10),
    };
  } catch {
    return null;
  }
}

/**
 * Validate a barcode format
 */
export function isValidBarcode(barcode: string): boolean {
  // Check if it's a valid ISBN or library barcode
  if (barcode.startsWith("LIB")) {
    return barcode.length === 11; // LIB + 8 digits
  }
  // Basic ISBN validation (10 or 13 digits)
  return /^\d{10}(\d{3})?$/.test(barcode);
}
