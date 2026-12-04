"use client";

import { motion, AnimatePresence, type Variants } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Mail, ArrowLeft, AlertCircle } from "lucide-react";

interface ForgotPasswordFormProps {
  forgotEmail: string;
  setForgotEmail: (email: string) => void;
  handleForgotPasswordSubmit: (e: React.FormEvent) => void;
  setAuthMode: (mode: "login" | "forgot_email" | "reset_password") => void;
  error: string;
  setError: (err: string) => void;
  isLoading: boolean;
  formVariants: Variants;
  errorVariants: Variants;
}

export default function ForgotPasswordForm({
  forgotEmail,
  setForgotEmail,
  handleForgotPasswordSubmit,
  setAuthMode,
  error,
  setError,
  isLoading,
  formVariants,
  errorVariants
}: ForgotPasswordFormProps) {
  return (
    <motion.form 
      onSubmit={handleForgotPasswordSubmit} 
      className="flex flex-col gap-5 text-left"
      variants={formVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
    >
      {/* Error Alert */}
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

      {/* Email Input */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Email Address</label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-zinc-500" />
          <input 
            type="email"
            value={forgotEmail}
            onChange={(e) => {
              setForgotEmail(e.target.value);
              if (error) setError("");
            }}
            className="w-full pl-10 pr-4 py-3 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 dark:placeholder-zinc-600 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium"
            placeholder="name@example.com"
            required
          />
        </div>
      </div>

      {/* Buttons */}
      <div className="mt-2 flex flex-col gap-3">
        <Button 
          type="submit" 
          disabled={isLoading}
          className="w-full max-w-xs mx-auto bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/35 transition-all flex justify-center items-center gap-2 group cursor-pointer"
        >
          {isLoading ? (
            <span className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <span>Send Code</span>
              <ArrowLeft className="h-4.5 w-4.5 rotate-180 transition-transform group-hover:translate-x-1" />
            </>
          )}
        </Button>
        <button
          type="button"
          onClick={() => {
            setAuthMode("login");
            setError("");
          }}
          className="text-xs text-zinc-550 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-white font-semibold transition-colors mt-1 cursor-pointer"
        >
          Back to Login
        </button>
      </div>
    </motion.form>
  );
}
