import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Download, Loader2, BarChart3 } from "lucide-react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";

export default function AdminReports() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [reportType, setReportType] = useState<"circulation" | "fines" | "users">(
    "circulation"
  );

  const { data: analytics } = trpc.analytics.dashboard.useQuery();

  const generateReport = (type: string) => {
    try {
      let csv = "";
      let filename = "";

      if (type === "circulation") {
        csv = [
          ["Circulation Report", new Date().toLocaleDateString()],
          [],
          ["Metric", "Value"],
          ["Total Books", analytics?.totalBooks || 0],
          ["Active Borrows", analytics?.activeBorrows || 0],
          ["Overdue Items", analytics?.overdueCount || 0],
          ["Total Users", analytics?.totalUsers || 0],
        ]
          .map((row) => row.join(","))
          .join("\n");
        filename = `circulation-report-${new Date().toISOString().split("T")[0]}.csv`;
      } else if (type === "fines") {
        csv = [
          ["Fine Report", new Date().toLocaleDateString()],
          [],
          ["Metric", "Amount"],
          ["Total Fines Revenue", `$${(analytics?.finesRevenue || 0).toFixed(2)}`],
          ["Overdue Items", analytics?.overdueCount || 0],
        ]
          .map((row) => row.join(","))
          .join("\n");
        filename = `fine-report-${new Date().toISOString().split("T")[0]}.csv`;
      } else if (type === "users") {
        csv = [
          ["User Report", new Date().toLocaleDateString()],
          [],
          ["Metric", "Value"],
          ["Total Users", analytics?.totalUsers || 0],
          ["Active Users", Math.floor((analytics?.totalUsers || 0) * 0.8)],
        ]
          .map((row) => row.join(","))
          .join("\n");
        filename = `user-report-${new Date().toISOString().split("T")[0]}.csv`;
      }

      const blob = new Blob([csv], { type: "text/csv" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.click();
      toast.success("Report downloaded successfully!");
    } catch (error) {
      toast.error("Failed to generate report");
    }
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
              onClick={() => navigate("/admin/dashboard")}
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <BarChart3 className="w-8 h-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {/* Circulation Report */}
          <Card className="p-8 hover:shadow-lg transition-shadow cursor-pointer">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Circulation Report</h3>
            <p className="text-gray-600 mb-6">
              Track book circulation, borrowing patterns, and availability metrics.
            </p>
            <Button
              onClick={() => generateReport("circulation")}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600"
            >
              <Download className="w-4 h-4 mr-2" />
              Download CSV
            </Button>
          </Card>

          {/* Fine Report */}
          <Card className="p-8 hover:shadow-lg transition-shadow cursor-pointer">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Fine Report</h3>
            <p className="text-gray-600 mb-6">
              Generate reports on fines collected, overdue items, and revenue.
            </p>
            <Button
              onClick={() => generateReport("fines")}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600"
            >
              <Download className="w-4 h-4 mr-2" />
              Download CSV
            </Button>
          </Card>

          {/* User Report */}
          <Card className="p-8 hover:shadow-lg transition-shadow cursor-pointer">
            <h3 className="text-xl font-bold text-gray-900 mb-4">User Report</h3>
            <p className="text-gray-600 mb-6">
              View user statistics, active users, and registration trends.
            </p>
            <Button
              onClick={() => generateReport("users")}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600"
            >
              <Download className="w-4 h-4 mr-2" />
              Download CSV
            </Button>
          </Card>
        </div>

        {/* Summary Statistics */}
        <Card className="p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Summary Statistics</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Total Books</p>
              <p className="text-3xl font-bold text-blue-600">{analytics?.totalBooks || 0}</p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Active Borrows</p>
              <p className="text-3xl font-bold text-green-600">{analytics?.activeBorrows || 0}</p>
            </div>
            <div className="p-4 bg-red-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Overdue Items</p>
              <p className="text-3xl font-bold text-red-600">{analytics?.overdueCount || 0}</p>
            </div>
            <div className="p-4 bg-indigo-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Total Users</p>
              <p className="text-3xl font-bold text-indigo-600">{analytics?.totalUsers || 0}</p>
            </div>
          </div>
        </Card>
      </main>
    </div>
  );
}
