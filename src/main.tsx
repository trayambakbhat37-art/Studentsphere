import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";

const root = createRoot(document.getElementById("root")!);

if (import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY) {
  // Loaded only when configured, because creating the Supabase client needs both values.
  void import("./App").then(({ App }) => root.render(<StrictMode><App /></StrictMode>));
} else {
  root.render(
    <main className="mx-auto max-w-md p-8">
      <h1 className="text-2xl font-semibold">StudySphere isn’t set up yet</h1>
      <p className="mt-3">Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to .env.local, then restart the site.</p>
    </main>,
  );
}
