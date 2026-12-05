import React, { useState, useEffect } from "react";
import { AuthUser } from "./types";
import { getStoredUser, api } from "./services/api";
import { Header, Footer } from "./components/Header";
import { HomePage } from "./views/HomePage";
import { PublicRegisterPage } from "./views/PublicRegisterPage";
import { PublicPayFeesPage } from "./views/PublicPayFeesPage";
import { AdminLoginPage } from "./views/AdminLoginPage";
import { AdminLayout } from "./views/admin/AdminLayout";
import { DashboardView } from "./views/admin/DashboardView";
import { StudentsView } from "./views/admin/StudentsView";
import { FeesView } from "./views/admin/FeesView";
import { AttendanceView } from "./views/admin/AttendanceView";
import { BatchesView } from "./views/admin/BatchesView";
import { ReportsView } from "./views/admin/ReportsView";
import { SettingsView } from "./views/admin/SettingsView";

export function App() {
  const [currentView, setCurrentView] = useState<"home" | "register" | "pay-fees" | "admin-login" | "admin">("home");
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [adminTab, setAdminTab] = useState<string>("dashboard");

  useEffect(() => {
    const user = getStoredUser();
    if (user) {
      setCurrentUser(user);
    }
  }, []);

  const handleLoginSuccess = (user: AuthUser) => {
    setCurrentUser(user);
    setCurrentView("admin");
    setAdminTab("dashboard");
  };

  const handleLogout = () => {
    api.logout();
    setCurrentUser(null);
    setCurrentView("home");
  };

  // If in Admin View and Logged In
  if (currentView === "admin" && currentUser) {
    return (
      <AdminLayout
        user={currentUser}
        activeTab={adminTab}
        onTabChange={setAdminTab}
        onLogout={handleLogout}
        onGoHome={() => setCurrentView("home")}
      >
        {adminTab === "dashboard" && <DashboardView onNavigateTab={setAdminTab} />}
        {adminTab === "students" && <StudentsView />}
        {adminTab === "fees" && <FeesView />}
        {adminTab === "attendance" && <AttendanceView />}
        {adminTab === "batches" && <BatchesView />}
        {adminTab === "reports" && <ReportsView />}
        {adminTab === "settings" && <SettingsView />}
      </AdminLayout>
    );
  }

  // Admin Login View
  if (currentView === "admin-login") {
    return (
      <AdminLoginPage
        onSuccess={handleLoginSuccess}
        onNavigate={(view) => setCurrentView(view)}
      />
    );
  }

  // Public Views (Home or Register)
  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-white">
      <Header
        currentView={currentView}
        onNavigate={(view) => {
          if (view === "admin-login" && currentUser) {
            setCurrentView("admin");
          } else {
            setCurrentView(view);
          }
        }}
      />

      <main className="flex-1">
        {currentView === "home" && (
          <HomePage
            onNavigate={(view) => {
              if (view === "admin-login" && currentUser) {
                setCurrentView("admin");
              } else {
                setCurrentView(view);
              }
            }}
          />
        )}
        {currentView === "register" && (
          <PublicRegisterPage onNavigate={(view) => setCurrentView(view)} />
        )}
        {currentView === "pay-fees" && (
          <PublicPayFeesPage onBackHome={() => setCurrentView("home")} />
        )}
      </main>

      <Footer />
    </div>
  );
}

export default App;
