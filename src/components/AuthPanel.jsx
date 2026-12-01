import { useState } from "react";
import { login, register } from "../services/api";

export default function AuthPanel({ onAuthenticated, onClose, initialMode = "login" }) {
  const [mode, setMode] = useState(initialMode);
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);

    if (mode === "register" && form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      setBusy(false);
      return;
    }

    try {
      const session = await (mode === "login" ? login(form) : register(form));
      onAuthenticated(session);
    } catch (err) {
      setError(err.message || "Authentication failed. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/40 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-md bg-surface-container-lowest border border-surface-container-highest rounded-2xl shadow-2xl overflow-hidden p-space-xl">
        {/* Modal Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors"
          aria-label="Close dialog"
        >
          <span className="material-symbols-outlined text-[20px]">close</span>
        </button>

        {/* Header */}
        <div className="flex flex-col items-center text-center mb-space-lg">
          <div className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center text-on-primary font-bold text-headline-md mb-space-sm shadow-md">
            Revise
          </div>
          <h2 className="font-headline-md text-headline-md font-bold text-on-surface">
            {mode === "login" ? "Welcome back to Revise147" : "Create your free account"}
          </h2>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
            {mode === "login"
              ? "Sign in to access your spaced repetition queue & tasks."
              : "Start organizing topics with 1-4-7 interval decay schedules."}
          </p>
        </div>

        {/* Segmented Auth Mode Switcher */}
        <div className="bg-surface-container-low p-1 rounded-xl flex items-center mb-space-lg border border-surface-container-highest">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError("");
            }}
            className={`flex-1 py-2 text-body-sm font-medium rounded-lg transition-all ${
              mode === "login"
                ? "bg-surface-container-lowest text-on-surface shadow-sm font-semibold"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError("");
            }}
            className={`flex-1 py-2 text-body-sm font-medium rounded-lg transition-all ${
              mode === "register"
                ? "bg-surface-container-lowest text-on-surface shadow-sm font-semibold"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Form Inputs */}
        <form onSubmit={submit} className="flex flex-col gap-space-md">
          {mode === "register" && (
            <div className="flex flex-col gap-1">
              <label className="font-label-xs text-label-xs uppercase tracking-wider text-on-surface-variant font-semibold">
                Full Name
              </label>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-3 text-on-surface-variant text-[18px] pointer-events-none">
                  person
                </span>
                <input
                  name="name"
                  type="text"
                  value={form.name}
                  onChange={update}
                  required
                  maxLength="80"
                  placeholder="Alex Rivera"
                  className="w-full h-10 pl-10 pr-3 bg-surface-container-low border border-surface-container-highest rounded-xl text-body-sm text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                />
              </div>
            </div>
          )}

          <div className="flex flex-col gap-1">
            <label className="font-label-xs text-label-xs uppercase tracking-wider text-on-surface-variant font-semibold">
              Email Address
            </label>
            <div className="relative flex items-center">
              <span className="material-symbols-outlined absolute left-3 text-on-surface-variant text-[18px] pointer-events-none">
                mail
              </span>
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={update}
                required
                placeholder="alex@engineer.io"
                className="w-full h-10 pl-10 pr-3 bg-surface-container-low border border-surface-container-highest rounded-xl text-body-sm text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="font-label-xs text-label-xs uppercase tracking-wider text-on-surface-variant font-semibold">
              Password
            </label>
            <div className="relative flex items-center">
              <span className="material-symbols-outlined absolute left-3 text-on-surface-variant text-[18px] pointer-events-none">
                lock
              </span>
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={update}
                required
                minLength="8"
                placeholder="••••••••••••"
                className="w-full h-10 pl-10 pr-10 bg-surface-container-low border border-surface-container-highest rounded-xl text-body-sm text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 text-on-surface-variant hover:text-on-surface"
              >
                <span className="material-symbols-outlined text-[18px]">
                  {showPassword ? "visibility_off" : "visibility"}
                </span>
              </button>
            </div>
          </div>

          {mode === "register" && (
            <div className="flex flex-col gap-1">
              <label className="font-label-xs text-label-xs uppercase tracking-wider text-on-surface-variant font-semibold">
                Confirm Password
              </label>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-3 text-on-surface-variant text-[18px] pointer-events-none">
                  lock_reset
                </span>
                <input
                  name="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  value={form.confirmPassword}
                  onChange={update}
                  required
                  minLength="8"
                  placeholder="••••••••••••"
                  className="w-full h-10 pl-10 pr-3 bg-surface-container-low border border-surface-container-highest rounded-xl text-body-sm text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                />
              </div>
            </div>
          )}

          {error && (
            <div className="p-space-sm bg-error-container/30 border border-error/20 rounded-xl flex items-center gap-space-xs text-error font-body-sm">
              <span className="material-symbols-outlined text-[18px]">error</span>
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full h-11 mt-space-xs bg-primary hover:bg-primary-container text-on-primary font-body-md font-medium rounded-xl shadow-md transition-all flex items-center justify-center gap-space-xs disabled:opacity-60"
          >
            {busy ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-on-primary border-t-transparent rounded-full animate-spin"></span>
                Processing...
              </span>
            ) : mode === "login" ? (
              <>
                <span>Sign In to Dashboard</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </>
            ) : (
              <>
                <span>Create Account</span>
                <span className="material-symbols-outlined text-[18px]">how_to_reg</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
