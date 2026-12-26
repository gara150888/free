"use client";

import { Badge } from "@free/ui/components/badge";
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@free/ui/components/card";
import { TrendingDownIcon, TrendingUpIcon } from "lucide-react";

const metrics = [
  {
    label: "Total revenue",
    value: "$1,250.00",
    change: "+12.5%",
    trend: "up" as const,
    summary: "Trending up this month",
    note: "Visitors for the last 6 months",
  },
  {
    label: "New customers",
    value: "1,234",
    change: "-20%",
    trend: "down" as const,
    summary: "Down 20% this period",
    note: "Acquisition needs attention",
  },
  {
    label: "Active accounts",
    value: "45,678",
    change: "+12.5%",
    trend: "up" as const,
    summary: "Strong user retention",
    note: "Engagement exceeds targets",
  },
  {
    label: "Growth rate",
    value: "4.5%",
    change: "+4.5%",
    trend: "up" as const,
    summary: "Steady performance increase",
    note: "Meets growth projections",
  },
];

export function SectionCards() {
  return (
    <div className="grid grid-cols-1 gap-4 px-4 lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
      {metrics.map((metric) => {
        const TrendIcon = metric.trend === "up" ? TrendingUpIcon : TrendingDownIcon;
        return (
          <Card key={metric.label} className="@container/card">
            <CardHeader>
              <CardDescription>{metric.label}</CardDescription>
              <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                {metric.value}
              </CardTitle>
              <CardAction>
                <Badge variant="outline">
                  <TrendIcon />
                  {metric.change}
                </Badge>
              </CardAction>
            </CardHeader>
            <CardFooter className="flex-col items-start gap-1 text-sm">
              <div className="line-clamp-1 flex items-center gap-1.5 font-medium">
                {metric.summary}
                <TrendIcon className="size-4 text-muted-foreground" />
              </div>
              <div className="text-muted-foreground">{metric.note}</div>
            </CardFooter>
          </Card>
        );
      })}
    </div>
  );
}
