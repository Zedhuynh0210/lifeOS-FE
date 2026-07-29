"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Lock } from "lucide-react";

export default function CtaSection() {
  return (
    <section className="relative px-6 py-24 md:py-32 bg-zinc-950 text-white text-center overflow-hidden border-t border-zinc-900">
      {/* Decorative Glow */}
      <div className="absolute inset-0 bg-gradient-to-b from-indigo-950/40 via-transparent to-transparent pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="relative max-w-3xl mx-auto flex flex-col items-center gap-6 z-10">
        <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-full border border-indigo-500/20">
          <Lock className="h-6 w-6" />
        </div>
        <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
          Your dashboard, 100% secure
        </h2>
        <p className="text-zinc-400 text-base sm:text-lg max-w-xl">
          Create your secure, centralized database dashboard and start organizing your habits, tasks, and notes today.
        </p>
        <div className="mt-4 w-full sm:w-auto">
          <Link href="/register">
            <Button className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-8 py-6 rounded-xl shadow-lg shadow-indigo-600/30 transition-all duration-200">
              Build Your System Now
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
