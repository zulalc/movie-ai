"use client";

import { useState } from "react";
import { Loader2, Clapperboard } from "lucide-react";
import { toast } from "sonner";
import { useRouter, useSearchParams } from "next/navigation";
export default function OnboardingPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const returnTo = searchParams.get("returnTo") || "/";

  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!username.trim()) {
      toast.error("Please choose a username.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/profile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          displayName,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.error || "Couldn't create your profile.");
        return;
      }

      toast.success("Your profile is ready!");
      const safeReturnTo =
        returnTo.startsWith("/") && !returnTo.startsWith("//") ? returnTo : "/";

      router.replace(safeReturnTo);
      router.refresh();
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-8">
        <div className="space-y-3 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary/10">
            <Clapperboard className="size-7 text-primary" />
          </div>

          <h1 className="text-3xl font-bold tracking-tight">
            Welcome to movie-ai.
          </h1>

          <p className="text-muted-foreground">
            Let's set up your profile before you get started.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label htmlFor="username" className="text-sm font-medium">
              Username
            </label>

            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) =>
                setUsername(
                  e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""),
                )
              }
              placeholder="yourusername"
              minLength={3}
              maxLength={20}
              required
              autoComplete="username"
              className="w-full rounded-lg border border-input bg-background px-4 py-3 outline-none transition-colors focus:border-primary"
            />

            <p className="text-xs text-muted-foreground">
              3–20 characters. Letters, numbers and underscores only.
            </p>
          </div>

          <div className="space-y-2">
            <label htmlFor="displayName" className="text-sm font-medium">
              Display name
              <span className="ml-2 text-muted-foreground">(optional)</span>
            </label>

            <input
              id="displayName"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="How should we call you?"
              maxLength={50}
              autoComplete="name"
              className="w-full rounded-lg border border-input bg-background px-4 py-3 outline-none transition-colors focus:border-primary"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading && <Loader2 className="size-4 animate-spin" />}
            {loading ? "Creating profile..." : "Create my profile"}
          </button>
        </form>
      </div>
    </main>
  );
}
