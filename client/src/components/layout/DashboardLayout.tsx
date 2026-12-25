import { Outlet } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import RequireAuth from "../guards/RequireAuth";
import DashboardNavigationGuard from "../guards/DashboardNavigationGuard";

export const DashboardLayout = () => {
  return (
    <RequireAuth>
      <DashboardNavigationGuard />
      <div className="flex min-h-screen flex-col bg-slate-50 md:flex-row">
        <Sidebar />
        <main className="flex-1 p-4 md:ml-64 md:p-8">
          <Outlet />
        </main>
      </div>
    </RequireAuth>
  );
};
