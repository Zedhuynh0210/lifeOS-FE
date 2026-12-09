"use client";

import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import EditProfileSettingsFields from "@/components/profile/edit-profile-settings-fields";
import type { UserProfile } from "@/types/auth";

interface EditProfileModalProps {
  showModal: boolean;
  setShowModal: (show: boolean) => void;
  isMandatoryUpdate: boolean;
  nameInput: string;
  setNameInput: (name: string) => void;
  ageInput: string;
  setAgeInput: (age: string) => void;
  phoneInput: string;
  setPhoneInput: (phone: string) => void;
  avatarPreview: string | null;
  handleFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  avatarFile: File | null;
  themeSetting: string;
  setThemeSetting: (theme: string) => void;
  notificationsSetting: boolean;
  setNotificationsSetting: (notif: boolean) => void;
  isSubmitting: boolean;
  error: string;
  setError: (err: string) => void;
  successMsg: string;
  handleUpdateProfile: (e: React.FormEvent) => void;
  profile: UserProfile | null;
}

const INPUT_CLASS =
  "w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 dark:placeholder-zinc-600 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium";

export default function EditProfileModal({
  showModal,
  setShowModal,
  isMandatoryUpdate,
  nameInput,
  setNameInput,
  ageInput,
  setAgeInput,
  phoneInput,
  setPhoneInput,
  avatarPreview,
  handleFileChange,
  avatarFile,
  themeSetting,
  setThemeSetting,
  notificationsSetting,
  setNotificationsSetting,
  isSubmitting,
  error,
  setError,
  successMsg,
  handleUpdateProfile,
  profile,
}: EditProfileModalProps) {
  const router = useRouter();

  const handleClose = () => {
    setShowModal(false);
    setError("");
  };

  return (
    <AnimatePresence>
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              if (!isMandatoryUpdate) handleClose();
            }}
            className="absolute inset-0 bg-black/50 dark:bg-black/75 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.3 }}
            className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-xl p-6 relative z-10 shadow-2xl overflow-hidden text-left"
          >
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-500" />

            <div className="flex flex-col items-center text-center mb-6">
              <div className="p-3 bg-amber-500/10 text-amber-600 dark:text-amber-500 rounded-2xl border border-amber-500/20 mb-4 animate-pulse">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <h2 className="text-xl font-extrabold text-zinc-900 dark:text-white">
                {isMandatoryUpdate
                  ? "Complete Your Profile"
                  : "Edit Profile Info"}
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2 max-w-sm">
                {isMandatoryUpdate
                  ? "Age and phone number are required to configure your Life OS personalization settings correctly."
                  : "Update your name, age, phone number, and avatar image to keep your profile settings up to date."}
              </p>
            </div>

            <form onSubmit={handleUpdateProfile} className="flex flex-col gap-5">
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

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {!isMandatoryUpdate && (
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={nameInput}
                      onChange={(e) => {
                        setNameInput(e.target.value);
                        if (error) setError("");
                      }}
                      className={INPUT_CLASS}
                      placeholder="Jane Doe"
                    />
                  </div>
                )}

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                    Age
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="120"
                    required
                    value={ageInput}
                    onChange={(e) => {
                      setAgeInput(e.target.value);
                      if (error) setError("");
                    }}
                    className={INPUT_CLASS}
                    placeholder="25"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={phoneInput}
                    onChange={(e) => {
                      setPhoneInput(e.target.value);
                      if (error) setError("");
                    }}
                    className={INPUT_CLASS}
                    placeholder="+84987654321"
                  />
                </div>

                {!isMandatoryUpdate && (
                  <EditProfileSettingsFields
                    nameInput={nameInput}
                    profile={profile}
                    avatarPreview={avatarPreview}
                    avatarFile={avatarFile}
                    handleFileChange={handleFileChange}
                    themeSetting={themeSetting}
                    setThemeSetting={setThemeSetting}
                    notificationsSetting={notificationsSetting}
                    setNotificationsSetting={setNotificationsSetting}
                  />
                )}
              </div>

              <div className="flex gap-3 mt-4 border-t border-zinc-200 dark:border-zinc-800/40 pt-4">
                {isMandatoryUpdate ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.push("/")}
                    className="flex-1 py-4 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800/60 transition-all font-semibold rounded-xl"
                  >
                    Back
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleClose}
                    className="flex-1 py-4 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800/60 transition-all font-semibold rounded-xl"
                  >
                    Cancel
                  </Button>
                )}
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/35 transition-all flex justify-center items-center gap-2 cursor-pointer"
                >
                  {isSubmitting ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    "Save Details"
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
