"use client";

import type { ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const TABS = [
  { value: "overview", label: "Overview" },
  { value: "pipeline", label: "Pipeline" },
  { value: "calls", label: "Calls" },
  { value: "budget", label: "Budget" },
] as const;

export type TabValue = (typeof TABS)[number]["value"];

function isTab(value: string | null): value is TabValue {
  return TABS.some((tab) => tab.value === value);
}

type ProjectTabsProps = {
  /** What each tab shows under its heading. A tab left out shows only its heading. */
  panels: Partial<Record<TabValue, ReactNode>>;
};

/** The project's sections, kept in step with `?tab=`. */
export function ProjectTabs({ panels }: ProjectTabsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab");
  // No tab, or an unknown one, shows Overview and leaves the URL alone.
  const active: TabValue = isTab(tab) ? tab : "overview";

  function selectTab(value: string) {
    const params = new URLSearchParams(searchParams);
    params.set("tab", value);
    router.replace(`${pathname}?${params}`, { scroll: false });
  }

  return (
    <Tabs value={active} onValueChange={selectTab}>
      <TabsList variant="line">
        {TABS.map(({ value, label }) => (
          <TabsTrigger key={value} value={value}>
            {label}
          </TabsTrigger>
        ))}
      </TabsList>
      {TABS.map(({ value, label }) => (
        <TabsContent
          key={value}
          value={value}
          className="flex flex-col gap-4 pt-4"
        >
          <h2 className="text-base font-semibold">{label}</h2>
          {panels[value]}
        </TabsContent>
      ))}
    </Tabs>
  );
}
