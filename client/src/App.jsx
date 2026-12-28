import { lazy, Suspense, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

import IdeaDetailsPage from "./pages/shared/IdeaDetailsPage";
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import InactiveAccountPage from "./pages/auth/InactiveAccountPage";

import SubmitIdeaPage from "./pages/employee/SubmitIdeaPage";
import MyIdeasPage from "./pages/employee/MyIdeasPage";
import VolunteeredPage from "./pages/employee/VolunteeredPage";

import PendingIdeasPage from "./pages/reviewer/PendingIdeasPage";
import MyReviewedIdeasPage from "./pages/reviewer/MyReviewedIdeasPage";

import AllIdeasPage from "./pages/shared/AllIdeasPage";

import UserManagementPage from "./pages/admin/UserManagementPage";
import CategoryManagementPage from "./pages/admin/CategoryManagementPage";
import DepartmentManagementPage from "./pages/admin/DepartmentManagementPage";

import Loading from "./components/Loading";
import MainLayout from "./layouts/MainLayout";

// Dashboards pull in the chart library, so load them only when needed.
const DashboardPage = lazy(() => import("./pages/employee/DashboardPage"));
const ReviewerDashboard = lazy(() => import("./pages/reviewer/ReviewerDashboard"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));

function App() {
  const {
    user,
    loading,
    inactiveInfo,
  } = useAuth();

  const [showRegister, setShowRegister] =
    useState(false);

  if (loading) {
    return <Loading />;
  }

  // Show inactive account page
  if (inactiveInfo) {
    return <InactiveAccountPage />;
  }

  // Login/Register
  if (!user) {
    return showRegister ? (
      <RegisterPage
        onSwitchToLogin={() =>
          setShowRegister(false)
        }
      />
    ) : (
      <LoginPage
        onSwitchToRegister={() =>
          setShowRegister(true)
        }
      />
    );
  }

  return (
    <MainLayout>
      <Suspense fallback={<Loading />}>
      <Routes>
        {/* Dashboard */}
        <Route
          path="/"
          element={
            user.role === "Admin" ? (
              <AdminDashboard />
            ) : user.role === "Reviewer" ? (
              <ReviewerDashboard />
            ) : (
              <DashboardPage />
            )
          }
        />

        {/* Shared */}
        <Route
          path="/all-ideas"
          element={<AllIdeasPage />}
        />

        <Route
          path="/ideas/:id"
          element={<IdeaDetailsPage />}
        />

        {/* Employee */}
        <Route
          path="/submit-idea"
          element={<SubmitIdeaPage />}
        />

        <Route
          path="/my-ideas"
          element={<MyIdeasPage />}
        />

        <Route
          path="/volunteered"
          element={<VolunteeredPage />}
        />

        {/* Reviewer */}
        <Route
          path="/pending-ideas"
          element={
            user.role === "Reviewer" ||
            user.role === "Admin" ? (
              <PendingIdeasPage />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />

        <Route
          path="/reviewed-ideas"
          element={
            user.role === "Reviewer" ||
            user.role === "Admin" ? (
              <MyReviewedIdeasPage />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />

        {/* Admin */}
        <Route
          path="/admin/users"
          element={
            user.role === "Admin" ? (
              <UserManagementPage />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />

        <Route
          path="/admin/categories"
          element={
            user.role === "Admin" ? (
              <CategoryManagementPage />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />

        <Route
          path="/admin/departments"
          element={
            user.role === "Admin" ? (
              <DepartmentManagementPage />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />

        {/* Unknown Routes */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
      </Suspense>
    </MainLayout>
  );
}

export default App;