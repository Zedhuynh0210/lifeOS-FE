"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { 
  AlertTriangle, 
  CheckCircle2, 
  KeyRound, 
  Loader2,
  Eye,
  EyeOff
} from "lucide-react";
import { authService } from "@/services/auth";
import { toast } from "sonner";

interface SetPasswordModalProps {
  showModal: boolean;
  onClose: () => void;
}

export default function SetPasswordModal({
  showModal,
  onClose
}: SetPasswordModalProps) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    if (showModal) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [showModal]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!password || !confirmPassword) {
      setError("Both password fields are required.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    setError("");
    setSuccessMsg("");

    try {
      const data = await authService.setPassword({ password, confirmPassword });
      if (data.success) {
        setSuccessMsg(data.message || "Password set successfully.");
        toast.success("Password set successfully!");
        
        // Remove google registration flag so this modal won't show again
        if (typeof window !== "undefined") {
          localStorage.removeItem("is_google_register");
        }

        setTimeout(() => {
          onClose();
        }, 1500);
      } else {
        setError(data.message || "Failed to set password.");
      }
    } catch (err: any) {
      const errMsg = err.response?.data?.message || err.message || "An error occurred while setting your password.";
      setError(errMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSkip = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("is_google_register");
    }
    toast.info("Password configuration skipped. You can set it later in your profile.");
    onClose();
  };

  return (
    <AnimatePresence>
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50 dark:bg-black/75 backdrop-blur-md z-10"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.3 }}
            className="bg-white dark:bg-[#131314] border border-zinc-200 dark:border-[#2D2D2D] rounded-2xl w-full max-w-md p-6 relative z-20 shadow-2xl overflow-hidden text-left"
          >
            {/* Ambient Glow */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-500" />

            <div className="flex flex-col items-center text-center mb-6">
              <div className="p-3 bg-indigo-500/10 dark:bg-[#8AB4F8]/10 text-indigo-600 dark:text-[#8AB4F8] rounded-2xl border border-indigo-500/20 dark:border-[#8AB4F8]/20 mb-4">
                <KeyRound className="h-6 w-6" />
              </div>
              <h2 className="text-xl font-extrabold text-zinc-900 dark:text-[#E3E3E3]">Set Account Password</h2>
              <p className="text-xs text-zinc-500 dark:text-[#A8A8A8] mt-2 max-w-sm">
                Create a password if you would like to log in via standard email/password as well.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {/* Error/Success Alert Boxes */}
              <div className="flex flex-col gap-2">
                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-500 dark:text-red-400 text-xs font-semibold flex items-center gap-2"
                    >
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                      <span>{error}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                <AnimatePresence>
                  {successMsg && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold flex items-center gap-2"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>{successMsg}</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Password Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                  New Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isSubmitting}
                    placeholder="••••••••"
                    className="w-full bg-zinc-50 dark:bg-[#1E1F20] border border-zinc-200 dark:border-[#3C4043] rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:focus:ring-[#8AB4F8]/20 focus:border-indigo-500 dark:focus:border-[#8AB4F8] transition-all text-zinc-900 dark:text-[#E3E3E3]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Confirm Password Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    disabled={isSubmitting}
                    placeholder="••••••••"
                    className="w-full bg-zinc-50 dark:bg-[#1E1F20] border border-zinc-200 dark:border-[#3C4043] rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:focus:ring-[#8AB4F8]/20 focus:border-indigo-500 dark:focus:border-[#8AB4F8] transition-all text-zinc-900 dark:text-[#E3E3E3]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors"
                  >
                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Buttons */}
              <div className="flex gap-3 mt-4 border-t border-zinc-200 dark:border-[#2D2D2D]/60 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleSkip}
                  disabled={isSubmitting}
                  className="flex-1 py-4 border-zinc-200 dark:border-[#3C4043] text-zinc-600 dark:text-[#8AB4F8] hover:bg-zinc-100 dark:hover:bg-[#2D2D2D] transition-all font-semibold rounded-xl cursor-pointer"
                >
                  Skip
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 bg-indigo-600 dark:bg-[#8AB4F8] hover:bg-indigo-700 dark:hover:bg-[#AECBFA] text-white dark:text-[#131314] font-bold py-4 rounded-xl shadow-lg shadow-indigo-600/20 dark:shadow-[#8AB4F8]/10 transition-all flex justify-center items-center gap-2 cursor-pointer"
                >
                  {isSubmitting ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    "Save Password"
                  )}
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
