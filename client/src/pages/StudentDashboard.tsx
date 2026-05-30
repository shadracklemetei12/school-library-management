import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BookOpen, Clock, AlertCircle, Plus } from "lucide-react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Loader2 } from "lucide-react";

export default function StudentDashboard() {
  const { user, logout } = useAuth();
  const [, navigate] = useLocation();

  const { data: activeBorrows, isLoading: borrowsLoading } = trpc.borrows.getActive.useQuery();
  const { data: pendingFines } = trpc.fines.getPending.useQuery();
  const { data: reservations } = trpc.reservations.list.useQuery();

  const activeBorrowCount = activeBorrows?.length || 0;
  const pendingFineCount = pendingFines?.length || 0;
  const reservationCount = reservations?.length || 0;

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BookOpen className="w-8 h-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900">My Library</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">{user?.name}</span>
            <Button variant="outline" size="sm" onClick={handleLogout}>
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
          <p className="text-gray-600">Here's your library overview</p>
        </div>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <Card className="p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm mb-1">Active Borrows</p>
                <p className="text-4xl font-bold text-blue-600">{borrowsLoading ? "..." : activeBorrowCount}</p>
              </div>
              <BookOpen className="w-12 h-12 text-blue-100" />
            </div>
          </Card>

          <Card className="p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm mb-1">Pending Fines</p>
                <p className="text-4xl font-bold text-orange-600">{pendingFineCount}</p>
              </div>
              <AlertCircle className="w-12 h-12 text-orange-100" />
            </div>
          </Card>

          <Card className="p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm mb-1">Reservations</p>
                <p className="text-4xl font-bold text-indigo-600">{reservationCount}</p>
              </div>
              <Clock className="w-12 h-12 text-indigo-100" />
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
              onClick={() => navigate("/student/borrowing")}
            >
              <Plus className="w-5 h-5 mr-2" />
              Browse & Borrow
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate("/student/reservations")}
            >
              <Clock className="w-5 h-5 mr-2" />
              My Reservations
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate("/student/profile")}
            >
              <BookOpen className="w-5 h-5 mr-2" />
              My Profile
            </Button>
          </div>
        </div>

        {/* Active Borrows Section */}
        <div>
          <h3 className="text-xl font-bold text-gray-900 mb-6">Currently Borrowed</h3>
          {borrowsLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : activeBorrows && activeBorrows.length > 0 ? (
            <div className="space-y-4">
              {activeBorrows.map((borrow: any) => (
                <Card key={borrow.id} className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-gray-900">Book ID: {borrow.bookId}</h4>
                      <p className="text-sm text-gray-600 mt-1">
                        Due: {new Date(borrow.dueDate).toLocaleDateString()}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      borrow.status === 'overdue'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-green-100 text-green-800'
                    }`}>
                      {borrow.status}
                    </span>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="p-12 text-center">
              <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600">No active borrows. Start exploring our catalog!</p>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
