import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { BrandLockup } from "@/components/logo";
import { usePrefs } from "@/lib/prefs";

export const Route = createFileRoute("/auth")({
  component: AuthScreen,
});

function AuthScreen() {
  const navigate = useNavigate();
  const setProfile = usePrefs((s) => s.setProfile);
  const disclaimer = usePrefs((s) => s.disclaimer);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-background px-5 text-foreground">
      <div className="aurora pointer-events-none absolute inset-0" />
      <form
        className="glass relative w-full max-w-md rounded-2xl p-6"
        onSubmit={(e) => {
          e.preventDefault();
          setProfile(name.trim(), email.trim());
          void navigate({ to: disclaimer ? "/home" : "/disclaimer" });
        }}
      >
        <BrandLockup className="w-28" />
        <h1 className="mt-4 font-display text-3xl font-semibold">Log in</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Saved on this device only. No account server is connected.
        </p>
        <label className="mt-5 block text-xs uppercase tracking-wider text-muted-foreground">
          Name
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 min-h-11 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none"
          />
        </label>
        <label className="mt-3 block text-xs uppercase tracking-wider text-muted-foreground">
          Email
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 min-h-11 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none"
          />
        </label>
        <button type="submit" className="press mt-5 min-h-11 w-full rounded-full bg-primary font-semibold text-primary-foreground">
          Continue
        </button>
        <Link to="/landing" className="mt-4 block text-center text-sm text-muted-foreground">
          Back
        </Link>
      </form>
    </main>
  );
}
