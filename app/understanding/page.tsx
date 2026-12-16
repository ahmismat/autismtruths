import React from "react";
import type { Metadata } from "next";
import SectionHubPage from "@/components/SectionHubPage";
import { PRIMARY_NAV } from "@/lib/navigation";

const category = PRIMARY_NAV.find((c) => c.id === "understanding")!;

export const metadata: Metadata = {
  title: `${category.label} | Autism Truths`,
  description: category.tagline,
};

export default function UnderstandingHubPage() {
  return <SectionHubPage category={category} />;
}
