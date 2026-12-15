import React from "react";
import HomepageHero from "@/components/HomepageHero";
import LegacyQueryRedirect from "@/components/LegacyQueryRedirect";
import { getHomepageData } from "@/lib/content";

export default function HomePage() {
  const homepageData = getHomepageData();

  return (
    <>
      <LegacyQueryRedirect />
      <HomepageHero data={homepageData} />
    </>
  );
}
