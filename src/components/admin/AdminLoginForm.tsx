import { useState, type SyntheticEvent } from "react";
import { Lock, ArrowRight, AlertCircle } from "lucide-react";

export function AdminLoginForm() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const formData = new FormData(event.currentTarget);
    const password = String(formData.get("password") ?? "");
    if (!password) {
      setError("Password is required.");
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        setError(data?.error ?? "Invalid password.");
        setSubmitting(false);
        return;
      }

      window.location.href = "/admin";
    } catch {
      setError("Network error while signing in. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="rounded-[var(--radius-lg)] border border-[var(--border-dark-strong)] bg-[var(--surface-card)] p-6 sm:p-8 shadow-2xl"
    >
      <div className="flex items-center gap-3">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--surface-night)] border border-[var(--border-dark)] text-[var(--accent-primary)]">
          <Lock className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <p className="font-mono-label text-[var(--accent-primary)]">Solo CMS</p>
          <h1 className="text-xl font-semibold text-[var(--ink-light)]">Admin Sign In</h1>
        </div>
      </div>

      <p className="mt-4 text-sm text-[var(--ink-light-muted)]">
        Enter your Worker <code className="font-mono text-xs text-[var(--ink-light)]">ADMIN_PASSWORD</code>{" "}
        to publish and manage photo albums in Cloudflare R2.
      </p>

      <div className="mt-6">
        <label
          htmlFor="admin-password"
          className="block text-sm font-medium text-[var(--ink-light)]"
        >
          Admin Password
        </label>
        <input
          id="admin-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="mt-2 block w-full rounded-xl border border-[var(--border-dark-strong)] bg-[var(--surface-night)] px-4 py-3 text-sm text-[var(--ink-light)] placeholder:text-[var(--ink-light-muted)] focus:border-[var(--accent-primary)]"
          placeholder="Enter password"
        />
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-center gap-2 rounded-xl border border-red-400/40 bg-red-950/40 px-3.5 py-2.5 text-sm text-red-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="mt-6 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[var(--accent-primary)] px-5 py-3 text-sm font-semibold text-[var(--surface-night)] transition-colors hover:bg-[var(--accent-secondary)] disabled:opacity-60"
      >
        <span>{submitting ? "Signing in..." : "Sign In to Admin"}</span>
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>

      <div className="mt-5 text-center">
        <a
          href="/blog"
          className="text-xs text-[var(--ink-light-muted)] no-underline hover:text-[var(--ink-light)]"
        >
          ← Return to Visual Blog
        </a>
      </div>
    </form>
  );
}
