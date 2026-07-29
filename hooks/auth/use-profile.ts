import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { authService } from "@/services/auth";
import { useAuthStore } from "@/hooks/auth/use-auth-store";
import { getCookie } from "@/lib/cookies";
import { UserProfile } from "@/types/auth";

export function useProfile() {
  const router = useRouter();
  const { setUser: setStoreUser } = useAuthStore();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [isMandatoryUpdate, setIsMandatoryUpdate] = useState(false);

  // Form input states
  const [nameInput, setNameInput] = useState("");
  const [ageInput, setAgeInput] = useState("");
  const [phoneInput, setPhoneInput] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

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

  const fetchProfile = async () => {
    setIsLoading(true);
    try {
      const userData = await authService.getProfile();
      if (userData) {
        setProfile(userData);
        setStoreUser(userData);
        // Pre-fill inputs
        setNameInput(userData.name || "");
        setAgeInput(userData.age !== null ? String(userData.age) : "");
        setPhoneInput(userData.phone || "");
        setAvatarFile(null);
        setAvatarPreview(null);

        const settingsObj = userData.settings || {};
        setThemeSetting(settingsObj.theme || "dark");
        setNotificationsSetting(settingsObj.notifications !== false);

        // If age or phone is null, trigger the mandatory modal update
        if (userData.age === null || !userData.phone) {
          setIsMandatoryUpdate(true);
          setShowModal(true);
        } else {
          setIsMandatoryUpdate(false);
        }
      }
    } catch (err) {
      console.error("Error loading user profile:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const token = getCookie("token");
    if (!token) {
      router.push("/login?redirect=/profile");
    } else {
      fetchProfile();
    }
  }, [router]);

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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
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

      const data = await authService.updateProfile(formData);

      if (data.success) {
        setSuccessMsg("Profile updated successfully.");
        window.dispatchEvent(new Event("profileUpdate"));

        // Fetch new profile information
        const userData = await authService.getProfile();
        if (userData) {
          setProfile(userData);
          setStoreUser(userData);
          setNameInput(userData.name || "");
          setAgeInput(userData.age !== null ? String(userData.age) : "");
          setPhoneInput(userData.phone || "");
          setAvatarFile(null);
          setAvatarPreview(null);

          const newSettings = userData.settings || {};
          setThemeSetting(newSettings.theme || "dark");
          setNotificationsSetting(newSettings.notifications !== false);

          if (userData.age !== null && userData.phone) {
            setIsMandatoryUpdate(false);
            // Hide the modal after a brief delay to show success
            setTimeout(() => {
              setShowModal(false);
              setSuccessMsg("");
            }, 1000);
          }
        }
      } else {
        setError(data.message || "Failed to update profile.");
      }
    } catch (err: any) {
      console.error("Error submitting profile update:", err);
      setError(err.response?.data?.message || "Something went wrong. Please try again.");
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
      const data = await authService.changePassword({
        currentPassword: currentPasswordInput,
        newPassword: newPasswordInput,
        confirmNewPassword: confirmNewPasswordInput
      });

      if (data.success) {
        setPasswordSuccessMsg("Password changed successfully.");

        // Clear fields
        setCurrentPasswordInput("");
        setNewPasswordInput("");
        setConfirmNewPasswordInput("");

        // Hide the modal after a brief delay to show success
        setTimeout(() => {
          setShowPasswordModal(false);
          setPasswordSuccessMsg("");
        }, 1500);
      } else {
        setPasswordError(data.message || "Failed to change password.");
      }
    } catch (err: any) {
      console.error("Error submitting password change:", err);
      setPasswordError(err.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setIsPasswordSubmitting(false);
    }
  };

  return {
    profile,
    isLoading,
    showModal,
    setShowModal,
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
    isSubmitting,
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
