import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { AuthProvider } from './auth/AuthContext';
import ProtectedRoute from './auth/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';
import LoginPage from './auth/LoginPage';
import DashboardLayout from './layouts/DashboardLayout';
import Dashboard from './pages/Dashboard';
import WorkOrders from './pages/WorkOrders';
import WorkOrderDetail from './pages/WorkOrderDetail';
import Assets from './pages/Assets';
import Procurement from './pages/Procurement';
import Inventory from './pages/Inventory';
import Contracts from './pages/Contracts';
import Notifications from './pages/Notifications';
import Settings from './pages/Settings';
import WorkRequests from './pages/WorkRequests';
import WorkRequestDetail from './pages/WorkRequestDetail';
import ReviewQueue from './pages/ReviewQueue';
import ApprovalQueue from './pages/ApprovalQueue';
import ApprovalMatrix from './pages/ApprovalMatrix';
import FinanceQueue from './pages/FinanceQueue';
import ProcurementQueue from './pages/ProcurementQueue';
import FinanceDashboard from './pages/finance/Dashboard';
import FinanceInvoices from './pages/finance/Invoices';
import FinanceAccounts from './pages/finance/Accounts';
import FinanceJournals from './pages/finance/Journals';
import FinanceReports from './pages/finance/Reports';
import FinanceTaxCenter from './pages/finance/TaxCenter';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30000, refetchOnWindowFocus: false } },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
              <Route index element={<ErrorBoundary><Dashboard /></ErrorBoundary>} />
              <Route path="work-requests" element={<ErrorBoundary><WorkRequests /></ErrorBoundary>} />
              <Route path="work-requests/:id" element={<ErrorBoundary><WorkRequestDetail /></ErrorBoundary>} />
              <Route path="review-queue" element={<ErrorBoundary><ReviewQueue /></ErrorBoundary>} />
              <Route path="approval-queue" element={<ErrorBoundary><ApprovalQueue /></ErrorBoundary>} />
              <Route path="approval-matrix" element={<ErrorBoundary><ApprovalMatrix /></ErrorBoundary>} />
              <Route path="finance-queue" element={<ErrorBoundary><FinanceQueue /></ErrorBoundary>} />
              <Route path="procurement-queue" element={<ErrorBoundary><ProcurementQueue /></ErrorBoundary>} />
              <Route path="work-orders" element={<ErrorBoundary><WorkOrders /></ErrorBoundary>} />
              <Route path="work-orders/:id" element={<ErrorBoundary><WorkOrderDetail /></ErrorBoundary>} />
              <Route path="assets" element={<ErrorBoundary><Assets /></ErrorBoundary>} />
              <Route path="procurement" element={<ErrorBoundary><Procurement /></ErrorBoundary>} />
              <Route path="inventory" element={<ErrorBoundary><Inventory /></ErrorBoundary>} />
              <Route path="contracts" element={<ErrorBoundary><Contracts /></ErrorBoundary>} />
              <Route path="notifications" element={<ErrorBoundary><Notifications /></ErrorBoundary>} />
              <Route path="settings" element={<ErrorBoundary><Settings /></ErrorBoundary>} />
              <Route path="finance" element={<ErrorBoundary><FinanceDashboard /></ErrorBoundary>} />
              <Route path="finance/invoices" element={<ErrorBoundary><FinanceInvoices /></ErrorBoundary>} />
              <Route path="finance/accounts" element={<ErrorBoundary><FinanceAccounts /></ErrorBoundary>} />
              <Route path="finance/journals" element={<ErrorBoundary><FinanceJournals /></ErrorBoundary>} />
              <Route path="finance/reports" element={<ErrorBoundary><FinanceReports /></ErrorBoundary>} />
              <Route path="finance/tax" element={<ErrorBoundary><FinanceTaxCenter /></ErrorBoundary>} />
            </Route>
          </Routes>
          <Toaster
            position="top-right"
            richColors
            closeButton
            toastOptions={{
              duration: 4000,
              style: { fontSize: '0.875rem' },
            }}
          />
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}
