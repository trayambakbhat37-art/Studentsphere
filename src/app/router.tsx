import { createBrowserRouter, Outlet, ScrollRestoration } from "react-router";
import { GuestOnlyRoute, ProtectedRoute } from "../hooks/useAuth";
import { AppLayout } from "../layouts/AppLayout";
import { PublicLayout } from "../layouts/PublicLayout";
import { Landing } from "../pages/Landing";
import { NotFound, RouteError } from "../pages/Other";
import { Explore } from "../pages/Explore";
import { Login } from "../pages/Login";
import { ResetPassword } from "../pages/ResetPassword";
import { Notifications } from "../pages/Notifications";
import { Upload } from "../pages/Upload";
import { Communities } from "../pages/Communities";
import { ProfileForm } from "../pages/ProfileForm";
import { Dashboard } from "../pages/Dashboard";
import { Saved } from "../pages/Saved";

function RootLayout() {
  return (
    <>
      <ScrollRestoration />
      <Outlet />
    </>
  );
}

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <RouteError />,
    children: [
      {
        element: <PublicLayout />,
        children: [
          { path: "/", element: <Landing /> },
          {
            element: <GuestOnlyRoute />,
            children: [
              { path: "/login", element: <Login /> },
              { path: "/register", element: <ProfileForm register /> },
            ],
          },
          { path: "/reset-password", element: <ResetPassword /> },
          { path: "*", element: <NotFound /> },
        ],
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <AppLayout />,
            children: [
              { path: "/home", element: <Dashboard /> },
              { path: "/saved", element: <Saved /> },
              { path: "/explore", element: <Explore key="explore" /> },
              { path: "/upload", element: <Upload /> },
              { path: "/notifications", element: <Notifications /> },
              { path: "/communities", element: <Communities /> },
              { path: "/library", element: <Explore key="library" library /> },
              { path: "/profile", element: <ProfileForm /> },
            ],
          },
        ],
      },
    ],
  },
]);
