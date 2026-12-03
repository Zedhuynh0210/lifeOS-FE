"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import Navbar from "@/components/navbar";
import FooterSection from "@/components/landing/footer-section";
import UserOnlyGuard from "@/components/auth/user-only-guard";
import KanbanBoard from "@/components/tasks/kanban-board";
import { getCookie } from "@/lib/cookies";

export default function TasksPage() {
  const router = useRouter();
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  useEffect(() => {
    const token = getCookie("token");
    if (!token) {
      router.replace("/login?redirect=/tasks");
      return;
    }
    setIsCheckingAuth(false);
  }, [router]);

  return (
    <UserOnlyGuard>
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 flex flex-col justify-between transition-colors duration-300">
        <Navbar />

        <main className="flex-1 pt-24 pb-20 px-4 sm:px-6 max-w-7xl w-full mx-auto">
          {isCheckingAuth ? (
            <div className="min-h-[55vh] flex flex-col items-center justify-center gap-3 text-zinc-500 dark:text-zinc-400">
              <Loader2 className="h-7 w-7 text-indigo-600 animate-spin" />
              <p className="text-sm font-semibold">Loading tasks board...</p>
            </div>
          ) : (
            <KanbanBoard />
          )}
        </main>

        <FooterSection />
      </div>
    </UserOnlyGuard>
  );
}
