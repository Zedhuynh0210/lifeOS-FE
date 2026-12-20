"use client";

import Link from "next/link";
import BrandLogo from "@/components/ui/brand-logo";

export default function FooterSection() {
  return (
    <footer className="bg-white dark:bg-zinc-950 border-t border-zinc-200/50 dark:border-zinc-850/80 pt-16 pb-12 px-6">
      <div className="max-w-7xl mx-auto flex flex-col gap-12">
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 text-left">
          {/* Column 1: Introduction */}
          <div className="md:col-span-5 flex flex-col gap-4">
            <Link href="/" className="flex items-center gap-2.5 group w-max">
              <BrandLogo size="sm" className="group-hover:scale-105 transition-transform" />
              <span className="font-bold text-lg text-zinc-900 dark:text-white">
                Life<span className="text-indigo-600 dark:text-indigo-400">OS</span>
              </span>
            </Link>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed max-w-sm">
              Life OS is your ultimate personal dashboard. Centralize your daily agenda, build lasting habits, and connect your thoughts in a private, modern second brain.
            </p>
          </div>

          {/* Column 2: Product Menus */}
          <div className="md:col-span-2 flex flex-col gap-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-450 dark:text-zinc-500">Product</h4>
            <ul className="flex flex-col gap-2.5 text-sm font-medium">
              <li><a href="#overview" className="text-zinc-600 dark:text-zinc-400 hover:text-indigo-600 transition-colors">Overview</a></li>
              <li><a href="#tasks" className="text-zinc-600 dark:text-zinc-400 hover:text-indigo-600 transition-colors">Tasks & Planner</a></li>
              <li><a href="#habits" className="text-zinc-600 dark:text-zinc-400 hover:text-indigo-600 transition-colors">Habits Routine</a></li>
              <li><a href="#notes" className="text-zinc-600 dark:text-zinc-400 hover:text-indigo-600 transition-colors">Second Brain</a></li>
            </ul>
          </div>

          {/* Column 3: Legal Menus */}
          <div className="md:col-span-2 flex flex-col gap-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-450 dark:text-zinc-500">Legal</h4>
            <ul className="flex flex-col gap-2.5 text-sm font-medium">
              <li><a href="#" className="text-zinc-600 dark:text-zinc-400 hover:text-indigo-600 transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="text-zinc-600 dark:text-zinc-400 hover:text-indigo-600 transition-colors">Terms of Service</a></li>
              <li><a href="#" className="text-zinc-600 dark:text-zinc-400 hover:text-indigo-600 transition-colors">Security Info</a></li>
              <li><a href="#" className="text-zinc-600 dark:text-zinc-400 hover:text-indigo-600 transition-colors">Contact Support</a></li>
            </ul>
          </div>

          {/* Column 4: Mini Map Location */}
          <div className="md:col-span-3 flex flex-col gap-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-450 dark:text-zinc-500">Location Map</h4>
            <div className="w-full overflow-hidden rounded-xl border border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-900/50 shadow-sm">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3918.6099415304643!2d106.80730807451786!3d10.841132857997916!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31752731176b07b1%3A0xb752b24b379bae5e!2sFPT%20University%20HCMC!5e0!3m2!1sen!2s!4v1784814856820!5m2!1sen!2s"
                className="w-full h-40 border-0"
                allowFullScreen
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-8 border-t border-zinc-250/50 dark:border-zinc-800/60 text-xs text-zinc-450 dark:text-zinc-500 font-medium">
          <span>&copy; {new Date().getFullYear()} LifeOS. All rights reserved.</span>
          <span>Crafted with passion for personal productivity.</span>
        </div>
      </div>
    </footer>
  );
}
