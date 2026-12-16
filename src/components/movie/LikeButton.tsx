"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Heart } from "lucide-react";

type LikeButtonProps = {
  tmdbId: number;
  initialIsLiked: boolean;
  isAuthenticated: boolean;
  hasProfile: boolean;
  onDetailsPage?: boolean;
};

export function LikeButton({
  tmdbId,
  initialIsLiked,
  isAuthenticated,
  hasProfile,
  onDetailsPage = true,
}: LikeButtonProps) {
  const [isLiked, setIsLiked] = useState(initialIsLiked);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const pathname = usePathname();
  const router = useRouter();

  async function handleLike() {
    setError("");

    if (!isAuthenticated) {
      const continuationUrl = `/api/auth/continue?returnTo=${encodeURIComponent(pathname)}`;

      router.push(
        `/auth/sign-in?redirectTo=${encodeURIComponent(continuationUrl)}`,
      );
      return;
    }

    if (!hasProfile) {
      router.push(`/onboarding?returnTo=${encodeURIComponent(pathname)}`);
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(`/api/movies/${tmdbId}/like`, {
        method: isLiked ? "DELETE" : "POST",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not update like.");
      }

      setIsLiked(data.isLiked);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleLike}
        disabled={isLoading}
        aria-label={isLiked ? "Unlike movie" : "Like movie"}
        aria-pressed={isLiked}
        title={isLiked ? "Unlike movie" : "Like movie"}
        className={
          onDetailsPage
            ? "inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg border border-foreground/30 bg-background/40 px-5 text-sm font-medium text-foreground backdrop-blur-md transition-colors hover:bg-black/10 dark:hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
            : "flex size-10 cursor-pointer items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-md transition-colors hover:bg-black/70 disabled:cursor-not-allowed disabled:opacity-50"
        }
      >
        <Heart
          size={onDetailsPage ? 18 : 20}
          className={
            isLiked
              ? "fill-red-500 text-red-500"
              : onDetailsPage
                ? ""
                : "text-white"
          }
        />

        {onDetailsPage && (
          <span>{isLoading ? "Updating..." : isLiked ? "Liked" : "Like"}</span>
        )}
      </button>

      {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
    </div>
  );
}
