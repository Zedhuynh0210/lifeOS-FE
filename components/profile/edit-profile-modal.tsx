"use client";

import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { 
  AlertTriangle, 
  CheckCircle2, 
  Upload, 
  Settings, 
  Loader2 
} from "lucide-react";
import { UserProfile } from "@/types/auth";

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
  profile
}: EditProfileModalProps) {
  const router = useRouter();

  return (
    <AnimatePresence>
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              if (!isMandatoryUpdate) {
                setShowModal(false);
                setError("");
              }
            }}
            className="absolute inset-0 bg-black/50 dark:bg-black/75 backdrop-blur-md"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.3 }}
            className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-xl p-6 relative z-10 shadow-2xl overflow-hidden text-left"
          >
            {/* Ambient Glow */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-500" />

            <div className="flex flex-col items-center text-center mb-6">
              <div className="p-3 bg-amber-500/10 text-amber-600 dark:text-amber-500 rounded-2xl border border-amber-500/20 mb-4 animate-pulse">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <h2 className="text-xl font-extrabold text-zinc-900 dark:text-white">
                {isMandatoryUpdate ? "Complete Your Profile" : "Edit Profile Info"}
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2 max-w-sm">
                {isMandatoryUpdate
                  ? "Age and phone number are required to configure your Life OS personalization settings correctly."
                  : "Update your name, age, phone number, and avatar image to keep your profile settings up to date."}
              </p>
            </div>

            <form onSubmit={handleUpdateProfile} className="flex flex-col gap-5">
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

              {/* Form Fields Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {isMandatoryUpdate ? (
                  <>
                    {/* Age Input */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Age</label>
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
                        className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 dark:placeholder-zinc-600 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium"
                        placeholder="25"
                      />
                    </div>

                    {/* Phone Input */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Phone Number</label>
                      <input
                        type="tel"
                        required
                        value={phoneInput}
                        onChange={(e) => {
                          setPhoneInput(e.target.value);
                          if (error) setError("");
                        }}
                        className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 dark:placeholder-zinc-600 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium"
                        placeholder="+84987654321"
                      />
                    </div>
                  </>
                ) : (
                  <>
                    {/* Name Input */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Full Name</label>
                      <input
                        type="text"
                        required
                        value={nameInput}
                        onChange={(e) => {
                          setNameInput(e.target.value);
                          if (error) setError("");
                        }}
                        className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 dark:placeholder-zinc-600 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium"
                        placeholder="Jane Doe"
                      />
                    </div>

                    {/* Age Input */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Age</label>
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
                        className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 dark:placeholder-zinc-600 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium"
                        placeholder="25"
                      />
                    </div>

                    {/* Phone Input */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Phone Number</label>
                      <input
                        type="tel"
                        required
                        value={phoneInput}
                        onChange={(e) => {
                          setPhoneInput(e.target.value);
                          if (error) setError("");
                        }}
                        className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 dark:placeholder-zinc-600 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium"
                        placeholder="+84987654321"
                      />
                    </div>

                    {/* Avatar File Selector */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Avatar Image</label>
                      <div className="flex items-center gap-3">
                        {avatarPreview ? (
                          <img
                            src={avatarPreview}
                            alt="Preview"
                            className="w-11 h-11 rounded-full object-cover border border-zinc-200 dark:border-zinc-800 shadow-md shrink-0"
                          />
                        ) : profile?.avatar ? (
                          <img
                            src={profile.avatar}
                            alt={profile.name}
                            className="w-11 h-11 rounded-full object-cover border border-zinc-200 dark:border-zinc-800 shadow-md shrink-0"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-500 text-white flex items-center justify-center font-extrabold text-sm shrink-0">
                            {nameInput ? nameInput.charAt(0).toUpperCase() : "?"}
                          </div>
                        )}
                        <label className="flex-grow flex flex-col items-center justify-center border border-dashed border-zinc-200 dark:border-zinc-800 hover:border-indigo-500/50 rounded-xl py-2 px-3 bg-zinc-50 dark:bg-zinc-950/40 hover:bg-zinc-100 dark:hover:bg-zinc-950/70 transition-all cursor-pointer group text-center select-none">
                          <Upload className="h-4 w-4 text-zinc-400 dark:text-zinc-500 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors mb-0.5" />
                          <span className="text-[10px] font-semibold text-zinc-500 dark:text-zinc-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 max-w-[120px] truncate">
                            {avatarFile ? avatarFile.name : "Choose file..."}
                          </span>
                          <input
                            type="file"
                            accept="image/jpeg, image/jpg, image/png, image/webp"
                            onChange={handleFileChange}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>

                    {/* Settings Section (Spans both columns) */}
                    <div className="border-t border-zinc-200 dark:border-zinc-800/60 pt-4 mt-1 flex flex-col gap-3 col-span-1 md:col-span-2">
                      <h3 className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Settings className="h-4 w-4" />
                        App Settings
                      </h3>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Theme Select */}
                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Theme</label>
                          <select
                            value={themeSetting}
                            onChange={(e) => setThemeSetting(e.target.value)}
                            className="w-full px-3 py-3 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-800 dark:text-zinc-200 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium cursor-pointer"
                          >
                            <option value="dark">Dark Theme</option>
                            <option value="light">Light Theme</option>
                          </select>
                        </div>

                        {/* Notifications Toggle */}
                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Notifications</label>
                          <div className="flex items-center h-full pt-1">
                            <label className="relative inline-flex items-center cursor-pointer select-none">
                              <input
                                  type="checkbox"
                                  checked={notificationsSetting}
                                  onChange={(e) => setNotificationsSetting(e.target.checked)}
                                  className="sr-only peer"
                                />
                              <div className="w-11 h-6 bg-zinc-200 dark:bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-zinc-400 dark:after:bg-zinc-400 peer-checked:after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                              <span className="ml-2.5 text-sm text-zinc-600 dark:text-zinc-300 font-medium">
                                {notificationsSetting ? "Enabled" : "Disabled"}
                              </span>
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 mt-4 border-t border-zinc-200 dark:border-zinc-800/40 pt-4">
                {isMandatoryUpdate ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      router.push("/");
                    }}
                    className="flex-1 py-4 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800/60 transition-all font-semibold rounded-xl"
                  >
                    Back
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowModal(false);
                      setError("");
                    }}
                    className="flex-1 py-4 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800/60 transition-all font-semibold rounded-xl"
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
