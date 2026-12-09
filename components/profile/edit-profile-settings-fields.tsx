"use client";

import { Settings, Upload } from "lucide-react";
import type { UserProfile } from "@/types/auth";

interface EditProfileSettingsFieldsProps {
  nameInput: string;
  profile: UserProfile | null;
  avatarPreview: string | null;
  avatarFile: File | null;
  handleFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  themeSetting: string;
  setThemeSetting: (theme: string) => void;
  notificationsSetting: boolean;
  setNotificationsSetting: (notif: boolean) => void;
}

export default function EditProfileSettingsFields({
  nameInput,
  profile,
  avatarPreview,
  avatarFile,
  handleFileChange,
  themeSetting,
  setThemeSetting,
  notificationsSetting,
  setNotificationsSetting,
}: EditProfileSettingsFieldsProps) {
  return (
    <>
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
          Avatar Image
        </label>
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

      <div className="border-t border-zinc-200 dark:border-zinc-800/60 pt-4 mt-1 flex flex-col gap-3 col-span-1 md:col-span-2">
        <h3 className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
          <Settings className="h-4 w-4" />
          App Settings
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
              Theme
            </label>
            <select
              value={themeSetting}
              onChange={(e) => setThemeSetting(e.target.value)}
              className="w-full px-3 py-3 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-800 dark:text-zinc-200 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium cursor-pointer"
            >
              <option value="dark">Dark Theme</option>
              <option value="light">Light Theme</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
              Notifications
            </label>
            <div className="flex items-center h-full pt-1">
              <label className="relative inline-flex items-center cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={notificationsSetting}
                  onChange={(e) => setNotificationsSetting(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-zinc-200 dark:bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-zinc-400 dark:after:bg-zinc-400 peer-checked:after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600" />
                <span className="ml-2.5 text-sm text-zinc-600 dark:text-zinc-300 font-medium">
                  {notificationsSetting ? "Enabled" : "Disabled"}
                </span>
              </label>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
