"use client";

import PaymentResultView from "@/components/billing/payment-result-view";
import { usePaymentResult } from "@/hooks/billing/use-payment-result";

export default function BillingCancelPage() {
  const result = usePaymentResult("cancel");
  return <PaymentResultView {...result} />;
}
