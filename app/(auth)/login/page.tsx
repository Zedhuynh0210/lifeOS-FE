"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import apiClient from "@/lib/axios";
import { setCookie } from "@/lib/cookies";
import { 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowLeft, 
  Sparkles, 
  AlertCircle, 
  CheckCircle2 
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  // Login form states
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Forgot / Reset password states
  const [authMode, setAuthMode] = useState<"login" | "forgot_email" | "reset_password">("login");
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotOtp, setForgotOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [resetSuccessMessage, setResetSuccessMessage] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
    if (error) setError("");
    if (resetSuccessMessage) setResetSuccessMessage("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validations
    if (!formData.email.trim()) {
      setError("Email is required");
      return;
    }
    if (!formData.password) {
      setError("Password is required");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const response = await apiClient.post("users/login", {
        email: formData.email,
        password: formData.password
      });

      const data = response.data;
      if (data.success) {
        // Save JWT token in client-side cookies
        const cookieDays = formData.rememberMe ? 30 : 7;
        setCookie("token", data.token, cookieDays);

        setSuccess(true);
        setError("");

        // Auto navigate to homepage after 2 seconds
        setTimeout(() => {
          router.push("/");
        }, 2000);
      } else {
        setError(data.message || "Login failed");
      }
    } catch (err: any) {
      const errMsg = err.response?.data?.message || err.message || "An error occurred during login";
      setError(errMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail.trim()) {
      setError("Email is required");
      return;
    }
    setIsLoading(true);
    setError("");
    try {
      const response = await apiClient.post("users/forgot-password", {
        email: forgotEmail
      });
      const data = response.data;
      if (data.success === true || data.success === 'true' || response.status === 200) {
        setResetSuccessMessage(data.message || "Password reset code has been sent to your email.");
        setError("");
        setSuccess(false);
        setAuthMode("reset_password");
      } else {
        setError(data.message || "Failed to send reset code");
      }
    } catch (err: any) {
      const errMsg = err.response?.data?.message || err.message || "An error occurred";
      setError(errMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotOtp.trim()) {
      setError("Verification code is required");
      return;
    }
    if (forgotOtp.length !== 6) {
      setError("Verification code must be exactly 6 digits");
      return;
    }
    if (!newPassword) {
      setError("New password is required");
      return;
    }
    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters");
      return;
    }
    setIsLoading(true);
    setError("");
    try {
      const response = await apiClient.post("users/reset-password", {
        email: forgotEmail,
        otp: forgotOtp,
        newPassword: newPassword
      });
      const data = response.data;
      if (data.success === true || data.success === 'true' || response.status === 200) {
        setForgotOtp("");
        setNewPassword("");
        setResetSuccessMessage(data.message || "Password reset successfully. You can now login with your new password.");
        setError("");
        setSuccess(false);
        setAuthMode("login");
      } else {
        setError(data.message || "Failed to reset password");
      }
    } catch (err: any) {
      const errMsg = err.response?.data?.message || err.message || "An error occurred";
      setError(errMsg);
    } finally {
      setIsLoading(false);
    }
  };

  // Framer Motion Animation Variants
  const containerVariants: any = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { 
        duration: 0.6, 
        ease: [0.16, 1, 0.3, 1] as any, // Custom cubic bezier
        staggerChildren: 0.08
      }
    }
  };

  const itemVariants: any = {
    hidden: { opacity: 0, y: 15 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.4, ease: "easeOut" }
    }
  };

  const errorVariants: any = {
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

  const formVariants: any = {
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

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 flex flex-col items-center justify-center relative overflow-hidden px-4 py-12">
      {/* Background Decorative Ambient Blurs */}
      <div className="absolute top-1/4 right-1/4 w-[400px] h-[400px] bg-indigo-600/10 dark:bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/4 w-[350px] h-[350px] bg-emerald-600/10 dark:bg-emerald-500/5 rounded-full blur-[90px] pointer-events-none" />

      {/* Floating Home Link */}
      <Link href="/" className="absolute top-6 left-6 inline-flex items-center gap-2 text-sm font-semibold text-zinc-400 hover:text-white transition-colors group z-10">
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
        <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/10 via-violet-500/10 to-emerald-500/10 rounded-2xl blur-xl opacity-60 scale-[1.01] -z-10" />

        <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl shadow-2xl p-6 backdrop-blur-md">
          {/* Header */}
          <div className="flex flex-col items-center text-center mb-5">
            <div className="p-2.5 bg-indigo-500/10 text-indigo-400 rounded-xl border border-indigo-500/20 mb-2">
              <Sparkles className="h-5.5 w-5.5" />
            </div>
            <motion.h2 variants={itemVariants} className="text-3xl font-extrabold tracking-tight">
              {authMode === "login" && "Welcome Back"}
              {authMode === "forgot_email" && "Reset Password"}
              {authMode === "reset_password" && "Enter Reset Code"}
            </motion.h2>
            <motion.p variants={itemVariants} className="text-zinc-455 text-sm mt-2">
              {authMode === "login" && "Sign in to manage your system"}
              {authMode === "forgot_email" && "Enter your email to receive a verification code"}
              {authMode === "reset_password" && "Enter the 6-digit code and your new password"}
            </motion.p>
          </div>

          <AnimatePresence mode="wait">
            {success ? (
              // Success Screen with beautiful animations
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
                  <h3 className="text-xl font-bold text-white">
                    {resetSuccessMessage ? "Reset Successful!" : "Login Successful!"}
                  </h3>
                  <p className="text-sm text-zinc-400 mt-2 max-w-xs mx-auto">
                    {resetSuccessMessage || "Welcome back to Life OS. Redirecting you to your workspace..."}
                  </p>
                </div>
                {resetSuccessMessage ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSuccess(false);
                      setResetSuccessMessage("");
                      setAuthMode("login");
                      setForgotEmail("");
                      setForgotOtp("");
                      setNewPassword("");
                    }}
                    className="w-full max-w-xs bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/30 transition-all cursor-pointer mt-4"
                  >
                    Go to Login
                  </button>
                ) : (
                  <Link href="/" className="w-full flex justify-center mt-4">
                    <Button className="w-full max-w-xs bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-emerald-600/20 hover:shadow-emerald-600/30 transition-all cursor-pointer">
                      Go to Workspace
                    </Button>
                  </Link>
                )}
              </motion.div>
            ) : authMode === "login" ? (
              // Login Form
              <motion.form 
                key="login-form"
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
                          <span>{error}</span>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Input Fields */}
                <motion.div variants={itemVariants} className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-zinc-450 uppercase tracking-wider">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-zinc-500" />
                    <input 
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-3 bg-zinc-950/60 border border-zinc-800 rounded-xl text-zinc-200 placeholder-zinc-650 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium"
                      placeholder="name@example.com"
                    />
                  </div>
                </motion.div>

                <motion.div variants={itemVariants} className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold text-zinc-450 uppercase tracking-wider">Password</label>
                    <button 
                      type="button"
                      onClick={() => {
                        setAuthMode("forgot_email");
                        setError("");
                      }}
                      className="text-xs text-indigo-400 hover:underline font-semibold cursor-pointer"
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
                      className="w-full pl-10 pr-10 py-3 bg-zinc-950/60 border border-zinc-800 rounded-xl text-zinc-200 placeholder-zinc-650 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium"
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
                    className="h-4 w-4 rounded border-zinc-850 text-indigo-600 bg-zinc-950 focus:ring-indigo-500 focus:ring-offset-zinc-900 focus:ring-offset-2 accent-indigo-600 cursor-pointer"
                  />
                  <label htmlFor="rememberMe" className="text-xs font-semibold text-zinc-400 hover:text-zinc-300 cursor-pointer">
                    Remember me on this device
                  </label>
                </motion.div>

                {/* Submit button */}
                <motion.div variants={itemVariants} className="mt-1">
                  <Button 
                    type="submit" 
                    disabled={isLoading}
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

                {/* Switch link */}
                <motion.p variants={itemVariants} className="text-center text-xs text-zinc-500 font-semibold mt-2.5">
                  Don't have an account?{" "}
                  <Link href="/register" className="text-indigo-400 hover:underline hover:text-indigo-300 transition-colors">
                    Sign up now
                  </Link>
                </motion.p>
              </motion.form>
            ) : authMode === "forgot_email" ? (
              // Forgot Email Form
              <motion.form 
                key="forgot-email-form"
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
                      <div className="flex items-center gap-2.5 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold">
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        <span>{error}</span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Email Input */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-zinc-450 uppercase tracking-wider">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-zinc-500" />
                    <input 
                      type="email"
                      value={forgotEmail}
                      onChange={(e) => {
                        setForgotEmail(e.target.value);
                        if (error) setError("");
                      }}
                      className="w-full pl-10 pr-4 py-3 bg-zinc-950/60 border border-zinc-800 rounded-xl text-zinc-200 placeholder-zinc-650 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium"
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
                    className="text-xs text-zinc-400 hover:text-white font-semibold transition-colors mt-1 cursor-pointer"
                  >
                    Back to Login
                  </button>
                </div>
              </motion.form>
            ) : (
              // Reset Password Form
              <motion.form 
                key="reset-password-form"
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
                        className="flex items-center gap-2.5 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold"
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
                        <div className="flex items-center gap-2.5 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold">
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
                      <label className="text-xs font-bold text-zinc-450 uppercase tracking-wider">Email Address</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-zinc-650" />
                        <input 
                          type="email"
                          value={forgotEmail}
                          disabled
                          className="w-full pl-10 pr-4 py-3 bg-zinc-950/20 border border-zinc-900 rounded-xl text-zinc-500 text-sm font-medium cursor-not-allowed"
                        />
                      </div>
                    </div>

                    {/* Verification Code */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-zinc-450 uppercase tracking-wider">Verification Code (OTP)</label>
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
                          className="w-full pl-10 pr-4 py-3 bg-zinc-950/60 border border-zinc-800 rounded-xl text-zinc-200 placeholder-zinc-650 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium tracking-[0.2em] font-mono text-center"
                          placeholder="123456"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  {/* Row 2: New Password (full width) */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-zinc-455 uppercase tracking-wider">New Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-zinc-500" />
                      <input 
                        type={showNewPassword ? "text" : "password"}
                        value={newPassword}
                        onChange={(e) => {
                          setNewPassword(e.target.value);
                          if (error) setError("");
                        }}
                        className="w-full pl-10 pr-10 py-3 bg-zinc-950/60 border border-zinc-800 rounded-xl text-zinc-200 placeholder-zinc-650 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium"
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
                      onClick={() => {
                        setAuthMode("login");
                        setError("");
                        setResetSuccessMessage("");
                      }}
                      className="text-xs text-zinc-400 hover:text-white font-semibold transition-colors mt-1 cursor-pointer"
                    >
                      Back to Login
                    </button>
                  </div>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
