import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { useAuth } from "./_core/hooks/useAuth";
import { Loader2 } from "lucide-react";
import Home from "./pages/Home";
import CatalogPage from "./pages/Catalog";
import BookDetailPage from "./pages/BookDetail";
import StudentDashboard from "./pages/StudentDashboard";
import StudentBorrowingPage from "./pages/StudentBorrowing";
import StudentReservationsPage from "./pages/StudentReservations";
import StudentProfilePage from "./pages/StudentProfile";
import StudentHistoryPage from "./pages/StudentHistory";
import StudentFeedbackPage from "./pages/StudentFeedback";
import AdminDashboard from "./pages/AdminDashboard";
import AdminBooksPage from "./pages/AdminBooks";
import QRCodeScannerPage from "./pages/QRCodeScanner";
import AdminReportsPage from "./pages/AdminReports";
import AdminUsersPage from "./pages/AdminUsers";

function Router() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <Switch>
      {/* Public routes */}
      <Route path="/" component={Home} />
      <Route path="/catalog" component={CatalogPage} />
      <Route path="/books/:id" component={BookDetailPage} />

      {/* Student routes */}
      {user?.role === 'user' && (
        <>
          <Route path="/student/dashboard" component={StudentDashboard} />
          <Route path="/student/borrowing" component={StudentBorrowingPage} />
          <Route path="/student/reservations" component={StudentReservationsPage} />
          <Route path="/student/profile" component={StudentProfilePage} />
          <Route path="/student/history" component={StudentHistoryPage} />
          <Route path="/student/feedback" component={StudentFeedbackPage} />
        </>
      )}

      {/* Admin routes */}
      {user?.role === 'admin' && (
        <>
          <Route path="/admin/dashboard" component={AdminDashboard} />
          <Route path="/admin/books" component={AdminBooksPage} />
          <Route path="/admin/scanner" component={QRCodeScannerPage} />
          <Route path="/admin/reports" component={AdminReportsPage} />
          <Route path="/admin/users" component={AdminUsersPage} />
        </>
      )}

      <Route path="/404" component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
