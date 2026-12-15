"use client";

import { useAuth, useSignOut } from "@better-auth-ui/react";
import { useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "cn";

export type SignOutProps = {
  className?: string;
};

export function SignOut({ className }: SignOutProps) {
  const { authClient, basePaths, navigate, viewPaths } = useAuth();
  const searchParams = useSearchParams();

  const requestedReturnTo = searchParams.get("returnTo");

  const returnTo =
    requestedReturnTo?.startsWith("/") &&
    !requestedReturnTo.startsWith("//") &&
    !requestedReturnTo.includes("\\")
      ? requestedReturnTo
      : "/";

  const { mutate: signOut } = useSignOut(authClient, {
    onError: () => {
      navigate({
        to: `${basePaths.auth}/${viewPaths.auth.signIn}`,
        replace: true,
      });
    },
    onSuccess: () => {
      navigate({
        to: returnTo,
        replace: true,
      });
    },
  });

  const hasSignedOut = useRef(false);

  useEffect(() => {
    if (hasSignedOut.current) return;
    hasSignedOut.current = true;
    signOut();
  }, [signOut]);

  return <Spinner className={cn("m-auto", className)} />;
}
