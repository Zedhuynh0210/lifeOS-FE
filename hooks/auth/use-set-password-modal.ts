"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { useSetPasswordMutation } from "@/hooks/queries/use-profile-query";
import { getApiErrorMessage } from "@/lib/axios";

export type PasswordStrengthLevel = "none" | "weak" | "fair" | "good" | "strong";

export interface PasswordStrengthInfo {
  score: number;
  level: PasswordStrengthLevel;
  label: string;
}

function getPasswordStrength(pw: string): PasswordStrengthInfo {
  if (!pw) return { score: 0, level: "none", label: "None" };
  let score = 0;
  if (pw.length >= 6) score += 1;
  if (pw.length >= 8) score += 1;
  if (/[A-Z]/.test(pw) || /[0-9]/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;

  if (score <= 1) return { score: 1, level: "weak", label: "Weak" };
  if (score <= 2) return { score: 2, level: "fair", label: "Fair" };
  if (score === 3) return { score: 3, level: "good", label: "Good" };
  return { score: 4, level: "strong", label: "Strong" };
}

export function useSetPasswordModal(
  showModal: boolean,
  onClose: () => void,
  onSuccess?: () => void
) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const setPasswordMutation = useSetPasswordMutation();

  useEffect(() => {
    document.body.style.overflow = showModal ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [showModal]);

  const resetFields = () => {
    setPassword("");
    setConfirmPassword("");
    setError("");
    setSuccessMsg("");
  };

  const strength = getPasswordStrength(password);
  const isMatch = Boolean(password && confirmPassword && password === confirmPassword);
  const isLengthValid = password.length >= 6;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!password || !confirmPassword) {
      setError("Please fill out both password fields.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match. Please re-enter.");
      return;
    }

    setError("");
    setSuccessMsg("");

    try {
      const data = await setPasswordMutation.mutateAsync({
        password: password.trim(),
        confirmPassword: confirmPassword.trim(),
      });

      if (data?.success !== false) {
        setSuccessMsg(
          "Password set successfully! You can now log in using your email and password."
        );
        toast.success("Account password configured successfully!");

        if (typeof window !== "undefined") {
          localStorage.removeItem("is_google_register");
          localStorage.removeItem("prompt_set_password");
        }

        onSuccess?.();

        setTimeout(() => {
          resetFields();
          onClose();
        }, 1200);
      } else {
        setError(data?.message || "Failed to set password. Please try again.");
      }
    } catch (err: unknown) {
      setError(
        getApiErrorMessage(err, "An error occurred while setting your password.")
      );
    }
  };

  const handleSkip = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("is_google_register");
      localStorage.removeItem("prompt_set_password");
    }
    resetFields();
    toast.info(
      "Password setup skipped. You can always configure it later in your Profile settings."
    );
    onClose();
  };

  return {
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    showPassword,
    setShowPassword,
    showConfirmPassword,
    setShowConfirmPassword,
    error,
    successMsg,
    strength,
    isMatch,
    isLengthValid,
    isSubmitting: setPasswordMutation.isPending,
    handleSubmit,
    handleSkip,
  };
}
