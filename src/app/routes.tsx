import { createBrowserRouter, Navigate } from "react-router-dom";
import { Layout } from "./components/layout";
import { LoginPage } from "./components/auth/login-page";
import { SignupPage } from "./components/auth/signup-page";
import { LocationAccessPage } from "./components/onboarding/location-access-page";
import { ProfileSetupPage } from "./components/onboarding/profile-setup-page";
import { UserDashboard } from "./components/user/user-dashboard";
import { AdminDashboard } from "./components/admin/admin-dashboard";
import { ProfilePage } from "./components/user/profile-page";
import { NotificationsPage } from "./components/user/notifications-page";

// Mock auth state - in a real app, this would come from context or state management
export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, element: <Navigate to="/login" replace /> },
      { path: "login", Component: LoginPage },
      { path: "signup", Component: SignupPage },
      { path: "onboarding/location", Component: LocationAccessPage },
      { path: "onboarding/profile", Component: ProfileSetupPage },
      { path: "user/dashboard", Component: UserDashboard },
      { path: "user/profile", Component: ProfilePage },
      { path: "user/notifications", Component: NotificationsPage },
      { path: "admin/dashboard", Component: AdminDashboard },
    ],
  },
]);