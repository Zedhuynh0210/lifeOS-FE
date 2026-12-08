"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Wrench } from "lucide-react";
import Navbar from "@/components/navbar";
import FooterSection from "@/components/landing/footer-section";
import UserOnlyGuard from "@/components/auth/user-only-guard";
import ActiveDateBadge from "@/components/calendar/active-date-badge";
import { getCookie } from "@/lib/cookies";
import { useIsMounted } from "@/hooks/use-is-mounted";

interface WorkspacePlaceholderProps {
  title: string;
  description: string;
  readyTitle: string;
  readyDescription: string;
  routePath: string;
  filePathHint: string;
  icon: React.ReactNode;
  accentClass?: string;
}

export default function WorkspacePlaceholder({
  title,
  description,
  readyTitle,
  readyDescription,
  routePath,
  filePathHint,
  icon,
  accentClass = "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20",
}: WorkspacePlaceholderProps) {
  const router = useRouter();
  const isMounted = useIsMounted();
  const hasToken = isMounted && !!getCookie("token");
  const isChecking = !isMounted || !hasToken;

  useEffect(() => {
    if (isMounted && !hasToken) {
      router.replace(`/login?redirect=${encodeURIComponent(routePath)}`);
    }
  }, [isMounted, hasToken, router, routePath]);

  return (
    <UserOnlyGuard>
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 flex flex-col justify-between relative overflow-hidden transition-colors duration-300">
        <Navbar />

        <main className="flex-1 pt-28 pb-20 px-4 sm:px-6 max-w-5xl w-full mx-auto">
          {isChecking ? (
            <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3 text-zinc-500 dark:text-zinc-400">
              <Loader2 className="h-7 w-7 text-indigo-600 animate-spin" />
              <p className="text-sm font-semibold">Loading {title.toLowerCase()}...</p>
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              <Link
                href="/"
                className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors group w-fit"
              >
                <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                <span>Back to Homepage</span>
              </Link>

              <div className="relative overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/60 p-6 sm:p-8 shadow-sm">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-500" />
                <div className="flex items-center gap-3 flex-wrap mb-2">
                  <div className={`p-2.5 rounded-xl border ${accentClass}`}>
                    {icon}
                  </div>
                  <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
                    {title}
                  </h1>
                  <ActiveDateBadge />
                </div>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  {description}
                </p>
              </div>

              <div className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/30 p-10 flex flex-col items-center justify-center text-center gap-3">
                <div className={`p-3 rounded-2xl border ${accentClass}`}>
                  <Wrench className="h-6 w-6" />
                </div>
                <h2 className="text-lg font-bold text-zinc-900 dark:text-white">
                  {readyTitle}
                </h2>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-md">
                  {readyDescription}{" "}
                  <code className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-xs">
                    {filePathHint}
                  </code>
                  .
                </p>
              </div>
            </div>
          )}
        </main>

        <FooterSection />
      </div>
    </UserOnlyGuard>
  );
}
