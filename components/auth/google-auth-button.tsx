"use client";

import { motion, type Variants } from "framer-motion";
import { Button } from "@/components/ui/button";

interface GoogleAuthButtonProps {
  overlayId: string;
  isLoading: boolean;
  isGoogleLoading: boolean;
  itemVariants: Variants;
  onClick: () => void;
}

export default function GoogleAuthButton({
  overlayId,
  isLoading,
  isGoogleLoading,
  itemVariants,
  onClick,
}: GoogleAuthButtonProps) {
  const isDisabled = isLoading || isGoogleLoading;

  return (
    <motion.div
      variants={itemVariants}
      className="group/google w-full flex justify-center relative max-w-xs mx-auto rounded-xl"
    >
      {/* Subtle Ambient Glow on Hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-0.5 rounded-xl bg-gradient-to-r from-[#4285F4]/25 via-[#EA4335]/20 to-[#34A853]/25 opacity-0 blur-md transition-opacity duration-300 group-hover/google:opacity-100"
      />

      <Button
        type="button"
        variant="outline"
        disabled={isDisabled}
        onClick={onClick}
        className="relative w-full overflow-hidden rounded-xl flex items-center justify-center gap-2.5 py-4 bg-white dark:bg-zinc-900/90 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 font-semibold cursor-pointer shadow-sm text-sm transition-all duration-200 ease-out group-hover/google:-translate-y-0.5 group-hover/google:bg-zinc-50 dark:group-hover/google:bg-zinc-800/90 group-hover/google:border-indigo-500/40 dark:group-hover/google:border-indigo-400/40 group-hover/google:text-zinc-900 dark:group-hover/google:text-white group-hover/google:shadow-md group-hover/google:shadow-indigo-500/10 group-active/google:translate-y-0 group-active/google:scale-[0.99]"
      >
        {/* Soft Shimmer Sweep on Hover */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 dark:via-white/10 to-transparent transition-transform duration-700 ease-out group-hover/google:translate-x-full"
        />

        {isGoogleLoading ? (
          <span className="h-5 w-5 border-2 border-zinc-500/30 border-t-zinc-600 dark:border-t-zinc-200 rounded-full animate-spin" />
        ) : (
          <>
            <svg
              className="relative z-10 h-4.5 w-4.5 shrink-0 transition-transform duration-200 group-hover/google:scale-110"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                fill="#EA4335"
              />
            </svg>
            <span className="relative z-10">Continue with Google</span>
          </>
        )}
      </Button>

      {/* Real Google Sign-in SDK overlay */}
      {!isDisabled && (
        <div
          id={overlayId}
          className="absolute inset-0 opacity-0 overflow-hidden cursor-pointer z-10 animate-fade-in"
          style={{ minHeight: "44px" }}
        />
      )}
    </motion.div>
  );
}
