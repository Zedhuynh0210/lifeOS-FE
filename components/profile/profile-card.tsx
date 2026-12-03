"use client";

import { Button } from "@/components/ui/button";
import { 
  User, 
  Mail, 
  Phone, 
  Calendar, 
  Shield, 
  AlertTriangle, 
  CheckCircle2, 
  Pencil,
  KeyRound,
  Settings
} from "lucide-react";
import { UserProfile } from "@/types/auth";

interface ProfileCardProps {
  profile: UserProfile;
  onEditClick: () => void;
  onChangePasswordClick: () => void;
  onSetPasswordClick: () => void;
  formatDate: (dateStr?: string) => string;
}

export default function ProfileCard({
  profile,
  onEditClick,
  onChangePasswordClick,
  onSetPasswordClick,
  formatDate
}: ProfileCardProps) {
  return (
    <div className="bg-white/70 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800/80 rounded-2xl p-6 md:p-8 backdrop-blur-md shadow-2xl relative overflow-hidden transition-colors duration-300">
      {/* Card top gradient line */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-500" />

      <div className="flex flex-col md:flex-row items-center gap-6 pb-6 border-b border-zinc-200 dark:border-zinc-800/60 transition-colors duration-300">
        {/* Avatar Display */}
        {profile.avatar ? (
          <img
            src={profile.avatar}
            alt={profile.name}
            className="w-20 h-20 rounded-full object-cover border border-zinc-200 dark:border-zinc-800 shadow-lg transition-colors duration-300"
          />
        ) : (
          <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-500 text-white flex items-center justify-center font-extrabold text-3xl shadow-xl shadow-indigo-500/10">
            {profile.name.charAt(0).toUpperCase()}
          </div>
        )}

        <div className="text-center md:text-left flex-grow">
          <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white flex items-center justify-center md:justify-start gap-2">
            {profile.name}
            <span className="text-xs bg-indigo-500/10 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 font-bold px-2 py-0.5 rounded-full border border-indigo-500/20">
              {profile.role}
            </span>
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">{profile.email}</p>
        </div>

        <div className="flex flex-col gap-2.5 w-full md:w-auto shrink-0">
          <Button
            onClick={onEditClick}
            variant="outline"
            className="rounded-xl flex items-center justify-center gap-2 py-3 px-4 border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800/60 text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-200 transition-all font-semibold w-full md:min-w-[150px] cursor-pointer"
          >
            <Pencil className="h-4 w-4" />
            Edit Profile
          </Button>

          {profile.hasPassword === false ? (
            <Button
              onClick={onSetPasswordClick}
              className="rounded-xl flex items-center justify-center gap-2 py-3 px-4 bg-gradient-to-r from-indigo-600 via-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white transition-all font-bold shadow-md shadow-indigo-600/20 w-full md:min-w-[150px] cursor-pointer"
            >
              <KeyRound className="h-4 w-4" />
              Set Password
            </Button>
          ) : (
            <Button
              onClick={onChangePasswordClick}
              variant="outline"
              className="rounded-xl flex items-center justify-center gap-2 py-3 px-4 border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800/60 text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-200 transition-all font-semibold w-full md:min-w-[150px] cursor-pointer"
            >
              <KeyRound className="h-4 w-4" />
              Change Password
            </Button>
          )}
        </div>
      </div>

      {/* Grid of Profile Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
        <div className="flex items-start gap-3.5">
          <div className="p-2 bg-zinc-100 dark:bg-zinc-800/50 rounded-lg text-zinc-500 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800/60 shrink-0 transition-colors duration-300">
            <User className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Display Name</h3>
            <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mt-0.5">{profile.name}</p>
          </div>
        </div>

        <div className="flex items-start gap-3.5">
          <div className="p-2 bg-zinc-100 dark:bg-zinc-800/50 rounded-lg text-zinc-500 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800/60 shrink-0 transition-colors duration-300">
            <Mail className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Email Address</h3>
            <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mt-0.5 truncate">{profile.email}</p>
          </div>
        </div>

        <div className="flex items-start gap-3.5">
          <div className="p-2 bg-zinc-100 dark:bg-zinc-800/50 rounded-lg text-zinc-500 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800/60 shrink-0 transition-colors duration-300">
            <Calendar className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Age</h3>
            {profile.age !== null ? (
              <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mt-0.5">{profile.age} years old</p>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-500 font-bold bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-lg mt-1">
                <AlertTriangle className="h-3.5 w-3.5" />
                Not provided
              </span>
            )}
          </div>
        </div>

        <div className="flex items-start gap-3.5">
          <div className="p-2 bg-zinc-100 dark:bg-zinc-800/50 rounded-lg text-zinc-500 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800/60 shrink-0 transition-colors duration-300">
            <Phone className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Phone Number</h3>
            {profile.phone ? (
              <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mt-0.5">{profile.phone}</p>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-500 font-bold bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-lg mt-1">
                <AlertTriangle className="h-3.5 w-3.5" />
                Not provided
              </span>
            )}
          </div>
        </div>

        <div className="flex items-start gap-3.5">
          <div className="p-2 bg-zinc-100 dark:bg-zinc-800/50 rounded-lg text-zinc-500 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800/60 shrink-0 transition-colors duration-300">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Verification Status</h3>
            <span className="inline-flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-500 font-bold bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-lg mt-1">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Verified Account
            </span>
          </div>
        </div>

        <div className="flex items-start gap-3.5">
          <div className="p-2 bg-zinc-100 dark:bg-zinc-800/50 rounded-lg text-zinc-500 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800/60 shrink-0 transition-colors duration-300">
            <KeyRound className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Account Password</h3>
            {profile.hasPassword === false ? (
              <div className="flex flex-wrap items-center gap-2 mt-1">
                <span className="inline-flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400 font-bold bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-lg">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Not configured (Google)
                </span>
                <button
                  type="button"
                  onClick={onSetPasswordClick}
                  className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                >
                  Set Now →
                </button>
              </div>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-500 font-bold bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-lg mt-1">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Configured
              </span>
            )}
          </div>
        </div>

        <div className="flex items-start gap-3.5">
          <div className="p-2 bg-zinc-100 dark:bg-zinc-800/50 rounded-lg text-zinc-500 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800/60 shrink-0 transition-colors duration-300">
            <Calendar className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Member Since</h3>
            <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mt-0.5">{formatDate(profile.createdAt)}</p>
          </div>
        </div>

        {/* Settings Display Section */}
        <div className="flex items-start gap-3.5 col-span-1 md:col-span-2 border-t border-zinc-200 dark:border-zinc-800/40 pt-4 mt-2 transition-colors duration-300">
          <div className="p-2 bg-zinc-100 dark:bg-zinc-800/50 rounded-lg text-zinc-500 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800/60 shrink-0 transition-colors duration-300">
            <Settings className="h-5 w-5" />
          </div>
          <div className="flex-grow">
            <h3 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">User Settings</h3>
            <div className="flex flex-wrap gap-2.5 mt-2">
              <span className="inline-flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800/80 px-2.5 py-1 rounded-lg transition-colors duration-300">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                Theme: <strong className="text-zinc-800 dark:text-white capitalize">{profile.settings?.theme || "dark"}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800/80 px-2.5 py-1 rounded-lg transition-colors duration-300">
                <span className={`w-1.5 h-1.5 rounded-full ${profile.settings?.notifications !== false ? "bg-emerald-500" : "bg-red-500"}`}></span>
                Notifications: <strong className="text-zinc-800 dark:text-white">{profile.settings?.notifications !== false ? "Enabled" : "Disabled"}</strong>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
