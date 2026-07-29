"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import apiClient from "@/lib/axios";
import { setCookie } from "@/lib/cookies";
import {
  Mail,
  ArrowLeft,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  RotateCcw
} from "lucide-react";

export default function VerifyPage() {
  const router = useRouter();
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [timeLeft, setTimeLeft] = useState(60);
  const [error, setError] = useState("");
  const [infoMessage, setInfoMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");

  // Retrieve email from localStorage on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedEmail = localStorage.getItem("register_email");
      if (storedEmail) {
        setEmail(storedEmail);
      }
    }
  }, []);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  // Countdown timer for resending OTP
  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const handleChange = (index: number, value: string) => {
    if (value && isNaN(Number(value))) return; // only allow numeric characters

    const newOtp = [...otp];
    // Take the last character typed
    newOtp[index] = value.substring(value.length - 1);
    setOtp(newOtp);
    setError("");

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      if (!otp[index] && index > 0) {
        // If current box is empty, delete previous digit and focus it
        const newOtp = [...otp];
        newOtp[index - 1] = "";
        setOtp(newOtp);
        inputRefs.current[index - 1]?.focus();
      } else {
        // If current box is filled, delete current digit
        const newOtp = [...otp];
        newOtp[index] = "";
        setOtp(newOtp);
      }
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData("text").trim();
    if (pasteData.length === 6 && /^\d+$/.test(pasteData)) {
      const newOtp = pasteData.split("");
      setOtp(newOtp);
      inputRefs.current[5]?.focus();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = otp.join("");

    if (code.length < 6) {
      setError("Please enter the full 6-digit OTP code");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const response = await apiClient.post("users/verify-email", {
        email,
        otp: code
      });
      const data = response.data;
      if (data.success) {
        // Save security JWT token to client cookies for 7 days
        setCookie("token", data.token, 7);
        
        // Clean temporary register email from localStorage
        if (typeof window !== "undefined") {
          localStorage.removeItem("register_email");
        }
        
        setSuccess(true);
        setError("");
        
        // Automatically navigate to homepage after 2 seconds
        setTimeout(() => {
          router.push("/");
        }, 2000);
      } else {
        setError(data.message || "Verification failed");
      }
    } catch (err: any) {
      const errMsg = err.response?.data?.message || err.message || "An error occurred during verification";
      setError(errMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (timeLeft > 0) return;

    if (!email) {
      setError("Email address is missing. Please register again.");
      return;
    }

    setIsLoading(true);
    setError("");
    setInfoMessage("");

    try {
      const response = await apiClient.post("users/resend-otp", { email });
      const data = response.data;
      if (data.success) {
        setTimeLeft(60);
        setOtp(["", "", "", "", "", ""]);
        inputRefs.current[0]?.focus();
        setInfoMessage(data.message || "A new verification code has been sent to your email.");
        setTimeout(() => setInfoMessage(""), 4000);
      } else {
        setError(data.message || "Failed to resend verification code.");
      }
    } catch (err: any) {
      const errMsg = err.response?.data?.message || err.message || "An error occurred while resending code.";
      setError(errMsg);
    } finally {
      setIsLoading(false);
    }
  };

  // Framer Motion Variants
  const containerVariants: any = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: [0.16, 1, 0.3, 1] as any,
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

  const messageVariants: any = {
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
      {/* Ambient Blurs */}
      <div className="absolute top-1/4 right-1/4 w-[400px] h-[400px] bg-indigo-600/10 dark:bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/4 w-[350px] h-[350px] bg-emerald-600/10 dark:bg-emerald-500/5 rounded-full blur-[90px] pointer-events-none" />

      {/* Back Link */}
      <Link href="/login" className="absolute top-6 left-6 inline-flex items-center gap-2 text-sm font-semibold text-zinc-400 hover:text-white transition-colors group z-10">
        <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
        <span>Back to Login</span>
      </Link>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="w-full max-w-md relative z-10"
      >
        <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/10 via-violet-500/10 to-emerald-500/10 rounded-2xl blur-xl opacity-60 scale-[1.01] -z-10" />

        <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl shadow-2xl p-8 backdrop-blur-md">
          {/* Header */}
          <div className="flex flex-col items-center text-center mb-8">
            <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-2xl border border-indigo-500/20 mb-4">
              <Mail className="h-6 w-6" />
            </div>
            <motion.h2 variants={itemVariants} className="text-3xl font-extrabold tracking-tight">
              Verify Your Email
            </motion.h2>
            <motion.p variants={itemVariants} className="text-zinc-400 text-sm mt-2">
              We've sent a 6-digit OTP code to <span className="text-white font-semibold">{email || "your email"}</span>. Enter the code below to verify.
            </motion.p>
          </div>

          <AnimatePresence mode="wait">
            {!success ? (
              <motion.form
                key="verify-form"
                onSubmit={handleSubmit}
                className="flex flex-col gap-6 text-left"
              >
                {/* Alerts banner */}
                <AnimatePresence>
                  {error && (
                    <motion.div
                      variants={messageVariants}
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
                  {infoMessage && (
                    <motion.div
                      variants={messageVariants}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                      className="overflow-hidden"
                    >
                      <div className="flex items-center gap-2.5 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <span>{infoMessage}</span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* 6 Digit OTP Input Grid */}
                <motion.div variants={itemVariants} className="flex justify-between gap-2.5 my-2">
                  {otp.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={el => { inputRefs.current[idx] = el; }}
                      type="text"
                      maxLength={1}
                      value={digit}
                      onChange={e => handleChange(idx, e.target.value)}
                      onKeyDown={e => handleKeyDown(idx, e)}
                      onPaste={handlePaste}
                      className="w-12 h-14 bg-zinc-950/60 border border-zinc-800 rounded-xl text-zinc-100 text-center font-bold text-xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all shadow-inner"
                      placeholder="•"
                    />
                  ))}
                </motion.div>

                {/* Submit Verification Button */}
                <motion.div variants={itemVariants} className="mt-2 flex justify-center">
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full max-w-xs mx-auto bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/35 transition-all flex justify-center items-center gap-2 group cursor-pointer"
                  >
                    {isLoading ? (
                      <span className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <span>Verify Code</span>
                    )}
                  </Button>
                </motion.div>

                {/* Resend OTP Logic */}
                <motion.div variants={itemVariants} className="text-center mt-2">
                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={timeLeft > 0 || isLoading}
                    className={`inline-flex items-center gap-2 text-xs font-bold transition-all ${timeLeft > 0
                        ? "text-zinc-650 cursor-not-allowed"
                        : "text-indigo-400 hover:text-indigo-300 hover:underline cursor-pointer"
                      }`}
                  >
                    <RotateCcw className={`h-3.5 w-3.5 ${timeLeft > 0 ? "" : "animate-spin-slow"}`} />
                    {timeLeft > 0 ? (
                      <span>Resend code in {timeLeft}s</span>
                    ) : (
                      <span>Resend OTP</span>
                    )}
                  </button>
                </motion.div>
              </motion.form>
            ) : (
              // Verification Success Screen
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
                  <h3 className="text-xl font-bold text-white">Email Verified!</h3>
                  <p className="text-sm text-zinc-400 mt-2 max-w-xs mx-auto">
                    Your email address has been successfully verified. Welcome onboard!
                  </p>
                </div>
                <Link href="/" className="w-full flex justify-center mt-4">
                  <Button className="w-full max-w-xs bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-emerald-600/20 hover:shadow-emerald-600/30 transition-all cursor-pointer">
                    Go to Workspace
                  </Button>
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
