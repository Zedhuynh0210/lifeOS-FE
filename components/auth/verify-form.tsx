"use client";

import type { MutableRefObject } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { Button } from "@/components/ui/button";
import { formatCountdown } from "@/lib/otp";
import { ArrowLeft, AlertCircle, CheckCircle2, RotateCcw } from "lucide-react";

interface VerifyFormProps {
  otp: string[];
  timeLeft: number;
  error: string;
  otpAttemptsExceeded: boolean;
  infoMessage: string;
  isLoading: boolean;
  inputRefs: MutableRefObject<Array<HTMLInputElement | null>>;
  handleChange: (index: number, value: string) => void;
  handleKeyDown: (index: number, e: React.KeyboardEvent<HTMLInputElement>) => void;
  handlePaste: (e: React.ClipboardEvent<HTMLInputElement>) => void;
  handleSubmit: (e: React.FormEvent) => void;
  handleResend: () => void;
  itemVariants: Variants;
  errorVariants: Variants;
}

export default function VerifyForm({
  otp,
  timeLeft,
  error,
  otpAttemptsExceeded,
  infoMessage,
  isLoading,
  inputRefs,
  handleChange,
  handleKeyDown,
  handlePaste,
  handleSubmit,
  handleResend,
  itemVariants,
  errorVariants
}: VerifyFormProps) {
  return (
    <motion.form 
      onSubmit={handleSubmit} 
      className="flex flex-col gap-6 text-left"
      initial="hidden"
      animate="visible"
      exit="exit"
    >
      {/* Alert Notices */}
      <div className="flex flex-col gap-2.5">
        <AnimatePresence>
          {error && (
            <motion.div
              variants={errorVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="overflow-hidden"
            >
              <div className="flex items-center gap-2.5 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-500 dark:text-red-400 text-xs font-semibold">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {infoMessage && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2.5 p-3 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-500 dark:text-indigo-400 text-xs font-semibold"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{infoMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 6-Digit OTP Box Grid */}
      <motion.div variants={itemVariants} className="flex justify-center gap-3">
        {otp.map((digit, index) => (
          <input
            key={index}
            ref={el => { inputRefs.current[index] = el; }}
            type="text"
            maxLength={1}
            value={digit}
            onChange={e => handleChange(index, e.target.value)}
            onKeyDown={e => handleKeyDown(index, e)}
            onPaste={handlePaste}
            className="w-12 h-14 text-center text-xl font-bold bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-800 dark:text-zinc-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-mono"
          />
        ))}
      </motion.div>

      {/* Submit Button */}
      <motion.div variants={itemVariants} className="mt-2 flex flex-col gap-4">
        <Button 
          type="submit" 
          disabled={isLoading}
          className="w-full max-w-xs mx-auto bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/35 transition-all flex justify-center items-center gap-2 group cursor-pointer"
        >
          {isLoading ? (
            <span className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <span>Verify Account</span>
              <ArrowLeft className="h-4.5 w-4.5 rotate-180 transition-transform group-hover:translate-x-1" />
            </>
          )}
        </Button>

        {/* Resend Action */}
        <button
          type="button"
          onClick={handleResend}
          disabled={timeLeft > 0 || isLoading}
          className={`text-xs font-semibold flex items-center justify-center gap-1.5 transition-all py-2.5 rounded-xl border mx-auto px-4 ${
            timeLeft > 0
              ? "border-transparent text-zinc-550 dark:text-zinc-500 cursor-not-allowed bg-transparent"
              : otpAttemptsExceeded
                ? "w-full max-w-xs border-amber-500/40 bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 font-bold shadow-sm ring-2 ring-amber-500/30 animate-pulse cursor-pointer"
                : "border-transparent text-indigo-500 dark:text-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-300 hover:bg-zinc-100 dark:hover:bg-zinc-900/60 cursor-pointer"
          }`}
        >
          <RotateCcw className={`h-3.5 w-3.5 ${timeLeft > 0 ? "" : "animate-spin-slow"}`} />
          {timeLeft > 0 ? (
            <span>Resend code in {formatCountdown(timeLeft)}</span>
          ) : otpAttemptsExceeded ? (
            <span>Request New OTP</span>
          ) : (
            <span>Resend OTP</span>
          )}
        </button>
      </motion.div>
    </motion.form>
  );
}
