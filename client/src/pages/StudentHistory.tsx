import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BookOpen, ArrowLeft, Loader2, Download } from "lucide-react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";

export default function StudentHistory() {
  const { user } = useAuth();
  const [, navigate] = useLocation();

  const { data: borrows, isLoading } = trpc.borrows.list.useQuery();

  const handleExport = () => {
    // Generate CSV and download
    const csv = [
      ["Book ID", "Borrowed Date", "Due Date", "Returned Date", "Status"],
      ...(borrows?.map((b: any) => [
        b.bookId,
        new Date(b.borrowDate).toLocaleDateString(),
        new Date(b.dueDate).toLocaleDateString(),
        b.returnedDate ? new Date(b.returnedDate).toLocaleDateString() : "N/A",
        b.status,
      ]) || []),
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `borrowing-history-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate("/student/dashboard")}
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <BookOpen className="w-8 h-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900">Borrowing History</h1>
          </div>
          <Button
            onClick={handleExport}
            variant="outline"
            disabled={!borrows || borrows.length === 0}
          >
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : borrows && borrows.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                    Book ID
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                    Borrowed Date
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                    Due Date
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                    Returned Date
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                    Days Borrowed
                  </th>
                </tr>
              </thead>
              <tbody>
                {borrows.map((borrow: any) => {
                  const borrowDate = new Date(borrow.borrowDate);
                  const returnDate = borrow.returnedDate
                    ? new Date(borrow.returnedDate)
                    : new Date();
                  const daysBorrowed = Math.floor(
                    (returnDate.getTime() - borrowDate.getTime()) /
                      (1000 * 60 * 60 * 24)
                  );

                  return (
                    <tr
                      key={borrow.id}
                      className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-6 py-4 text-sm text-gray-900 font-medium">
                        {borrow.bookId}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {borrowDate.toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {new Date(borrow.dueDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {borrow.returnedDate
                          ? new Date(borrow.returnedDate).toLocaleDateString()
                          : "Not returned"}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                            borrow.status === "returned"
                              ? "bg-green-100 text-green-800"
                              : borrow.status === "overdue"
                              ? "bg-red-100 text-red-800"
                              : "bg-blue-100 text-blue-800"
                          }`}
                        >
                          {borrow.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {daysBorrowed} days
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <Card className="p-12 text-center">
            <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600">No borrowing history yet</p>
          </Card>
        )}
      </main>
    </div>
  );
}
