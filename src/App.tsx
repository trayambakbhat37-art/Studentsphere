import { RouterProvider } from "react-router/dom";
import { router } from "./app/router";
import IntroAnimation from "./components/IntroAnimation";
import { AuthProvider } from "./hooks/useAuth";

export function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
      <IntroAnimation />
    </AuthProvider>
  );
}
