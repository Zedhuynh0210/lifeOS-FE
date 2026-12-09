"use client";

import LandingPageView from "@/components/landing/landing-page-view";
import { useLandingPage } from "@/hooks/landing/use-landing-page";

export default function Home() {
  const landing = useLandingPage();

  return <LandingPageView {...landing} />;
}
