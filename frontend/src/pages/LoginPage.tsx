import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login, updateProfile } from "../services/api";
import { consumePendingPreferences } from "../services/auth";

export function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await login(username, password);
      const pending = consumePendingPreferences();
      if (pending) await updateProfile(pending);
      navigate("/app");
    } catch {
      setError("Login failed. Please check your username and password.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-4 text-ink">
      <div className="glass-card w-full max-w-md rounded-3xl p-8">
        <h1 className="mb-1 text-2xl font-bold">Login</h1>
        <p className="mb-6 text-sm text-muted">For bookmarks, progress and your private journal.</p>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label htmlFor="username" className="mb-1.5 block text-sm">
              Username
            </label>
            <input
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoComplete="username"
              className="w-full rounded-xl border border-hairline bg-bg-2 px-4 py-2.5 text-sm focus:border-gold/50 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              className="w-full rounded-xl border border-hairline bg-bg-2 px-4 py-2.5 text-sm focus:border-gold/50 focus:outline-none"
            />
          </div>
          {error && <p className="text-sm text-danger">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-emerald-deep py-3 font-semibold text-bg hover:bg-emerald-bright disabled:opacity-50"
          >
            {busy ? "Logging in..." : "Login"}
          </button>
        </form>
        <p className="mt-5 text-center text-sm text-muted">
          New here?{" "}
          <Link to="/register" className="text-gold hover:underline">
            Register
          </Link>{" "}
          ·{" "}
          <Link to="/app" className="text-muted hover:underline">
            Guest mode
          </Link>
        </p>
      </div>
    </div>
  );
}
