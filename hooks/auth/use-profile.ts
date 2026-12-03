"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import imageCompression from "browser-image-compression";
import { useAuthStore } from "@/hooks/auth/use-auth-store";
import { getCookie } from "@/lib/cookies";
import { UserProfile } from "@/types/auth";
import { 
  useProfileQuery, 
  useUpdateProfileMutation, 
  useChangePasswordMutation 
} from "@/hooks/queries/use-profile-query";

export function useProfile() {
  const router = useRouter();
  const { setUser: setStoreUser } = useAuthStore();
  const [isMounted, setIsMounted] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [isMandatoryUpdate, setIsMandatoryUpdate] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Form input states
  const [nameInput, setNameInput] = useState("");
  const [ageInput, setAgeInput] = useState("");
  const [phoneInput, setPhoneInput] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);

  // Settings states
  const [themeSetting, setThemeSetting] = useState("dark");
  const [notificationsSetting, setNotificationsSetting] = useState(true);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Password change states
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [currentPasswordInput, setCurrentPasswordInput] = useState("");
  const [newPasswordInput, setNewPasswordInput] = useState("");
  const [confirmNewPasswordInput, setConfirmNewPasswordInput] = useState("");
  const [isPasswordSubmitting, setIsPasswordSubmitting] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccessMsg, setPasswordSuccessMsg] = useState("");

  // --- TanStack Query Integration ---
  const { data: queryData, isLoading: isQueryLoading, fetchStatus, refetch } = useProfileQuery();
  const updateProfileMutation = useUpdateProfileMutation();
  const changePasswordMutation = useChangePasswordMutation();

  // isLoading chỉ true khi: chưa mount, HOẶC đang fetch thực sự (fetchStatus=fetching)
  // Tránh trường hợp query disabled (logout) nhưng isLoading vẫn true (TanStack v5 pending state)
  const isLoading = !isMounted || (isQueryLoading && fetchStatus !== "idle");

  const hasInitializedInputs = useRef(false);
  const hasOpenedSettingsQuery = useRef(false);

  // Synchronize state when TanStack Query retrieves cached/fresh data
  useEffect(() => {
    if (queryData) {
      setProfile(queryData);
      setStoreUser(queryData);

      // Only pre-fill input states on first load so user typing isn't overwritten
      if (!hasInitializedInputs.current) {
        setNameInput(queryData.name || "");
        setAgeInput(queryData.age !== null && queryData.age !== undefined ? String(queryData.age) : "");
        setPhoneInput(queryData.phone || "");

        const settingsObj = queryData.settings || {};
        setThemeSetting(settingsObj.theme || "dark");
        setNotificationsSetting(settingsObj.notifications !== false);
        hasInitializedInputs.current = true;
      }

      // If age or phone is missing, trigger mandatory update
      if (queryData.age === null || queryData.age === undefined || !queryData.phone) {
        setIsMandatoryUpdate(true);
        setShowModal(true);
      } else {
        setIsMandatoryUpdate(false);
      }
    }
  }, [queryData, setStoreUser]);

  // When opening modal, always sync latest profile values into form inputs
  const handleSetShowModal = useCallback((show: boolean) => {
    if (show && profile) {
      setNameInput(profile.name || "");
      setAgeInput(profile.age !== null && profile.age !== undefined ? String(profile.age) : "");
      setPhoneInput(profile.phone || "");
      const settingsObj = profile.settings || {};
      setThemeSetting(settingsObj.theme || "dark");
      setNotificationsSetting(settingsObj.notifications !== false);
      setAvatarFile(null);
      setAvatarPreview(null);
      setError("");
    }
    setShowModal(show);
  }, [profile]);

  useEffect(() => {
    if (isMounted) {
      const token = getCookie("token");
      if (!token) {
        router.push("/login?redirect=/profile");
      }
    }
  }, [isMounted, router]);

  // Open Edit Profile & App Settings modal when navigated via /profile?settings=1
  useEffect(() => {
    if (!isMounted || !profile || hasOpenedSettingsQuery.current) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("settings") === "1") {
      hasOpenedSettingsQuery.current = true;
      handleSetShowModal(true);
      window.history.replaceState({}, "", "/profile");
    }
  }, [isMounted, profile, handleSetShowModal]);

  useEffect(() => {
    if (showModal || showPasswordModal) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [showModal, showPasswordModal]);

  // Client-side Image Compression with browser-image-compression
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Show instant preview for immediate UI feedback
    setAvatarPreview(URL.createObjectURL(file));

    // If file is already small (under 200KB), no need to compress
    if (file.size <= 200 * 1024) {
      setAvatarFile(file);
      return;
    }

    try {
      setIsCompressing(true);
      const options = {
        maxSizeMB: 0.25, // Maximum 250KB (down from 5MB-10MB)
        maxWidthOrHeight: 800, // Standard avatar resolution
        useWebWorker: true,
        fileType: "image/jpeg",
      };

      const compressedBlob = await imageCompression(file, options);
      const compressedFile = new File([compressedBlob], file.name.replace(/\.[^/.]+$/, ".jpg"), {
        type: "image/jpeg",
      });

      setAvatarFile(compressedFile);
    } catch (compressionErr) {
      console.warn("Client image compression skipped or failed, using original file:", compressionErr);
      setAvatarFile(file);
    } finally {
      setIsCompressing(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");
    setSuccessMsg("");

    const parsedAge = Number(ageInput);
    if (isNaN(parsedAge) || parsedAge <= 0) {
      setError("Please enter a valid age greater than 0.");
      setIsSubmitting(false);
      return;
    }

    if (!phoneInput.trim()) {
      setError("Please enter a valid phone number.");
      setIsSubmitting(false);
      return;
    }

    if (!nameInput.trim()) {
      setError("Please enter a valid name.");
      setIsSubmitting(false);
      return;
    }

    try {
      const formData = new FormData();
      formData.append("name", nameInput.trim());
      formData.append("age", String(parsedAge));
      formData.append("phone", phoneInput.trim());

      const settingsObj = {
        theme: themeSetting,
        notifications: notificationsSetting
      };
      formData.append("settings", JSON.stringify(settingsObj));

      if (avatarFile) {
        formData.append("avatar", avatarFile);
      }

      // Execute TanStack Query mutation
      const data = await updateProfileMutation.mutateAsync(formData);

      const isSuccess = data?.success !== false && (data?.success || data?.user || data?.data || data?.status === "success");

      if (isSuccess) {
        setSuccessMsg("Profile updated successfully.");
        setAvatarFile(null);
        setAvatarPreview(null);

        // Refetch to ensure all components get the updated profile cache
        await refetch();

        if (parsedAge > 0 && phoneInput.trim()) {
          setIsMandatoryUpdate(false);
          setTimeout(() => {
            setShowModal(false);
            setSuccessMsg("");
          }, 1000);
        }
      } else {
        setError(data?.message || "Failed to update profile.");
      }
    } catch (err: any) {
      console.error("Error submitting profile update:", err);
      if (err.code === "ECONNABORTED" || err.message?.includes("timeout")) {
        setError("Request timed out. The server may still be processing your image. Please reload in a moment.");
      } else {
        setError(err.response?.data?.message || err.message || "Something went wrong. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPasswordSubmitting(true);
    setPasswordError("");
    setPasswordSuccessMsg("");

    if (newPasswordInput !== confirmNewPasswordInput) {
      setPasswordError("New passwords do not match.");
      setIsPasswordSubmitting(false);
      return;
    }

    try {
      const data = await changePasswordMutation.mutateAsync({
        currentPassword: currentPasswordInput,
        newPassword: newPasswordInput,
        confirmNewPassword: confirmNewPasswordInput
      });

      if (data?.success) {
        setPasswordSuccessMsg("Password changed successfully.");

        // Clear fields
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
    } catch (err: any) {
      console.error("Error submitting password change:", err);
      setPasswordError(err.response?.data?.message || err.message || "Something went wrong. Please try again.");
    } finally {
      setIsPasswordSubmitting(false);
    }
  };

  return {
    profile,
    isLoading,
    isCompressing,
    showModal,
    setShowModal: handleSetShowModal,
    isMandatoryUpdate,
    setIsMandatoryUpdate,
    nameInput,
    setNameInput,
    ageInput,
    setAgeInput,
    phoneInput,
    setPhoneInput,
    avatarFile,
    setAvatarFile,
    avatarPreview,
    setAvatarPreview,
    themeSetting,
    setThemeSetting,
    notificationsSetting,
    setNotificationsSetting,
    isSubmitting: isSubmitting || isCompressing,
    error,
    setError,
    successMsg,
    setSuccessMsg,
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
    handleFileChange,
    handleUpdateProfile,
    handleChangePassword
  };
}
