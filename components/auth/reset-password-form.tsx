"use client";

import { motion, AnimatePresence, type Variants } from "framer-motion";
import { Button } from "@/components/ui/button";
import { formatCountdown } from "@/lib/otp";
import { Mail, Lock, Sparkles, Eye, EyeOff, ArrowLeft, AlertCircle, CheckCircle2, RotateCcw } from "lucide-react";

interface ResetPasswordFormProps {
  forgotEmail: string;
  forgotOtp: string;
  setForgotOtp: (otp: string) => void;
  newPassword: string;
  setNewPassword: (password: string) => void;
  showNewPassword: boolean;
  setShowNewPassword: (show: boolean) => void;
  handleResetPasswordSubmit: (e: React.FormEvent) => void;
  onResendOtp: () => void;
  setAuthMode: (mode: "login" | "forgot_email" | "reset_password") => void;
  error: string;
  setError: (err: string) => void;
  resetSuccessMessage: string;
  setResetSuccessMessage: (msg: string) => void;
  otpAttemptsExceeded: boolean;
  isResendingResetOtp: boolean;
  resetOtpCooldown: number;
  isLoading: boolean;
  formVariants: Variants;
  errorVariants: Variants;
}

export default function ResetPasswordForm({
  forgotEmail,
  forgotOtp,
  setForgotOtp,
  newPassword,
  setNewPassword,
  showNewPassword,
  setShowNewPassword,
  handleResetPasswordSubmit,
  onResendOtp,
  setAuthMode,
  error,
  setError,
  resetSuccessMessage,
  setResetSuccessMessage,
  otpAttemptsExceeded,
  isResendingResetOtp,
  resetOtpCooldown,
  isLoading,
  formVariants,
  errorVariants
}: ResetPasswordFormProps) {
  return (
    <motion.form 
      onSubmit={handleResetPasswordSubmit} 
      className="flex flex-col gap-5 text-left"
      variants={formVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
    >
      {/* Error/Info Alert */}
      <div className="flex flex-col gap-2">
        <AnimatePresence>
          {resetSuccessMessage && !error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2.5 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 dark:text-emerald-400 text-xs font-semibold"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{resetSuccessMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>
        <AnimatePresence>
          {error && (
            <motion.div
              variants={errorVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="overflow-hidden"
            >
              <div className="flex items-center gap-2.5 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-550 dark:text-red-400 text-xs font-semibold">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex flex-col gap-5">
        {/* Row 1: Email and OTP in 2 columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Email (Disabled placeholder) */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-zinc-400 dark:text-zinc-600" />
              <input 
                type="email"
                value={forgotEmail}
                disabled
                className="w-full pl-10 pr-4 py-3 bg-zinc-100 dark:bg-zinc-950/20 border border-zinc-200 dark:border-zinc-900 rounded-xl text-zinc-500 text-sm font-medium cursor-not-allowed"
              />
            </div>
          </div>

          {/* Verification Code */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Verification Code (OTP)</label>
            <div className="relative">
              <Sparkles className="absolute left-3 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-zinc-500" />
              <input 
                type="text"
                maxLength={6}
                value={forgotOtp}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, "");
                  setForgotOtp(val);
                  if (error) setError("");
                }}
                className="w-full pl-10 pr-4 py-3 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 dark:placeholder-zinc-600 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium tracking-[0.2em] font-mono text-center"
                placeholder="123456"
                required
              />
            </div>
          </div>
        </div>

        {/* Row 2: New Password (full width) */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-zinc-500 dark:text-zinc-455 uppercase tracking-wider">New Password</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-zinc-500" />
            <input 
              type={showNewPassword ? "text" : "password"}
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                if (error) setError("");
              }}
              className="w-full pl-10 pr-10 py-3 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 dark:placeholder-zinc-650 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium"
              placeholder="••••••••"
              required
            />
            <button 
              type="button"
              onClick={() => setShowNewPassword(!showNewPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              {showNewPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
            </button>
          </div>
        </div>

        {/* Row 3: Buttons */}
        <div className="flex flex-col gap-3 mt-2">
          <Button 
            type="submit" 
            disabled={isLoading}
            className="w-full max-w-xs mx-auto bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/35 transition-all flex justify-center items-center gap-2 group cursor-pointer"
          >
            {isLoading ? (
              <span className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <span>Reset Password</span>
                <ArrowLeft className="h-4.5 w-4.5 rotate-180 transition-transform group-hover:translate-x-1" />
              </>
            )}
          </Button>
          <button
            type="button"
            disabled={isResendingResetOtp || isLoading || resetOtpCooldown > 0}
            onClick={onResendOtp}
            className={`text-xs font-semibold flex items-center justify-center gap-1.5 transition-all py-2.5 rounded-xl border mx-auto px-4 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
              otpAttemptsExceeded && resetOtpCooldown === 0
                ? "w-full max-w-xs border-amber-500/40 bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 font-bold shadow-sm ring-2 ring-amber-500/30 animate-pulse"
                : "border-transparent text-indigo-500 dark:text-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-300 hover:bg-zinc-100 dark:hover:bg-zinc-900/60"
            }`}
          >
            <RotateCcw className={`h-3.5 w-3.5 ${isResendingResetOtp ? "animate-spin" : ""}`} />
            <span>
              {isResendingResetOtp
                ? "Sending new OTP..."
                : resetOtpCooldown > 0
                  ? `Resend code in ${formatCountdown(resetOtpCooldown)}`
                  : otpAttemptsExceeded
                    ? "Request New OTP"
                    : "Resend OTP"}
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthMode("login");
              setError("");
              setResetSuccessMessage("");
            }}
            className="text-xs text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-white font-semibold transition-colors mt-1 cursor-pointer"
          >
            Back to Login
          </button>
        </div>
      </div>
    </motion.form>
  );
}
