"use client";

import { useState } from "react";
import { getApiErrorMessage } from "@/lib/axios";
import { MIN_PASSWORD_LENGTH, PASSWORD_TOO_SHORT_MESSAGE } from "@/lib/validation";
import { useChangePasswordMutation } from "@/hooks/queries/use-profile-query";

export function useProfilePassword() {
  const changePasswordMutation = useChangePasswordMutation();

  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [currentPasswordInput, setCurrentPasswordInput] = useState("");
  const [newPasswordInput, setNewPasswordInput] = useState("");
  const [confirmNewPasswordInput, setConfirmNewPasswordInput] = useState("");
  const [isPasswordSubmitting, setIsPasswordSubmitting] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccessMsg, setPasswordSuccessMsg] = useState("");

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPasswordSubmitting(true);
    setPasswordError("");
    setPasswordSuccessMsg("");

    if (newPasswordInput.length < MIN_PASSWORD_LENGTH) {
      setPasswordError(PASSWORD_TOO_SHORT_MESSAGE);
      setIsPasswordSubmitting(false);
      return;
    }

    if (newPasswordInput !== confirmNewPasswordInput) {
      setPasswordError("New passwords do not match.");
      setIsPasswordSubmitting(false);
      return;
    }

    try {
      const data = await changePasswordMutation.mutateAsync({
        currentPassword: currentPasswordInput,
        newPassword: newPasswordInput,
        confirmNewPassword: confirmNewPasswordInput,
      });

      if (data?.success) {
        setPasswordSuccessMsg("Password changed successfully.");
        setCurrentPasswordInput("");
        setNewPasswordInput("");
        setConfirmNewPasswordInput("");

        setTimeout(() => {
          setShowPasswordModal(false);
          setPasswordSuccessMsg("");
        }, 1500);
      } else {
        setPasswordError(data?.message || "Failed to change password.");
      }
    } catch (err: unknown) {
      console.error("Error submitting password change:", err);
      setPasswordError(
        getApiErrorMessage(err, "Something went wrong. Please try again.")
      );
    } finally {
      setIsPasswordSubmitting(false);
    }
  };

  return {
    showPasswordModal,
    setShowPasswordModal,
    currentPasswordInput,
    setCurrentPasswordInput,
    newPasswordInput,
    setNewPasswordInput,
    confirmNewPasswordInput,
    setConfirmNewPasswordInput,
    isPasswordSubmitting,
    passwordError,
    setPasswordError,
    passwordSuccessMsg,
    setPasswordSuccessMsg,
    handleChangePassword,
  };
}
