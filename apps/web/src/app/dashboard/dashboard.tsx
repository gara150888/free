"use client";

import { useQuery } from "@tanstack/react-query";
import type { z } from "zod";

import { ChartAreaInteractive } from "@/components/chart-area-interactive";
import { DataTable, type schema } from "@/components/data-table";
import { SectionCards } from "@/components/section-cards";
import { SiteHeader } from "@/components/site-header";
import { useTRPC } from "@/utils/trpc";

export default function Dashboard({
  data,
}: {
  data: z.infer<typeof schema>[];
}) {
  const trpc = useTRPC();
  const privateData = useQuery(trpc.privateData.queryOptions());

  return (
    <>
      <SiteHeader
        title="Dashboard"
        statusMessage={privateData.data?.message}
      />
      <div className="flex flex-1 flex-col">
        <div className="@container/main flex flex-1 flex-col gap-2">
          <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            <SectionCards />
            <div className="px-4 lg:px-6">
              <ChartAreaInteractive />
            </div>
            <DataTable data={data} />
          </div>
        </div>
      </div>
    </>
  );
}
