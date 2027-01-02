"use client";

import { useQuery } from "@tanstack/react-query";
import { CommandIcon } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { authClient } from "@/lib/auth-client";
import { useTRPC } from "@/utils/trpc";

import { ModeToggle } from "./mode-toggle";
import UserMenu from "./user-menu";

export default function Header() {
  const pathname = usePathname();
  const { data: session } = authClient.useSession();
  const trpc = useTRPC();

  const privateQuery = useQuery({
    ...trpc.privateData.queryOptions(),
    enabled: Boolean(session?.user),
    staleTime: 60_000,
    retry: false,
  });

  if (pathname.startsWith("/dashboard")) {
    return null;
  }

  const isAdmin = privateQuery.data?.user?.role === "admin";
  const links: Array<{ to: Route; label: string }> = [
    { to: "/", label: "Home" },
    { to: "/search", label: "Search" },
    ...(isAdmin ? [{ to: "/dashboard" as Route, label: "Admin" }] : []),
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 lg:px-6">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-2 font-semibold tracking-tight text-foreground"
          >
            <CommandIcon className="size-4" />
            <span>free</span>
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            {links.map(({ to, label }) => {
              const active = to === "/" ? pathname === "/" : pathname.startsWith(to);
              return (
                <Link
                  key={to}
                  href={to}
                  className={
                    active
                      ? "font-medium text-foreground"
                      : "text-muted-foreground transition-colors hover:text-foreground"
                  }
                >
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <ModeToggle />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
