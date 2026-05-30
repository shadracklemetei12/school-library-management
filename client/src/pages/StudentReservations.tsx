import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BookOpen, ArrowLeft, Loader2, X } from "lucide-react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function StudentReservations() {
  const { user } = useAuth();
  const [, navigate] = useLocation();

  const { data: reservations, isLoading } = trpc.reservations.list.useQuery();

  const cancelReservation = trpc.reservations.cancel.useMutation({
    onSuccess: () => {
      toast.success("Reservation cancelled successfully");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to cancel reservation");
    },
  });

  const handleCancel = (reservationId: number) => {
    cancelReservation.mutate({ reservationId });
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
            <h1 className="text-2xl font-bold text-gray-900">My Reservations</h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : reservations && reservations.length > 0 ? (
          <div className="space-y-4">
            {reservations.map((reservation: any) => (
              <Card key={reservation.id} className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 mb-2">
                      Book ID: {reservation.bookId}
                    </h3>
                    <div className="grid grid-cols-3 gap-4 text-sm text-gray-600">
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Queue Position</p>
                        <p className="font-medium text-gray-900">#{reservation.queuePosition}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Status</p>
                        <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                          reservation.status === 'ready'
                            ? 'bg-green-100 text-green-800'
                            : reservation.status === 'pending'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {reservation.status}
                        </span>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Expires</p>
                        <p className="font-medium text-gray-900">
                          {new Date(reservation.expiryDate).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleCancel(reservation.id)}
                    disabled={cancelReservation.isPending}
                  >
                    <X className="w-4 h-4 mr-2" />
                    Cancel
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600 mb-4">No reservations yet</p>
            <Button
              onClick={() => navigate("/student/borrowing")}
              className="bg-gradient-to-r from-blue-600 to-indigo-600"
            >
              Browse Books
            </Button>
          </Card>
        )}
      </main>
    </div>
  );
}
