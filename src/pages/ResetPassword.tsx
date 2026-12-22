import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { ButtonLink } from "../components/ui";
import { useAuth } from "../hooks/useAuth";
import { authService } from "../services/authService";

export function ResetPassword() {
  const { user, loading } = useAuth();
  const go = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const card = "rise mx-auto my-12 max-w-sm space-y-3 rounded-3xl bg-white p-8 shadow-xl";
  const field = "w-full rounded-full bg-wash px-4 py-3 transition-all duration-300 focus:bg-white focus:shadow-md";

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const form = new FormData(e.currentTarget);
    const password = String(form.get("password"));
    if (password !== form.get("confirm")) return setError("Passwords don’t match.");
    setBusy(true);
    setError("");
    const { error: updateError } = await authService.updatePassword(password);
    setBusy(false);
    if (updateError) return setError(updateError.message);
    go("/home", { replace: true });
  }

  if (loading) return <p className="my-8 text-sm text-muted">Checking your reset link…</p>;

  if (!user) {
    return (
      <div className={card}>
        <h1 className="text-3xl">Link expired</h1>
        <p className="text-sm text-muted">This reset link is invalid or has already been used. Request a new one from the login page.</p>
        <ButtonLink to="/login">Go to log in</ButtonLink>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className={card}>
      <h1 className="text-3xl">Set a new password</h1>
      {[["password", "New password (8+ characters)"], ["confirm", "Confirm new password"]].map(([name, label]) => (
        <input key={name} name={name} type="password" required minLength={8} autoComplete="new-password" aria-label={label} placeholder={label} className={field} />
      ))}
      {error && <p role="alert" className="rounded-2xl bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>}
      <button
        disabled={busy}
        className="w-full rounded-full bg-brand py-3 font-medium text-ink shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-coral hover:shadow-md active:translate-y-0 disabled:cursor-wait disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:bg-brand disabled:hover:shadow-sm"
      >
        {busy ? "Saving…" : "Save password"}
      </button>
    </form>
  );
}
