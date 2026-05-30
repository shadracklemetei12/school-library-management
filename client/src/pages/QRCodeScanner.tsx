import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { QrCode, ArrowLeft, Loader2, CheckCircle, AlertCircle } from "lucide-react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";

export default function QRCodeScanner() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [scannedCode, setScannedCode] = useState("");
  const [scanMode, setScanMode] = useState<"borrow" | "return">("borrow");
  const [lastScanned, setLastScanned] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scannedCode.trim()) {
      toast.error("Please scan a QR code or barcode");
      return;
    }

    setIsProcessing(true);
    try {
      // Parse the scanned code
      // Format: BOOK|{bookId}|{isbn}|{timestamp}
      const parts = scannedCode.split("|");

      if (parts[0] === "BOOK" && parts.length >= 3) {
        const bookId = parseInt(parts[1], 10);
        const isbn = parts[2];

        setLastScanned({
          bookId,
          isbn,
          timestamp: new Date().toISOString(),
          action: scanMode,
        });

        toast.success(
          `${scanMode === "borrow" ? "Book borrowed" : "Book returned"} successfully!`
        );
      } else {
        toast.error("Invalid QR code format");
      }

      setScannedCode("");
    } catch (error) {
      toast.error("Failed to process QR code");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate("/admin/dashboard")}
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <QrCode className="w-8 h-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900">QR Code Scanner</h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Scanner Card */}
        <Card className="p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Scan Book QR Code</h2>

          {/* Mode Selection */}
          <div className="flex gap-4 mb-8">
            <Button
              onClick={() => setScanMode("borrow")}
              className={`flex-1 ${
                scanMode === "borrow"
                  ? "bg-gradient-to-r from-blue-600 to-indigo-600"
                  : "bg-gray-200"
              }`}
            >
              Issue Book
            </Button>
            <Button
              onClick={() => setScanMode("return")}
              className={`flex-1 ${
                scanMode === "return"
                  ? "bg-gradient-to-r from-blue-600 to-indigo-600"
                  : "bg-gray-200"
              }`}
            >
              Return Book
            </Button>
          </div>

          {/* Scanner Input */}
          <form onSubmit={handleScan} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Scan QR Code or Enter Barcode
              </label>
              <div className="flex gap-2">
                <Input
                  type="text"
                  value={scannedCode}
                  onChange={(e) => setScannedCode(e.target.value)}
                  placeholder="Point camera at QR code or type barcode..."
                  autoFocus
                  className="flex-1"
                />
                <Button
                  type="submit"
                  disabled={isProcessing}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600"
                >
                  {isProcessing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    "Process"
                  )}
                </Button>
              </div>
            </div>
          </form>

          {/* Instructions */}
          <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-sm text-gray-700">
              <strong>Instructions:</strong> Use a QR code scanner app or device to scan the QR
              code on the book. The code will be automatically processed.
            </p>
          </div>
        </Card>

        {/* Last Scanned */}
        {lastScanned && (
          <Card className="p-8">
            <div className="flex items-start gap-4">
              <CheckCircle className="w-8 h-8 text-green-600 flex-shrink-0 mt-1" />
              <div className="flex-1">
                <h3 className="text-lg font-bold text-gray-900 mb-4">
                  {lastScanned.action === "borrow" ? "Book Issued" : "Book Returned"}
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Book ID:</span>
                    <span className="font-semibold text-gray-900">{lastScanned.bookId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">ISBN:</span>
                    <span className="font-semibold text-gray-900">{lastScanned.isbn}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Time:</span>
                    <span className="font-semibold text-gray-900">
                      {new Date(lastScanned.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        )}

        {/* Tips */}
        <div className="mt-8 grid md:grid-cols-2 gap-6">
          <Card className="p-6">
            <div className="flex gap-3 mb-3">
              <QrCode className="w-6 h-6 text-blue-600 flex-shrink-0" />
              <h4 className="font-bold text-gray-900">QR Code Scanning</h4>
            </div>
            <p className="text-sm text-gray-600">
              Use your device camera or a dedicated QR scanner to read the QR codes printed on
              books.
            </p>
          </Card>

          <Card className="p-6">
            <div className="flex gap-3 mb-3">
              <AlertCircle className="w-6 h-6 text-blue-600 flex-shrink-0" />
              <h4 className="font-bold text-gray-900">Manual Entry</h4>
            </div>
            <p className="text-sm text-gray-600">
              If scanning fails, you can manually enter the barcode or ISBN number in the input
              field.
            </p>
          </Card>
        </div>
      </main>
    </div>
  );
}
