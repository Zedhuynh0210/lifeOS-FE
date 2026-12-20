"use client";

import PricingView from "@/components/billing/pricing-view";
import { usePricing } from "@/hooks/billing/use-pricing";

export default function PricingPage() {
  const pricing = usePricing();
  return <PricingView {...pricing} />;
}
