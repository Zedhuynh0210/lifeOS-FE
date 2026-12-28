"use client";

import Link from "next/link";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import BrandLogo from "@/components/ui/brand-logo";
import { Button } from "@/components/ui/button";
import RegisterForm from "@/components/auth/register-form";
import TermsModal from "@/components/auth/terms-modal";
import MockGoogleModal from "@/components/auth/mock-google-modal";
import type { UseRegisterReturn } from "@/hooks/auth/use-register";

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

interface RegisterSuccessStateProps {
  isGoogleSuccess: boolean;
  redirectPath: string;
}

function RegisterSuccessState({
  isGoogleSuccess,
  redirectPath
}: RegisterSuccessStateProps) {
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
          {isGoogleSuccess ? "Login Successful!" : "Registration Successful!"}
        </h3>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2 max-w-xs mx-auto">
          {isGoogleSuccess
            ? redirectPath === "/admin"
              ? "Welcome back, Admin. Redirecting you to the Admin Panel..."
              : "Welcome back to Life OS. Redirecting you to your workspace..."
            : "Please check your email for the verification code. Redirecting you to verification page..."}
        </p>
      </div>
      {isGoogleSuccess ? (
        <Link href={redirectPath} className="w-full flex justify-center mt-4">
          <Button className="w-full max-w-xs bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-emerald-600/20 hover:shadow-emerald-600/35 transition-all cursor-pointer">
            {redirectPath === "/admin" ? "Go to Admin Panel" : "Go to Workspace"}
          </Button>
        </Link>
      ) : (
        <Link href="/verify" className="w-full flex justify-center mt-4">
          <Button className="w-full max-w-xs bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-emerald-600/20 hover:shadow-emerald-600/30 transition-all cursor-pointer">
            Proceed to Verification
          </Button>
        </Link>
      )}
    </motion.div>
  );
}

export type RegisterViewProps = UseRegisterReturn;

export default function RegisterView({
  formData,
  showPassword,
  setShowPassword,
  showConfirmPassword,
  setShowConfirmPassword,
  error,
  canResumeVerification,
  success,
  redirectPath,
  isGoogleSuccess,
  isLoading,
  isGoogleLoading,
  isDevelopment,
  showTermsModal,
  setShowTermsModal,
  showMockGoogle,
  handleChange,
  handleSubmit,
  acceptTerms,
  handleGoogleLoginClick,
  handleMockGoogleSelect,
  handleCloseMockGoogle
}: RegisterViewProps) {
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
        className="w-full max-w-2xl relative z-10"
      >
        {/* Glow Border Effect wrapper */}
        <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/5 via-violet-500/5 to-emerald-500/5 rounded-2xl blur-xl opacity-60 scale-[1.01] -z-10" />

        <div className="bg-white/70 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl shadow-2xl p-6 md:p-8 backdrop-blur-md transition-colors duration-300">
          {/* Header */}
          <div className="flex flex-col items-center text-center mb-8">
            <BrandLogo size="xl" className="mb-4 drop-shadow-md" />
            <motion.h2
              variants={itemVariants}
              className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white"
            >
              Create an Account
            </motion.h2>
            <motion.p
              variants={itemVariants}
              className="text-zinc-500 dark:text-zinc-400 text-sm mt-2"
            >
              Join Life OS to centralize your workflow
            </motion.p>
          </div>

          <AnimatePresence mode="wait">
            {!success ? (
              <RegisterForm
                formData={formData}
                handleChange={handleChange}
                handleSubmit={handleSubmit}
                showPassword={showPassword}
                setShowPassword={setShowPassword}
                showConfirmPassword={showConfirmPassword}
                setShowConfirmPassword={setShowConfirmPassword}
                error={error}
                canResumeVerification={canResumeVerification}
                isLoading={isLoading}
                isGoogleLoading={isGoogleLoading}
                setShowTermsModal={setShowTermsModal}
                itemVariants={itemVariants}
                errorVariants={errorVariants}
                handleGoogleLogin={handleGoogleLoginClick}
              />
            ) : (
              <RegisterSuccessState
                isGoogleSuccess={isGoogleSuccess}
                redirectPath={redirectPath}
              />
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Terms & Conditions Modal */}
      <TermsModal
        showTermsModal={showTermsModal}
        setShowTermsModal={setShowTermsModal}
        onAccept={acceptTerms}
      />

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
