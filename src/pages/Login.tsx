import { useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router";
import { ButtonLink } from "../components/ui";
import { authService } from "../services/authService";

export function Login() {
  const go = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [help, setHelp] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    setStatus("");
    const { error: signInError } = await authService.signIn(email.trim(), password);
    setBusy(false);
    if (signInError) {
      setError(signInError.message);
      return;
    }
    const from = (location.state as { from?: string } | null)?.from || "/home";
    go(from, { replace: true });
  }

  async function handleReset() {
    if (busy) return;
    setError("");
    setStatus("");
    if (!email.trim()) {
      setHelp(true);
      setError("Enter your email address above first, then click Forgot password.");
      return;
    }
    setBusy(true);
    const { error: resetError } = await authService.resetPassword(email.trim());
    setBusy(false);
    setHelp(true);
    if (resetError) {
      setError(resetError.message);
    } else {
      setStatus("Password reset email sent. Check your inbox.");
    }
  }

  const field = "w-full rounded-full bg-wash px-4 py-3 transition-all duration-300 focus:bg-white focus:shadow-md";

  return (
    <form className="rise mx-auto my-12 max-w-sm space-y-3 rounded-3xl bg-white p-8 shadow-xl" onSubmit={handleSubmit}>
      <h1 className="text-3xl">Log in</h1>
      <p className="text-sm text-muted">Sign in with your StudySphere student account.</p>
      <input
        type="email"
        required
        aria-label="Email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className={field}
      />
      <input
        type="password"
        required
        minLength={8}
        aria-label="Password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className={field}
      />
      {error && <p role="alert" className="rounded-2xl bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>}
      {status && <p role="status" className="rounded-2xl bg-wash px-4 py-2 text-sm text-deep">{status}</p>}
      <button
        disabled={busy}
        className="w-full rounded-full bg-brand py-3 font-medium text-ink shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-coral hover:shadow-md active:translate-y-0 disabled:cursor-wait disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:bg-brand disabled:hover:shadow-sm"
      >
        {busy ? "Signing in…" : "Log in"}
      </button>
      <button
        type="button"
        aria-expanded={help}
        onClick={handleReset}
        className="rounded-full px-4 py-1.5 text-sm font-medium text-deep hover:bg-wash"
      >
        Forgot password?
      </button>
      <div>
        <ButtonLink to="/register" quiet>Create an account</ButtonLink>
      </div>
    </form>
  );
}
