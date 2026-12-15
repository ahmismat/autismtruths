import React from "react";
import type { Metadata } from "next";
import SearchClient from "@/components/SearchClient";

export const metadata: Metadata = {
  title: "Search | Autism Truths",
  description: "Search all articles, research summaries, and resources on Autism Truths.",
};

export default function SearchPage() {
  return <SearchClient />;
}
