"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { Button } from "@/components/ui/button";
import GoogleAuthButton from "@/components/auth/google-auth-button";
import { renderGoogleSignInButton, setGoogleAuthCallback } from "@/lib/google-auth";
import { 
  User, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowLeft, 
  AlertCircle 
} from "lucide-react";

interface RegisterFormProps {
  formData: {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
    agreeToTerms: boolean;
  };
  handleChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleSubmit: (e: React.FormEvent) => void;
  showPassword: boolean;
  setShowPassword: (show: boolean) => void;
  showConfirmPassword: boolean;
  setShowConfirmPassword: (show: boolean) => void;
  error: string;
  canResumeVerification: boolean;
  isLoading: boolean;
  isGoogleLoading: boolean;
  setShowTermsModal: (show: boolean) => void;
  itemVariants: Variants;
  errorVariants: Variants;
  handleGoogleLogin: (realIdToken?: string) => void;
}

export default function RegisterForm({
  formData,
  handleChange,
  handleSubmit,
  showPassword,
  setShowPassword,
  showConfirmPassword,
  setShowConfirmPassword,
  error,
  canResumeVerification,
  isLoading,
  isGoogleLoading,
  setShowTermsModal,
  itemVariants,
  errorVariants,
  handleGoogleLogin
}: RegisterFormProps) {
  const handleGoogleLoginRef = useRef(handleGoogleLogin);

  useEffect(() => {
    handleGoogleLoginRef.current = handleGoogleLogin;
    setGoogleAuthCallback((credential) => handleGoogleLoginRef.current(credential));
  }, [handleGoogleLogin]);

  useEffect(() => {
    if (isGoogleLoading || isLoading) return;

    let interval: NodeJS.Timeout | undefined;
    const render = () =>
      renderGoogleSignInButton("google-signin-button-overlay-register", (credential) => {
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
      className="flex flex-col gap-5 text-left"
      initial="hidden"
      animate="visible"
      exit="exit"
    >
      {/* Notification Error Alert */}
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
              <span>
                {error}
                {canResumeVerification && (
                  <Link href="/verify" className="ml-1 underline whitespace-nowrap">
                    Enter code
                  </Link>
                )}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Inputs Grid layout (2 columns on desktop) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
        {/* Left Column: Name & Email */}
        <div className="flex flex-col gap-4">
          <motion.div variants={itemVariants} className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Full Name</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-zinc-500" />
              <input 
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-3 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 dark:placeholder-zinc-600 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium"
                placeholder="John Doe"
              />
            </div>
          </motion.div>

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
        </div>

        {/* Right Column: Passwords */}
        <div className="flex flex-col gap-4">
          <motion.div variants={itemVariants} className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Password</label>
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

          <motion.div variants={itemVariants} className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Confirm Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-zinc-500" />
              <input 
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                className="w-full pl-10 pr-10 py-3 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 dark:placeholder-zinc-600 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium"
                placeholder="••••••••"
              />
              <button 
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors"
              >
                {showConfirmPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
              </button>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Terms and conditions */}
      <motion.div variants={itemVariants} className="flex items-center gap-2 mt-1 select-none">
        <input 
          type="checkbox"
          id="agreeToTerms"
          name="agreeToTerms"
          checked={formData.agreeToTerms}
          onChange={handleChange}
          className="h-4 w-4 rounded border-zinc-300 dark:border-zinc-800 text-indigo-600 bg-zinc-50 dark:bg-zinc-950 focus:ring-indigo-500 focus:ring-offset-zinc-100 dark:focus:ring-offset-zinc-900 focus:ring-offset-2 accent-indigo-600 cursor-pointer"
        />
        <label htmlFor="agreeToTerms" className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300 cursor-pointer">
          I agree to the{" "}
          <span
            role="button"
            tabIndex={0}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setShowTermsModal(true);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setShowTermsModal(true);
              }
            }}
            className="text-indigo-500 dark:text-indigo-400 hover:underline cursor-pointer"
          >
            Terms & Conditions
          </span>
        </label>
      </motion.div>

      {/* Submit button */}
      <motion.div variants={itemVariants} className="mt-2">
        <Button 
          type="submit" 
          disabled={!formData.agreeToTerms || isLoading || isGoogleLoading}
          className={`w-full max-w-xs mx-auto font-bold py-4 rounded-xl transition-all flex justify-center items-center gap-2 group ${
            formData.agreeToTerms
              ? "bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-600/25 hover:shadow-indigo-600/40 cursor-pointer"
              : "bg-zinc-300 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-500 shadow-none cursor-not-allowed opacity-70"
          }`}
        >
          {isLoading ? (
            <span className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <span>Get Started</span>
              <ArrowLeft className={`h-4.5 w-4.5 rotate-180 transition-transform ${formData.agreeToTerms ? "group-hover:translate-x-1" : ""}`} />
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
        overlayId="google-signin-button-overlay-register"
        isLoading={isLoading}
        isGoogleLoading={isGoogleLoading}
        itemVariants={itemVariants}
        onClick={() => handleGoogleLogin()}
      />

      {/* Switch link */}
      <motion.p variants={itemVariants} className="text-center text-xs text-zinc-500 dark:text-zinc-450 font-semibold mt-4">
        Already have an account?{" "}
        <Link href="/login" className="text-indigo-500 dark:text-indigo-400 hover:underline hover:text-zinc-300 transition-colors">
          Login here
        </Link>
      </motion.p>
    </motion.form>
  );
}
