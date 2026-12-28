"use client";

import {
  AlertCircle,
  ArrowLeft,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import Navbar from "@/components/navbar";
import PaymentHistoryTable from "@/components/billing/payment-history-table";
import PricingCycleToggle from "@/components/billing/pricing-cycle-toggle";
import PricingTierCard from "@/components/billing/pricing-tier-card";
import SubscriptionUsagePanel from "@/components/billing/subscription-usage-panel";
import type { UsePricingReturn } from "@/hooks/billing/use-pricing";

export default function PricingView({
  tiers,
  yearlyDiscountPercent,
  billingCycle,
  setBillingCycle,
  subscription,
  isLoadingSubscription,
  isSubscriptionError,
  refetchSubscription,
  historyItems,
  historyPagination,
  historyPage,
  setHistoryPage,
  isLoadingHistory,
  isFetchingHistory,
  isHistoryError,
  refetchHistory,
  currentTier,
  isAuthenticated,
  checkingOutPlanCode,
  isLoading,
  isError,
  errorMessage,
  refetch,
  handleSelectPlan,
  handleBack,
}: UsePricingReturn) {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col relative overflow-hidden">
      <Navbar />

      <div className="relative z-20 pt-24 px-4 sm:px-6 lg:px-8 w-full">
        <button
          type="button"
          onClick={handleBack}
          className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors group cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          <span>Back to Dashboard</span>
        </button>
      </div>

      <main className="relative flex-1 pt-6 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
      {/* Subtle Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[360px] rounded-full bg-gradient-to-r from-indigo-500/15 via-violet-500/12 to-emerald-500/10 blur-3xl"
      />

      <div className="relative max-w-6xl mx-auto">
        {/* Hero Header */}
        <header className="text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 text-xs font-bold mb-4">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Plans & Pricing</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-zinc-950 dark:text-white">
            Choose the plan that fits your{" "}
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 dark:from-indigo-400 dark:to-violet-400 bg-clip-text text-transparent">
              LifeOS
            </span>
          </h1>

          <p className="mt-3.5 text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Start free and upgrade anytime as your tasks, habits, notes,
            finances, and real-time collaborations grow.
          </p>

          <div className="mt-8 flex justify-center">
            <PricingCycleToggle
              billingCycle={billingCycle}
              yearlyDiscountPercent={yearlyDiscountPercent}
              onChange={setBillingCycle}
            />
          </div>
        </header>

        {/* Current Plan & Usage Panel (Authenticated users) */}
        {isAuthenticated && (
          <SubscriptionUsagePanel
            subscription={subscription}
            isLoading={isLoadingSubscription}
            isError={isSubscriptionError}
            onRetry={() => void refetchSubscription()}
          />
        )}

        {/* Pricing Grid / Loading / Error */}
        <section id="pricing-plans" className="mt-12 scroll-mt-28" aria-label="Subscription tiers">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[0, 1, 2].map((idx) => (
                <div
                  key={idx}
                  className="h-[520px] rounded-3xl border border-zinc-200/80 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/60 p-7 animate-pulse flex flex-col gap-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-11 w-11 rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
                    <div className="space-y-2 flex-1">
                      <div className="h-4 w-24 rounded bg-zinc-200 dark:bg-zinc-800" />
                      <div className="h-3 w-14 rounded bg-zinc-100 dark:bg-zinc-800/70" />
                    </div>
                  </div>
                  <div className="h-10 w-36 rounded-xl bg-zinc-200 dark:bg-zinc-800 mt-4" />
                  <div className="space-y-2.5 mt-4 flex-1">
                    {[0, 1, 2, 3, 4].map((line) => (
                      <div
                        key={line}
                        className="h-3.5 rounded bg-zinc-100 dark:bg-zinc-800/70"
                      />
                    ))}
                  </div>
                  <div className="h-11 rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
                </div>
              ))}
            </div>
          ) : isError ? (
            <div className="max-w-md mx-auto rounded-3xl border border-red-500/25 bg-white dark:bg-zinc-900 p-8 text-center shadow-sm">
              <div className="mx-auto h-12 w-12 rounded-2xl bg-red-500/12 text-red-500 flex items-center justify-center">
                <AlertCircle className="h-6 w-6" />
              </div>
              <h2 className="mt-4 text-base font-extrabold text-zinc-900 dark:text-white">
                Could not load pricing plans
              </h2>
              <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                {errorMessage}
              </p>
              <button
                type="button"
                onClick={() => void refetch()}
                className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Try Again</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {tiers.map((tier) => (
                <PricingTierCard
                  key={tier.code}
                  tier={tier}
                  billingCycle={billingCycle}
                  currentTier={currentTier}
                  isAuthenticated={isAuthenticated}
                  checkingOutPlanCode={checkingOutPlanCode}
                  onSelectPlan={(tierCode, planCode) =>
                    void handleSelectPlan(tierCode, planCode)
                  }
                />
              ))}
            </div>
          )}
        </section>

        {/* Payment History Table (Authenticated users) */}
        {isAuthenticated && (
          <PaymentHistoryTable
            items={historyItems}
            pagination={historyPagination}
            page={historyPage}
            onPageChange={setHistoryPage}
            isLoading={isLoadingHistory}
            isFetching={isFetchingHistory}
            isError={isHistoryError}
            onRetry={() => void refetchHistory()}
          />
        )}

        {/* Trust / Reassurance Footer */}
        <footer className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs font-medium text-zinc-500 dark:text-zinc-400">
          <span className="inline-flex items-center gap-1.5">
            <Zap className="h-3.5 w-3.5 text-indigo-500" />
            <span>Instant plan activation</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
            <span>Secure online payment</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-violet-500" />
            <span>Upgrade or switch cycles anytime</span>
          </span>
        </footer>
      </div>
      </main>
    </div>
  );
}
