"use client";

import Link from "next/link";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import BrandLogo from "@/components/ui/brand-logo";
import { Button } from "@/components/ui/button";
import LoginForm from "@/components/auth/login-form";
import ForgotPasswordForm from "@/components/auth/forgot-password-form";
import ResetPasswordForm from "@/components/auth/reset-password-form";
import MockGoogleModal from "@/components/auth/mock-google-modal";
import type { LoginAuthMode, UseLoginReturn } from "@/hooks/auth/use-login";

// Framer Motion Animation Variants
const containerVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: [0.16, 1, 0.3, 1] as const,
      staggerChildren: 0.08
    }
  }
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 15 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: "easeOut" }
  }
};

const errorVariants: Variants = {
  hidden: { opacity: 0, y: -10, height: 0 },
  visible: {
    opacity: 1,
    y: 0,
    height: "auto",
    transition: { type: "spring", stiffness: 500, damping: 30 }
  },
  exit: {
    opacity: 0,
    y: -10,
    height: 0,
    transition: { duration: 0.2 }
  }
};

const formVariants: Variants = {
  hidden: { opacity: 0, x: -20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.3,
      staggerChildren: 0.05
    }
  },
  exit: { opacity: 0, x: 20, transition: { duration: 0.2 } }
};

const AUTH_HEADER_COPY: Record<LoginAuthMode, { title: string; subtitle: string }> = {
  login: {
    title: "Welcome Back",
    subtitle: "Sign in to manage your system"
  },
  forgot_email: {
    title: "Reset Password",
    subtitle: "Enter your email to receive a verification code"
  },
  reset_password: {
    title: "Enter Reset Code",
    subtitle: "Enter the 6-digit code and your new password"
  }
};

interface LoginSuccessStateProps {
  resetSuccessMessage: string;
  redirectPath: string;
  onBackToLoginAfterReset: () => void;
}

function LoginSuccessState({
  resetSuccessMessage,
  redirectPath,
  onBackToLoginAfterReset
}: LoginSuccessStateProps) {
  return (
    <motion.div
      key="success-message"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="text-center flex flex-col items-center justify-center py-6 gap-5"
    >
      <div className="h-16 w-16 bg-emerald-500/10 text-emerald-500 rounded-full border border-emerald-500/20 flex items-center justify-center">
        <CheckCircle2 className="h-8 w-8" />
      </div>
      <div>
        <h3 className="text-xl font-bold text-zinc-900 dark:text-white">
          {resetSuccessMessage ? "Reset Successful!" : "Login Successful!"}
        </h3>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2 max-w-xs mx-auto">
          {resetSuccessMessage ||
            (redirectPath === "/admin"
              ? "Welcome back, Admin. Redirecting you to the Admin Panel..."
              : "Welcome back to Life OS. Redirecting you to your workspace...")}
        </p>
      </div>
      {resetSuccessMessage ? (
        <button
          type="button"
          onClick={onBackToLoginAfterReset}
          className="w-full max-w-xs bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/30 transition-all cursor-pointer mt-4"
        >
          Go to Login
        </button>
      ) : (
        <Link href={redirectPath} className="w-full flex justify-center mt-4">
          <Button className="w-full max-w-xs bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-emerald-600/20 hover:shadow-emerald-600/35 transition-all cursor-pointer">
            {redirectPath === "/admin" ? "Go to Admin Panel" : "Go to Workspace"}
          </Button>
        </Link>
      )}
    </motion.div>
  );
}

export type LoginViewProps = UseLoginReturn;

export default function LoginView({
  formData,
  showPassword,
  setShowPassword,
  error,
  setError,
  success,
  redirectPath,
  isLoading,
  isGoogleLoading,
  isDevelopment,
  showMockGoogle,
  authMode,
  setAuthMode,
  forgotEmail,
  setForgotEmail,
  forgotOtp,
  setForgotOtp,
  newPassword,
  setNewPassword,
  showNewPassword,
  setShowNewPassword,
  resetSuccessMessage,
  setResetSuccessMessage,
  otpAttemptsExceeded,
  isResendingResetOtp,
  resetOtpCooldown,
  emailVerification,
  handleChange,
  handleSubmit,
  handleForgotPasswordSubmit,
  handleResetPasswordSubmit,
  handleResendResetOtp,
  handleGoogleLoginClick,
  handleMockGoogleSelect,
  handleCloseMockGoogle,
  handleBackToLoginAfterReset
}: LoginViewProps) {
  const headerCopy = AUTH_HEADER_COPY[authMode];

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 flex flex-col items-center justify-center relative overflow-hidden px-4 pt-16 pb-12 sm:py-12 transition-colors duration-300">
      {/* Background Decorative Ambient Blurs */}
      <div className="absolute top-1/4 right-1/4 w-[400px] h-[400px] bg-indigo-600/5 dark:bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/4 w-[350px] h-[350px] bg-emerald-600/5 dark:bg-emerald-500/5 rounded-full blur-[90px] pointer-events-none" />

      {/* Floating Home Link */}
      <Link
        href="/"
        className="absolute top-4 left-4 sm:top-6 sm:left-6 inline-flex items-center gap-2 text-sm font-semibold text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors group z-10"
      >
        <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
        <span>Back to main</span>
      </Link>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className={`w-full transition-all duration-500 relative z-10 ${
          authMode === "reset_password" ? "max-w-xl" : "max-w-md"
        }`}
      >
        {/* Glow Border Effect wrapper */}
        <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/5 via-violet-500/5 to-emerald-500/5 rounded-2xl blur-xl opacity-60 scale-[1.01] -z-10" />

        <div className="bg-white/70 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl shadow-2xl p-6 backdrop-blur-md transition-colors duration-300">
          {/* Header */}
          <div className="flex flex-col items-center text-center mb-5">
            <BrandLogo size="lg" className="mb-3 drop-shadow-md" />
            <motion.h2
              variants={itemVariants}
              className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white"
            >
              {headerCopy.title}
            </motion.h2>
            <motion.p
              variants={itemVariants}
              className="text-zinc-500 dark:text-zinc-400 text-sm mt-2"
            >
              {headerCopy.subtitle}
            </motion.p>
          </div>

          <AnimatePresence mode="wait">
            {success ? (
              <LoginSuccessState
                resetSuccessMessage={resetSuccessMessage}
                redirectPath={redirectPath}
                onBackToLoginAfterReset={handleBackToLoginAfterReset}
              />
            ) : authMode === "login" ? (
              <LoginForm
                formData={formData}
                handleChange={handleChange}
                handleSubmit={handleSubmit}
                setAuthMode={setAuthMode}
                showPassword={showPassword}
                setShowPassword={setShowPassword}
                error={error}
                setError={setError}
                resetSuccessMessage={resetSuccessMessage}
                emailVerification={emailVerification}
                isLoading={isLoading}
                isGoogleLoading={isGoogleLoading}
                formVariants={formVariants}
                errorVariants={errorVariants}
                itemVariants={itemVariants}
                handleGoogleLogin={handleGoogleLoginClick}
              />
            ) : authMode === "forgot_email" ? (
              <ForgotPasswordForm
                forgotEmail={forgotEmail}
                setForgotEmail={setForgotEmail}
                handleForgotPasswordSubmit={handleForgotPasswordSubmit}
                setAuthMode={setAuthMode}
                error={error}
                setError={setError}
                isLoading={isLoading}
                formVariants={formVariants}
                errorVariants={errorVariants}
              />
            ) : (
              <ResetPasswordForm
                forgotEmail={forgotEmail}
                forgotOtp={forgotOtp}
                setForgotOtp={setForgotOtp}
                newPassword={newPassword}
                setNewPassword={setNewPassword}
                showNewPassword={showNewPassword}
                setShowNewPassword={setShowNewPassword}
                handleResetPasswordSubmit={handleResetPasswordSubmit}
                setAuthMode={setAuthMode}
                error={error}
                setError={setError}
                resetSuccessMessage={resetSuccessMessage}
                setResetSuccessMessage={setResetSuccessMessage}
                otpAttemptsExceeded={otpAttemptsExceeded}
                isResendingResetOtp={isResendingResetOtp}
                resetOtpCooldown={resetOtpCooldown}
                onResendOtp={handleResendResetOtp}
                isLoading={isLoading}
                formVariants={formVariants}
                errorVariants={errorVariants}
              />
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Mock Google Modal - chỉ hoạt động ở môi trường development */}
      {isDevelopment && (
        <MockGoogleModal
          showModal={showMockGoogle}
          onClose={handleCloseMockGoogle}
          onSelectAccount={handleMockGoogleSelect}
        />
      )}
    </div>
  );
}
