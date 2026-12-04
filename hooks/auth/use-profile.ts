"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import imageCompression from "browser-image-compression";
import { useAuthStore } from "@/hooks/auth/use-auth-store";
import { useIsMounted } from "@/hooks/use-is-mounted";
import { getCookie } from "@/lib/cookies";
import { getApiErrorMessage } from "@/lib/axios";
import {
  useProfileQuery,
  useUpdateProfileMutation,
  useChangePasswordMutation,
} from "@/hooks/queries/use-profile-query";

export function useProfile() {
  const router = useRouter();
  const isMounted = useIsMounted();
  const { setUser: setStoreUser } = useAuthStore();

  // --- TanStack Query Integration ---
  const { data: queryData, isLoading: isQueryLoading, fetchStatus, refetch } = useProfileQuery();
  const updateProfileMutation = useUpdateProfileMutation();
  const changePasswordMutation = useChangePasswordMutation();

  const profile = queryData ?? null;
  const isLoading = !isMounted || (isQueryLoading && fetchStatus !== "idle");

  // Derived mandatory update check
  const isMandatoryUpdate =
    !!profile && (profile.age === null || profile.age === undefined || !profile.phone);

  // Modal visibility override (null = auto-open if mandatory or ?settings=1)
  const [modalOverride, setModalOverride] = useState<boolean | null>(null);
  const [openedFromSettingsQuery] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return new URLSearchParams(window.location.search).get("settings") === "1";
  });

  const showModal =
    modalOverride ?? (isMandatoryUpdate || (!!profile && openedFromSettingsQuery));

  // Form draft states (null = fall back cleanly to latest profile values without overwriting user typing)
  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [ageDraft, setAgeDraft] = useState<string | null>(null);
  const [phoneDraft, setPhoneDraft] = useState<string | null>(null);
  const [themeDraft, setThemeDraft] = useState<string | null>(null);
  const [notificationsDraft, setNotificationsDraft] = useState<boolean | null>(null);

  const nameInput = nameDraft ?? profile?.name ?? "";
  const ageInput =
    ageDraft ??
    (profile?.age !== null && profile?.age !== undefined ? String(profile.age) : "");
  const phoneInput = phoneDraft ?? profile?.phone ?? "";
  const themeSetting = themeDraft ?? profile?.settings?.theme ?? "dark";
  const notificationsSetting =
    notificationsDraft ?? profile?.settings?.notifications !== false;

  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);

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

  // Sync external auth store when profile arrives
  useEffect(() => {
    if (queryData) {
      setStoreUser(queryData);
    }
  }, [queryData, setStoreUser]);

  // Clean ?settings=1 from URL once profile is loaded
  useEffect(() => {
    if (isMounted && profile && openedFromSettingsQuery) {
      window.history.replaceState({}, "", "/profile");
    }
  }, [isMounted, profile, openedFromSettingsQuery]);

  // Reset drafts whenever user opens/closes the modal explicitly
  const handleSetShowModal = useCallback((show: boolean) => {
    if (show) {
      setNameDraft(null);
      setAgeDraft(null);
      setPhoneDraft(null);
      setThemeDraft(null);
      setNotificationsDraft(null);
      setAvatarFile(null);
      setAvatarPreview(null);
      setError("");
    }
    setModalOverride(show);
  }, []);

  useEffect(() => {
    if (isMounted) {
      const token = getCookie("token");
      if (!token) {
        router.push("/login?redirect=/profile");
      }
    }
  }, [isMounted, router]);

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

    setAvatarPreview(URL.createObjectURL(file));

    if (file.size <= 200 * 1024) {
      setAvatarFile(file);
      return;
    }

    try {
      setIsCompressing(true);
      const options = {
        maxSizeMB: 0.25,
        maxWidthOrHeight: 800,
        useWebWorker: true,
        fileType: "image/jpeg",
      };

      const compressedBlob = await imageCompression(file, options);
      const compressedFile = new File(
        [compressedBlob],
        file.name.replace(/\.[^/.]+$/, ".jpg"),
        { type: "image/jpeg" }
      );

      setAvatarFile(compressedFile);
    } catch (compressionErr) {
      console.warn(
        "Client image compression skipped or failed, using original file:",
        compressionErr
      );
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
        notifications: notificationsSetting,
      };
      formData.append("settings", JSON.stringify(settingsObj));

      if (avatarFile) {
        formData.append("avatar", avatarFile);
      }

      const data = await updateProfileMutation.mutateAsync(formData);

      const isSuccess =
        data?.success !== false &&
        (data?.success || data?.user || data?.data || data?.status === "success");

      if (isSuccess) {
        setSuccessMsg("Profile updated successfully.");
        setAvatarFile(null);
        setAvatarPreview(null);
        setNameDraft(null);
        setAgeDraft(null);
        setPhoneDraft(null);
        setThemeDraft(null);
        setNotificationsDraft(null);

        await refetch();

        if (parsedAge > 0 && phoneInput.trim()) {
          setTimeout(() => {
            setModalOverride(false);
            setSuccessMsg("");
          }, 1000);
        }
      } else {
        setError(data?.message || "Failed to update profile.");
      }
    } catch (err: unknown) {
      console.error("Error submitting profile update:", err);
      setError(getApiErrorMessage(err, "Something went wrong. Please try again."));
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
    profile,
    isLoading,
    isCompressing,
    showModal,
    setShowModal: handleSetShowModal,
    isMandatoryUpdate,
    nameInput,
    setNameInput: (val: string) => setNameDraft(val),
    ageInput,
    setAgeInput: (val: string) => setAgeDraft(val),
    phoneInput,
    setPhoneInput: (val: string) => setPhoneDraft(val),
    avatarFile,
    setAvatarFile,
    avatarPreview,
    setAvatarPreview,
    themeSetting,
    setThemeSetting: (val: string) => setThemeDraft(val),
    notificationsSetting,
    setNotificationsSetting: (val: boolean) => setNotificationsDraft(val),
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
    handleChangePassword,
  };
}
