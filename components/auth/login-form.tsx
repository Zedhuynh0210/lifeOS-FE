"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import type { UseEmailVerificationPromptReturn } from "@/hooks/auth/use-email-verification-prompt";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { Button } from "@/components/ui/button";
import GoogleAuthButton from "@/components/auth/google-auth-button";
import { renderGoogleSignInButton, setGoogleAuthCallback } from "@/lib/google-auth";
import { 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowLeft, 
  AlertCircle, 
  CheckCircle2 
} from "lucide-react";

interface LoginFormProps {
  emailVerification: UseEmailVerificationPromptReturn;
  formData: {
    email: string;
    password: string;
    rememberMe: boolean;
  };
  handleChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleSubmit: (e: React.FormEvent) => void;
  setAuthMode: (mode: "login" | "forgot_email" | "reset_password") => void;
  showPassword: boolean;
  setShowPassword: (show: boolean) => void;
  error: string;
  setError: (err: string) => void;
  resetSuccessMessage: string;
  isLoading: boolean;
  isGoogleLoading: boolean;
  formVariants: Variants;
  errorVariants: Variants;
  itemVariants: Variants;
  handleGoogleLogin: (realIdToken?: string) => void;
}

export default function LoginForm({
  emailVerification,
  formData,
  handleChange,
  handleSubmit,
  setAuthMode,
  showPassword,
  setShowPassword,
  error,
  setError,
  resetSuccessMessage,
  isLoading,
  isGoogleLoading,
  formVariants,
  errorVariants,
  itemVariants,
  handleGoogleLogin
}: LoginFormProps) {
  const handleGoogleLoginRef = useRef(handleGoogleLogin);

  useEffect(() => {
    handleGoogleLoginRef.current = handleGoogleLogin;
    setGoogleAuthCallback((credential) => handleGoogleLoginRef.current(credential));
  }, [handleGoogleLogin]);

  useEffect(() => {
    if (isGoogleLoading || isLoading) return;

    let interval: NodeJS.Timeout | undefined;
    const render = () =>
      renderGoogleSignInButton("google-signin-button-overlay-login", (credential) => {
        handleGoogleLoginRef.current(credential);
      });

    if (!render()) {
      interval = setInterval(() => {
        if (render() && interval) {
          clearInterval(interval);
        }
      }, 500);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isGoogleLoading, isLoading]);

  return (
    <motion.form 
      onSubmit={handleSubmit} 
      className="flex flex-col gap-3.5 text-left"
      variants={formVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
    >
      {/* Notification Error/Success Alert */}
      <div className="flex flex-col gap-2">
        <AnimatePresence>
          {resetSuccessMessage && !error && (
            <motion.div
              variants={errorVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="overflow-hidden"
            >
              <div className="flex items-center gap-2.5 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{resetSuccessMessage}</span>
              </div>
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
              <div className="flex items-center gap-2.5 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>
                  {error}
                  {emailVerification.isRequired && (
                    <button
                      type="button"
                      disabled={emailVerification.isSending}
                      onClick={emailVerification.goToVerification}
                      className="ml-1 underline whitespace-nowrap cursor-pointer disabled:opacity-60"
                    >
                      {emailVerification.isSending ? "Sending code..." : "Send code and verify"}
                    </button>
                  )}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Input Fields */}
      <motion.div variants={itemVariants} className="flex flex-col gap-1.5">
        <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Email Address</label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-zinc-500" />
          <input 
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className="w-full pl-10 pr-4 py-3 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 dark:placeholder-zinc-600 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium"
            placeholder="name@example.com"
          />
        </div>
      </motion.div>

      <motion.div variants={itemVariants} className="flex flex-col gap-1.5">
        <div className="flex justify-between items-center">
          <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Password</label>
          <button 
            type="button"
            onClick={() => {
              setAuthMode("forgot_email");
              setError("");
            }}
            className="text-xs text-indigo-500 dark:text-indigo-400 hover:underline font-semibold cursor-pointer"
          >
            Forgot?
          </button>
        </div>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-zinc-500" />
          <input 
            type={showPassword ? "text" : "password"}
            name="password"
            value={formData.password}
            onChange={handleChange}
            className="w-full pl-10 pr-10 py-3 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 dark:placeholder-zinc-600 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium"
            placeholder="••••••••"
          />
          <button 
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors"
          >
            {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
          </button>
        </div>
      </motion.div>

      {/* Remember me */}
      <motion.div variants={itemVariants} className="flex items-center gap-2 mt-1 select-none">
        <input 
          type="checkbox"
          id="rememberMe"
          name="rememberMe"
          checked={formData.rememberMe}
          onChange={handleChange}
          className="h-4 w-4 rounded border-zinc-300 dark:border-zinc-800 text-indigo-600 bg-zinc-50 dark:bg-zinc-950 focus:ring-indigo-500 focus:ring-offset-zinc-100 dark:focus:ring-offset-zinc-900 focus:ring-offset-2 accent-indigo-600 cursor-pointer"
        />
        <label htmlFor="rememberMe" className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300 cursor-pointer">
          Remember me on this device
        </label>
      </motion.div>

      {/* Submit button */}
      <motion.div variants={itemVariants} className="mt-1">
        <Button 
          type="submit" 
          disabled={isLoading || isGoogleLoading}
          className="w-full max-w-xs mx-auto bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/35 transition-all flex justify-center items-center gap-2 group cursor-pointer"
        >
          {isLoading ? (
            <span className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <span>Sign In</span>
              <ArrowLeft className="h-4.5 w-4.5 rotate-180 transition-transform group-hover:translate-x-1" />
            </>
          )}
        </Button>
      </motion.div>

      {/* OR Divider */}
      <motion.div variants={itemVariants} className="flex items-center gap-3 my-1.5 w-full max-w-xs mx-auto">
        <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800/80" />
        <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">
          or
        </span>
        <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800/80" />
      </motion.div>

      {/* Google Login Button */}
      <GoogleAuthButton
        overlayId="google-signin-button-overlay-login"
        isLoading={isLoading}
        isGoogleLoading={isGoogleLoading}
        itemVariants={itemVariants}
        onClick={() => handleGoogleLogin()}
      />

      {/* Switch link */}
      <motion.p variants={itemVariants} className="text-center text-xs text-zinc-500 dark:text-zinc-450 font-semibold mt-2.5">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="text-indigo-500 dark:text-indigo-400 hover:underline hover:text-indigo-455 transition-colors">
          Sign up now
        </Link>
      </motion.p>
    </motion.form>
  );
}
