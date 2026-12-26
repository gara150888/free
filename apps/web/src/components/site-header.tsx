"use client";

import { Badge } from "@free/ui/components/badge";
import { Separator } from "@free/ui/components/separator";
import { SidebarTrigger } from "@free/ui/components/sidebar";

import { ModeToggle } from "./mode-toggle";

export function SiteHeader({
  title = "Dashboard",
  statusMessage,
}: {
  title?: string;
  statusMessage?: string;
}) {
  return (
    <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="flex w-full items-center gap-1 py-1.5 px-4 lg:gap-2 lg:px-6">
        <SidebarTrigger className="-ml-1" />
        <Separator
          orientation="vertical"
          className="mx-2 h-4 data-vertical:self-auto"
        />
        <h1 className="text-base font-medium">{title}</h1>
        <div className="ml-auto flex items-center gap-2">
          {statusMessage ? (
            <Badge variant="outline" className="hidden font-normal sm:inline-flex">
              {statusMessage}
            </Badge>
          ) : null}
          <ModeToggle />
        </div>
      </div>
    </header>
  );
}
