"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth/client";
import {
  Clapperboard,
  Compass,
  Search,
  Sparkles,
  ListVideo,
  Menu,
  X,
  Home,
  ArrowRight,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { UserButton } from "../auth/user/user-button";

const navigation = [
  { label: "Home", href: "/", icon: Home },
  { label: "Explore", href: "/explore", icon: Compass },
  { label: "Search", href: "/search", icon: Search },
  { label: "Generator", href: "/generator", icon: Sparkles },
  { label: "Lists", href: "/lists", icon: ListVideo },
];

export function Navbar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [menuOpen, setMenuOpen] = useState(false);

  const { data: session, isPending } = authClient.useSession();
  const isSignedIn = !!session?.user;

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  // Preserve the current page when the user signs in or signs up.
  const currentPage =
    pathname + (searchParams.toString() ? `?${searchParams.toString()}` : "");

  const returnTo = pathname.startsWith("/auth") ? "/" : currentPage;

  const continuationUrl = `/api/auth/continue?${new URLSearchParams({
    returnTo,
  }).toString()}`;

  const signInHref = `/auth/sign-in?${new URLSearchParams({
    redirectTo: continuationUrl,
  }).toString()}`;

  const signUpHref = `/auth/sign-up?${new URLSearchParams({
    redirectTo: continuationUrl,
  }).toString()}`;

  const linkClass = (href: string) =>
    `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive(href)
        ? "bg-accent text-foreground"
        : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
    }`;

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link
          href="/"
          onClick={closeMenu}
          className="group flex shrink-0 items-center gap-2.5"
        >
          <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-transform group-hover:scale-105">
            <Clapperboard className="size-5" />
          </div>

          <span className="text-xl font-bold tracking-tight">
            movie-ai<span className="text-primary">.</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-1 md:flex">
          {navigation.map(({ label, href, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(href) ? "page" : undefined}
              className={linkClass(href)}
            >
              <Icon className="size-4" />
              {label}
            </Link>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <ThemeToggle />

          <div className="hidden items-center gap-3 sm:flex">
            {!isPending &&
              (isSignedIn ? (
                <UserButton className="cursor-pointer" size="icon" />
              ) : (
                <>
                  <Link
                    href={signInHref}
                    className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                  >
                    Sign in
                  </Link>

                  <Link
                    href={signUpHref}
                    className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
                  >
                    Get started
                    <ArrowRight className="size-4" />
                  </Link>
                </>
              ))}
          </div>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="border-t border-border/60 bg-background md:hidden">
          <div className="mx-auto max-w-7xl space-y-4 px-4 py-4 sm:px-6">
            <nav className="flex flex-col gap-1">
              {navigation.map(({ label, href, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={closeMenu}
                  aria-current={isActive(href) ? "page" : undefined}
                  className={linkClass(href)}
                >
                  <Icon className="size-4" />
                  {label}
                </Link>
              ))}
            </nav>

            {!isPending && (
              <div className="flex items-center gap-3 border-t border-border/60 pt-4">
                {isSignedIn ? (
                  <UserButton className="cursor-pointer" size="icon" />
                ) : (
                  <>
                    <Link
                      href={signInHref}
                      onClick={closeMenu}
                      className="flex-1 rounded-lg border border-border px-4 py-2.5 text-center text-sm font-medium transition-colors hover:bg-accent"
                    >
                      Sign in
                    </Link>

                    <Link
                      href={signUpHref}
                      onClick={closeMenu}
                      className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
                    >
                      Get started
                      <ArrowRight className="size-4" />
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
