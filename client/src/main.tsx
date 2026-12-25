import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { RecoilRoot } from "recoil";
import "./index.css";
import App from "./App.tsx";
import Login from "./pages/login.tsx";
import { Toaster } from "react-hot-toast";
import StoreCreate from "./pages/StoreCreate";
import RequireAuth from "./components/guards/RequireAuth";
import { AuthProvider } from "./context/AuthContext";
import LoginGuard from "./components/guards/LoginGuard";
import RoleGuard from "./components/guards/RoleGuard";
import { DashboardLayout } from "./components/layout/DashboardLayout";
import { ChatbotWidget } from "./components/ChatbotWidget";
import SuppliersPage from "./pages/suppliers/SuppliersPage";
import SuperAdminDashboard from "./pages/SuperAdminDashboard";
import SupplierDashboard from "./pages/SupplierDashboard";
import StoreOwnerDashboard from "./pages/StoreOwnerDashboard";
import PaymentSuccess from "./pages/PaymentSuccess";
import PaymentFailure from "./pages/PaymentFailure";
import NotFound from "./pages/NotFound";
import { ErrorBoundary } from "./components/ErrorBoundary";
import RequireApi from "./components/RequireApi";

createRoot(document.getElementById("root")!).render(
  <RecoilRoot>
    <ErrorBoundary>
      <AuthProvider>
        <Toaster position="top-center" reverseOrder={false} />
        <BrowserRouter>
          <ChatbotWidget />
          <Routes>
            <Route path="/" element={<App />} />
            <Route
              path="/login"
              element={
                <RequireApi>
                  <LoginGuard>
                    <Login />
                  </LoginGuard>
                </RequireApi>
              }
            />

            <Route
              path="/admin/dashboard"
              element={
                <RequireApi>
                  <RequireAuth>
                    <RoleGuard allowedRoles={["SUPERADMIN"]}>
                      <SuperAdminDashboard />
                    </RoleGuard>
                  </RequireAuth>
                </RequireApi>
              }
            />

            <Route
              path="/supplier/dashboard"
              element={
                <RequireApi>
                  <RequireAuth>
                    <RoleGuard allowedRoles={["SUPPLIER"]}>
                      <SupplierDashboard />
                    </RoleGuard>
                  </RequireAuth>
                </RequireApi>
              }
            />

            <Route
              path="/store/dashboard"
              element={
                <RequireApi>
                  <RequireAuth>
                    <RoleGuard
                      allowedRoles={[
                        "STORE_OWNER",
                        "USER",
                        "MANAGER",
                        "READ_ONLY",
                      ]}
                    >
                      <StoreOwnerDashboard />
                    </RoleGuard>
                  </RequireAuth>
                </RequireApi>
              }
            />

            <Route
              path="/dashboard"
              element={
                <RequireApi>
                  <RequireAuth>
                    <RoleGuard
                      allowedRoles={[
                        "STORE_OWNER",
                        "USER",
                        "MANAGER",
                        "READ_ONLY",
                      ]}
                    >
                      <DashboardLayout />
                    </RoleGuard>
                  </RequireAuth>
                </RequireApi>
              }
            >
              <Route index element={<Navigate to="/store/dashboard" replace />} />
              <Route path="suppliers" element={<SuppliersPage />} />
              <Route path="store/create" element={<StoreCreate />} />
            </Route>

            <Route
              path="/store/create"
              element={
                <RequireApi>
                  <RequireAuth>
                    <StoreCreate />
                  </RequireAuth>
                </RequireApi>
              }
            />

            <Route path="/payment/success" element={<PaymentSuccess />} />
            <Route path="/payment/failure" element={<PaymentFailure />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  </RecoilRoot>,
);
