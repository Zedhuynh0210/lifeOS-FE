"use client";

import { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/navbar";
import FooterSection from "@/components/landing/footer-section";
import { Loader2, AlertTriangle, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";

// Custom Hook
import { useProfile } from "@/hooks/auth/use-profile";

// Components
import ProfileCard from "@/components/profile/profile-card";
import FaceProfileSection from "@/components/profile/face-profile-section";
import EditProfileModal from "@/components/profile/edit-profile-modal";
import ChangePasswordModal from "@/components/profile/change-password-modal";
import SetPasswordModal from "@/components/auth/set-password-modal";
import UserOnlyGuard from "@/components/auth/user-only-guard";

export default function ProfilePage() {
  const [showSetPasswordModal, setShowSetPasswordModal] = useState(false);

  const {
    profile,
    isLoading,
    showModal,
    setShowModal,
    isMandatoryUpdate,
    nameInput,
    setNameInput,
    ageInput,
    setAgeInput,
    phoneInput,
    setPhoneInput,
    avatarFile,
    avatarPreview,
    themeSetting,
    setThemeSetting,
    notificationsSetting,
    setNotificationsSetting,
    isSubmitting,
    error,
    setError,
    successMsg,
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
    handleFileChange,
    handleUpdateProfile,
    handleChangePassword
  } = useProfile();

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "N/A";
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <UserOnlyGuard>
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 flex flex-col justify-between relative overflow-hidden transition-colors duration-300">
      {/* Decorative blurs */}
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-indigo-600/5 dark:bg-indigo-600/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[350px] h-[350px] bg-emerald-600/5 dark:bg-emerald-600/5 rounded-full blur-[90px] pointer-events-none" />

      <Navbar />

      {/* Back to Dashboard Link */}
      <div className="relative z-20 pt-24 px-4 sm:px-6 lg:px-8 w-full">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors group"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          <span>Back to Dashboard</span>
        </Link>
      </div>

      <main className="flex-grow pt-6 pb-20 px-4 relative z-10 flex items-center justify-center">
        {isLoading ? (
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-8 w-8 text-indigo-500 animate-spin" />
            <p className="text-zinc-500 dark:text-zinc-400 text-sm font-semibold">Loading profile data...</p>
          </div>
        ) : profile ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-2xl space-y-6"
          >
            <ProfileCard
              profile={profile}
              onEditClick={() => {
                // Pre-fill inputs with current state (done by hook internally or when opening modal)
                // Just toggle open the modal
                setShowModal(true);
              }}
              onChangePasswordClick={() => setShowPasswordModal(true)}
              onSetPasswordClick={() => setShowSetPasswordModal(true)}
              formatDate={formatDate}
            />
            <FaceProfileSection />
          </motion.div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <AlertTriangle className="h-8 w-8 text-red-500" />
            <p className="text-zinc-500 dark:text-zinc-400 text-sm font-semibold">Could not retrieve profile information.</p>
          </div>
        )}
      </main>

      {/* Modal - Edit Profile */}
      <EditProfileModal
        showModal={showModal}
        setShowModal={setShowModal}
        isMandatoryUpdate={isMandatoryUpdate}
        nameInput={nameInput}
        setNameInput={setNameInput}
        ageInput={ageInput}
        setAgeInput={setAgeInput}
        phoneInput={phoneInput}
        setPhoneInput={setPhoneInput}
        avatarPreview={avatarPreview}
        handleFileChange={handleFileChange}
        avatarFile={avatarFile}
        themeSetting={themeSetting}
        setThemeSetting={setThemeSetting}
        notificationsSetting={notificationsSetting}
        setNotificationsSetting={setNotificationsSetting}
        isSubmitting={isSubmitting}
        error={error}
        setError={setError}
        successMsg={successMsg}
        handleUpdateProfile={handleUpdateProfile}
        profile={profile}
      />

      {/* Modal - Change Password */}
      <ChangePasswordModal
        showPasswordModal={showPasswordModal}
        setShowPasswordModal={setShowPasswordModal}
        currentPasswordInput={currentPasswordInput}
        setCurrentPasswordInput={setCurrentPasswordInput}
        newPasswordInput={newPasswordInput}
        setNewPasswordInput={setNewPasswordInput}
        confirmNewPasswordInput={confirmNewPasswordInput}
        setConfirmNewPasswordInput={setConfirmNewPasswordInput}
        isPasswordSubmitting={isPasswordSubmitting}
        passwordError={passwordError}
        setPasswordError={setPasswordError}
        passwordSuccessMsg={passwordSuccessMsg}
        handleChangePassword={handleChangePassword}
      />

      {/* Modal - Set Password (for Google OAuth users) */}
      <SetPasswordModal
        showModal={showSetPasswordModal}
        onClose={() => setShowSetPasswordModal(false)}
      />

      <FooterSection />
      </div>
    </UserOnlyGuard>
  );
}
