"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import imageCompression from "browser-image-compression";
import { useAuthStore } from "@/hooks/auth/use-auth-store";
import { useProfilePassword } from "@/hooks/auth/use-profile-password";
import { useIsMounted } from "@/hooks/use-is-mounted";
import { getCookie } from "@/lib/cookies";
import { getApiErrorMessage } from "@/lib/axios";
import {
  useProfileQuery,
  useUpdateProfileMutation,
} from "@/hooks/queries/use-profile-query";

export function useProfile() {
  const router = useRouter();
  const isMounted = useIsMounted();
  const { setUser: setStoreUser } = useAuthStore();

  const {
    data: queryData,
    isLoading: isQueryLoading,
    fetchStatus,
    refetch,
  } = useProfileQuery();
  const updateProfileMutation = useUpdateProfileMutation();
  const passwordState = useProfilePassword();

  const profile = queryData ?? null;
  const isLoading = !isMounted || (isQueryLoading && fetchStatus !== "idle");

  const isMandatoryUpdate =
    !!profile &&
    (profile.age === null || profile.age === undefined || !profile.phone);

  const [modalOverride, setModalOverride] = useState<boolean | null>(null);
  const [openedFromSettingsQuery] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return new URLSearchParams(window.location.search).get("settings") === "1";
  });

  const showModal =
    modalOverride ??
    (isMandatoryUpdate || (!!profile && openedFromSettingsQuery));

  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [ageDraft, setAgeDraft] = useState<string | null>(null);
  const [phoneDraft, setPhoneDraft] = useState<string | null>(null);
  const [themeDraft, setThemeDraft] = useState<string | null>(null);
  const [notificationsDraft, setNotificationsDraft] = useState<boolean | null>(
    null
  );

  const nameInput = nameDraft ?? profile?.name ?? "";
  const ageInput =
    ageDraft ??
    (profile?.age !== null && profile?.age !== undefined
      ? String(profile.age)
      : "");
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

  useEffect(() => {
    if (queryData) {
      setStoreUser(queryData);
    }
  }, [queryData, setStoreUser]);

  useEffect(() => {
    if (isMounted && profile && openedFromSettingsQuery) {
      window.history.replaceState({}, "", "/profile");
    }
  }, [isMounted, profile, openedFromSettingsQuery]);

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
    document.body.style.overflow =
      showModal || passwordState.showPasswordModal ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [showModal, passwordState.showPasswordModal]);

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
      const compressedBlob = await imageCompression(file, {
        maxSizeMB: 0.25,
        maxWidthOrHeight: 800,
        useWebWorker: true,
        fileType: "image/jpeg",
      });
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
      formData.append(
        "settings",
        JSON.stringify({
          theme: themeSetting,
          notifications: notificationsSetting,
        })
      );

      if (avatarFile) {
        formData.append("avatar", avatarFile);
      }

      const data = await updateProfileMutation.mutateAsync(formData);
      const isSuccess =
        data?.success !== false &&
        (data?.success ||
          data?.user ||
          data?.data ||
          data?.status === "success");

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
      setError(
        getApiErrorMessage(err, "Something went wrong. Please try again.")
      );
    } finally {
      setIsSubmitting(false);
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
    ...passwordState,
    handleFileChange,
    handleUpdateProfile,
  };
}
