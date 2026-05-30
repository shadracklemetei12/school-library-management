import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BarChart3, BookOpen, Users, AlertCircle, TrendingUp, LogOut, Settings } from "lucide-react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [, navigate] = useLocation();

  const { data: analytics, isLoading } = trpc.analytics.dashboard.useQuery();

  const handleLogout = async () => {
    await logout();
    navigate("/");
    toast.success("Logged out successfully");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BarChart3 className="w-8 h-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">{user?.name}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate("/admin/books")}
            >
              <BookOpen className="w-4 h-4 mr-2" />
              Manage Books
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Welcome Section */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome back, {user?.name}!</h2>
          <p className="text-gray-600">Here's your library management overview</p>
        </div>

        {/* Key Metrics Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {/* Total Books */}
          <Card className="p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm mb-1">Total Books</p>
                <p className="text-4xl font-bold text-blue-600">
                  {analytics?.totalBooks || 0}
                </p>
              </div>
              <BookOpen className="w-12 h-12 text-blue-100" />
            </div>
          </Card>

          {/* Active Borrows */}
          <Card className="p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm mb-1">Active Borrows</p>
                <p className="text-4xl font-bold text-green-600">
                  {analytics?.activeBorrows || 0}
                </p>
              </div>
              <TrendingUp className="w-12 h-12 text-green-100" />
            </div>
          </Card>

          {/* Overdue Items */}
          <Card className="p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm mb-1">Overdue Items</p>
                <p className="text-4xl font-bold text-red-600">
                  {analytics?.overdueCount || 0}
                </p>
              </div>
              <AlertCircle className="w-12 h-12 text-red-100" />
            </div>
          </Card>

          {/* Total Users */}
          <Card className="p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm mb-1">Total Users</p>
                <p className="text-4xl font-bold text-indigo-600">
                  {analytics?.totalUsers || 0}
                </p>
              </div>
              <Users className="w-12 h-12 text-indigo-100" />
            </div>
          </Card>
        </div>

        {/* Financial Metrics */}
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          <Card className="p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Fine Revenue</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Total Fines Revenue</span>
                <span className="text-2xl font-bold text-green-600">
                  ${(analytics?.finesRevenue || 0).toFixed(2)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Overdue Books</span>
                <span className="text-2xl font-bold text-orange-600">
                  {analytics?.overdueCount || 0}
                </span>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Circulation Stats</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Active Borrows</span>
                <span className="text-2xl font-bold text-blue-600">
                  {analytics?.activeBorrows || 0}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Total Users</span>
                <span className="text-2xl font-bold text-indigo-600">
                  {analytics?.totalUsers || 0}
                </span>
              </div>
            </div>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="mb-12">
          <h3 className="text-xl font-bold text-gray-900 mb-6">Quick Actions</h3>
          <div className="grid md:grid-cols-3 gap-4">
            <Button
              size="lg"
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
              onClick={() => navigate("/admin/books")}
            >
              <BookOpen className="w-5 h-5 mr-2" />
              Manage Books
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate("/admin/books")}
            >
              <Users className="w-5 h-5 mr-2" />
              Manage Users
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate("/admin/books")}
            >
              <BarChart3 className="w-5 h-5 mr-2" />
              View Reports
            </Button>
          </div>
        </div>

        {/* System Status */}
        <Card className="p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">System Status</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <span className="text-gray-700">Database Connection</span>
              <span className="inline-block w-3 h-3 bg-green-600 rounded-full"></span>
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <span className="text-gray-700">API Server</span>
              <span className="inline-block w-3 h-3 bg-green-600 rounded-full"></span>
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <span className="text-gray-700">File Storage</span>
              <span className="inline-block w-3 h-3 bg-green-600 rounded-full"></span>
            </div>
          </div>
        </Card>
      </main>
    </div>
  );
}
