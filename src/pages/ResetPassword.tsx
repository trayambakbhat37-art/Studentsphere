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
        <input key={name} name={name} type="password" required minLength={8} autoComplete="new-password" aria-label={label} placeholder={label} className="w-full rounded-xl bg-wash px-4 py-3" />
      ))}
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <button disabled={busy} className="w-full rounded-full bg-brand py-3 font-medium disabled:opacity-60">
        {busy ? "Saving…" : "Save password"}
      </button>
    </form>
  );
}
