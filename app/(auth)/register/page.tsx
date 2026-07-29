"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import apiClient from "@/lib/axios";
import { 
  User, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowLeft, 
  Sparkles, 
  AlertCircle, 
  CheckCircle2,
  Shield,
  FileText
} from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    agreeToTerms: false
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
    if (error) setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validations
    if (!formData.name.trim()) {
      setError("Name is required");
      return;
    }
    if (!formData.email.trim()) {
      setError("Email is required");
      return;
    }
    if (!formData.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      setError("Please enter a valid email address");
      return;
    }
    if (!formData.password) {
      setError("Password is required");
      return;
    }
    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    if (!formData.agreeToTerms) {
      setError("You must agree to the Terms & Conditions");
      return;
    }

    setIsLoading(true);
    
    try {
      const response = await apiClient.post("users/register", {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        confirmPassword: formData.confirmPassword
      });

      const data = response.data;
      if (data.success) {
        if (typeof window !== "undefined") {
          localStorage.setItem("register_email", formData.email);
        }
        setSuccess(true);
        setError("");
        
        // Auto navigate to verify page after 2 seconds
        setTimeout(() => {
          router.push("/verify");
        }, 2000);
      } else {
        setError(data.message || "Registration failed");
      }
    } catch (err: any) {
      const errMsg = err.response?.data?.message || err.message || "An error occurred during registration";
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
        ease: [0.16, 1, 0.3, 1] as any, // Custom cubic bezier for premium feel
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
        className="w-full max-w-2xl relative z-10"
      >
        {/* Glow Border Effect wrapper */}
        <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/10 via-violet-500/10 to-emerald-500/10 rounded-2xl blur-xl opacity-60 scale-[1.01] -z-10" />

        <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl shadow-2xl p-6 md:p-8 backdrop-blur-md">
          {/* Header */}
          <div className="flex flex-col items-center text-center mb-8">
            <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-2xl border border-indigo-500/20 mb-4">
              <Sparkles className="h-6 w-6" />
            </div>
            <motion.h2 variants={itemVariants} className="text-3xl font-extrabold tracking-tight">
              Create an Account
            </motion.h2>
            <motion.p variants={itemVariants} className="text-zinc-450 text-sm mt-2">
              Join Life OS to centralize your workflow
            </motion.p>
          </div>

          <AnimatePresence mode="wait">
            {!success ? (
              <motion.form 
                key="register-form"
                onSubmit={handleSubmit} 
                className="flex flex-col gap-5 text-left"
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
                      <div className="flex items-center gap-2.5 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold">
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        <span>{error}</span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Inputs Grid layout (2 columns on desktop) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                  {/* Left Column: Name & Email */}
                  <div className="flex flex-col gap-4">
                    <motion.div variants={itemVariants} className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Full Name</label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-zinc-500" />
                        <input 
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          className="w-full pl-10 pr-4 py-3 bg-zinc-950/60 border border-zinc-800 rounded-xl text-zinc-200 placeholder-zinc-650 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium"
                          placeholder="John Doe"
                        />
                      </div>
                    </motion.div>

                    <motion.div variants={itemVariants} className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Email Address</label>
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
                  </div>

                  {/* Right Column: Passwords */}
                  <div className="flex flex-col gap-4">
                    <motion.div variants={itemVariants} className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Password</label>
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

                    <motion.div variants={itemVariants} className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Confirm Password</label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-zinc-500" />
                        <input 
                          type={showConfirmPassword ? "text" : "password"}
                          name="confirmPassword"
                          value={formData.confirmPassword}
                          onChange={handleChange}
                          className="w-full pl-10 pr-10 py-3 bg-zinc-950/60 border border-zinc-800 rounded-xl text-zinc-200 placeholder-zinc-650 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium"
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
                    className="h-4 w-4 rounded border-zinc-850 text-indigo-600 bg-zinc-950 focus:ring-indigo-500 focus:ring-offset-zinc-900 focus:ring-offset-2 accent-indigo-600 cursor-pointer"
                  />
                  <label htmlFor="agreeToTerms" className="text-xs font-semibold text-zinc-400 hover:text-zinc-300 cursor-pointer">
                    I agree to the <button type="button" onClick={() => setShowTermsModal(true)} className="text-indigo-400 hover:underline cursor-pointer">Terms & Conditions</button>
                  </label>
                </motion.div>

                {/* Submit button */}
                <motion.div variants={itemVariants} className="mt-2">
                  <Button 
                    type="submit" 
                    disabled={isLoading}
                    className="w-full max-w-xs mx-auto bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/35 transition-all flex justify-center items-center gap-2 group cursor-pointer"
                  >
                    {isLoading ? (
                      <span className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <span>Get Started</span>
                        <ArrowLeft className="h-4.5 w-4.5 rotate-180 transition-transform group-hover:translate-x-1" />
                      </>
                    )}
                  </Button>
                </motion.div>

                {/* Switch link */}
                <motion.p variants={itemVariants} className="text-center text-xs text-zinc-500 font-semibold mt-4">
                  Already have an account?{" "}
                  <Link href="/login" className="text-indigo-400 hover:underline hover:text-indigo-300 transition-colors">
                    Login here
                  </Link>
                </motion.p>
              </motion.form>
            ) : (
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
                  <h3 className="text-xl font-bold text-white">Registration Successful!</h3>
                  <p className="text-sm text-zinc-400 mt-2 max-w-xs mx-auto">
                    Please check your email for the verification code. Redirecting you to verification page...
                  </p>
                </div>
                <Link href="/verify" className="w-full flex justify-center mt-4">
                  <Button className="w-full max-w-xs bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-emerald-600/20 hover:shadow-emerald-600/30 transition-all cursor-pointer">
                    Proceed to Verification
                  </Button>
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Terms & Conditions Modal */}
      <AnimatePresence>
        {showTermsModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowTermsModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 350 }}
              className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl relative"
              onClick={e => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="p-6 border-b border-zinc-800 flex justify-between items-center text-left">
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-indigo-400" />
                  <h3 className="text-xl font-bold text-white">Terms & Conditions</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowTermsModal(false)}
                  className="text-zinc-400 hover:text-white transition-colors cursor-pointer text-sm font-semibold"
                >
                  ✕
                </button>
              </div>

              {/* Modal Scrollable Body */}
              <div className="p-6 overflow-y-auto flex-1 flex flex-col gap-6 text-zinc-350 text-sm leading-relaxed scrollbar-thin text-left">
                <div className="p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/10 flex gap-3.5 items-start">
                  <Shield className="h-5.5 w-5.5 text-indigo-400 shrink-0 mt-0.5" />
                  <p className="text-xs text-zinc-400">
                    Life OS operates with a zero-knowledge architecture. Your notes, habits, and tasks are encrypted. Your privacy is paramount.
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  <h4 className="font-bold text-white flex items-center gap-2">
                    <span className="text-indigo-400 font-mono text-xs">01.</span>
                    Acceptance of Terms
                  </h4>
                  <p className="text-xs text-zinc-400">
                    By registering for, accessing, or using Life OS ("the Service"), you agree to be bound by these Terms & Conditions. If you do not agree to all terms, you may not access or use the Service.
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  <h4 className="font-bold text-white flex items-center gap-2">
                    <span className="text-indigo-400 font-mono text-xs">02.</span>
                    Description of Service
                  </h4>
                  <p className="text-xs text-zinc-400">
                    Life OS provides a secure, unified personal productivity dashboard including task planner (Kanban), atomic habits streak tracking, and bidirectional markdown notes (Second Brain).
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  <h4 className="font-bold text-white flex items-center gap-2">
                    <span className="text-indigo-400 font-mono text-xs">03.</span>
                    User Accounts & Security
                  </h4>
                  <p className="text-xs text-zinc-400">
                    To access certain features of the Service, you must create a secure user account requiring verification via email OTP. You are entirely responsible for keeping your credentials and verification tokens confidential.
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  <h4 className="font-bold text-white flex items-center gap-2">
                    <span className="text-indigo-400 font-mono text-xs">04.</span>
                    Intellectual Property
                  </h4>
                  <p className="text-xs text-zinc-400">
                    All proprietary code, branding assets, stylesheets, icons, and micro-animations belong exclusively to Life OS. You are prohibited from copy-pasting, cloning, scraping, or commercializing any portion of our Service.
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  <h4 className="font-bold text-white flex items-center gap-2">
                    <span className="text-indigo-400 font-mono text-xs">05.</span>
                    Limitation of Liability
                  </h4>
                  <p className="text-xs text-zinc-400">
                    The Service is provided on an "AS IS" and "AS AVAILABLE" basis. Life OS shall not be held liable for any data loss, service interruptions, or server outages, nor any direct or indirect damages.
                  </p>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-6 border-t border-zinc-800 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowTermsModal(false)}
                  className="px-5 py-2 rounded-xl border border-zinc-800 bg-zinc-950/60 hover:bg-zinc-800 text-zinc-300 hover:text-white text-xs font-semibold cursor-pointer transition-colors"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFormData(prev => ({ ...prev, agreeToTerms: true }));
                    setShowTermsModal(false);
                  }}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors shadow-lg shadow-indigo-600/20"
                >
                  Accept Terms
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
