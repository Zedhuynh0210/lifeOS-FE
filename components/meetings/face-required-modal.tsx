"use client";

import Link from "next/link";
import { ArrowRight, ScanFace, X } from "lucide-react";

interface FaceRequiredModalProps {
  open: boolean;
  onClose: () => void;
}

export default function FaceRequiredModal({
  open,
  onClose,
}: FaceRequiredModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Face ID verification required"
      onClick={onClose}
      className="fixed inset-0 z-[110] flex items-center justify-center bg-zinc-950/70 backdrop-blur-xs p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl overflow-hidden p-6 text-center"
      >
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-amber-500" />

        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="h-12 w-12 rounded-2xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto">
          <ScanFace className="h-6 w-6" />
        </div>

        <h2 className="mt-4 text-lg font-extrabold text-zinc-950 dark:text-white">
          Face ID Verification Required
        </h2>

        <p className="mt-2 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
          This meeting requires you to register your portrait and have it
          approved by an Admin before joining.
        </p>

        <div className="mt-6 flex items-center gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 h-10 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-bold cursor-pointer"
          >
            Close
          </button>
          <Link
            href="/profile"
            onClick={onClose}
            className="flex-1 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-sm transition-colors"
          >
            <span>Register Face ID</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
