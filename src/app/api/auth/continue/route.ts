import { getAuthSession } from "@/lib/auth/server";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { data: session } = await getAuthSession();

  const returnTo = request.nextUrl.searchParams.get("returnTo");

  const safeReturnTo =
    returnTo?.startsWith("/") && !returnTo?.startsWith("//") ? returnTo : "/";

  if (!session?.user) {
    const signInUrl = new URL("/auth/sign-in", request.nextUrl.origin);
    signInUrl.searchParams.set(
      "redirectTo",
      request.nextUrl.pathname + request.nextUrl.search,
    );
    return NextResponse.redirect(signInUrl);
  }

  const profile = await prisma.profile.findUnique({
    where: { authUserId: session.user.id },
    select: { id: true },
  });

  if (!profile) {
    const onboardingUrl = new URL("/onboarding", request.nextUrl.origin);
    onboardingUrl.searchParams.set("returnTo", safeReturnTo);
    return NextResponse.redirect(onboardingUrl);
  }

  return NextResponse.redirect(new URL(safeReturnTo, request.nextUrl.origin));
}
