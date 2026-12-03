"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

interface MockAccount {
  name: string;
  email: string;
  avatarText: string;
  avatarBg: string;
}

interface MockGoogleModalProps {
  showModal: boolean;
  onClose: () => void;
  onSelectAccount: (email: string, name: string) => Promise<void> | void;
}

export default function MockGoogleModal({
  showModal,
  onClose,
  onSelectAccount
}: MockGoogleModalProps) {
  const [loadingEmail, setLoadingEmail] = useState<string | null>(null);
  const [accounts, setAccounts] = useState<MockAccount[]>([
    {
      name: "Huynh Phuoc Thien (K17 HCM)",
      email: "thienhpse172095@fpt.edu.vn",
      avatarText: "HP",
      avatarBg: "bg-indigo-600"
    },
    {
      name: "Tran Duc Trung (K17 HCM)",
      email: "trungtdse170506@fpt.edu.vn",
      avatarText: "TT",
      avatarBg: "bg-emerald-600"
    },
    {
      name: "phuocthien021003@gmail.com",
      email: "phuocthien021003@gmail.com",
      avatarText: "P",
      avatarBg: "bg-amber-600"
    },
    {
      name: "Dang Khoa Ho",
      email: "hdk18112003@gmail.com",
      avatarText: "DK",
      avatarBg: "bg-rose-600"
    },
    {
      name: "Le Hoang Hai (K18 HCM)",
      email: "hailhse183904@fpt.edu.vn",
      avatarText: "LH",
      avatarBg: "bg-sky-600"
    }
  ]);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [newName, setNewName] = useState("");

  const handleSelectAccount = async (email: string, name: string) => {
    setLoadingEmail(email);
    try {
      await onSelectAccount(email, name);
    } finally {
      setLoadingEmail(null);
    }
  };

  const handleAddAccountSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail) return;

    const nameToUse = newName || newEmail.split("@")[0];
    const newAcc: MockAccount = {
      name: nameToUse,
      email: newEmail,
      avatarText: nameToUse.substring(0, 2).toUpperCase(),
      avatarBg: "bg-zinc-700"
    };

    setAccounts([...accounts, newAcc]);
    setNewEmail("");
    setNewName("");
    setShowAddForm(false);
  };

  return (
    <AnimatePresence>
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F0F0F] text-[#E3E3E3] font-sans">
          
          {/* Main Account Chooser Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="w-full max-w-[860px] min-h-[460px] bg-[#131314] border border-[#2D2D2D] rounded-[28px] overflow-hidden flex flex-col md:flex-row relative shadow-2xl"
          >
            {/* Loading overlay — nằm trong card, che toàn bộ card khi đang call API */}
            <AnimatePresence>
              {loadingEmail && (
                <motion.div
                  key="loading-overlay"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-[#131314]/95 backdrop-blur-sm rounded-[28px]"
                >
                  <div className="relative h-14 w-14">
                    <svg className="h-full w-full" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
                    </svg>
                    <span className="absolute -inset-1 border-2 border-transparent border-t-[#4285F4] rounded-full animate-spin" />
                  </div>
                  <p className="text-sm text-[#A8A8A8]">Signing in to Life OS...</p>
                </motion.div>
              )}
            </AnimatePresence>
            
            {/* Header top-left Google Logo */}
            <div className="absolute top-6 left-8 flex items-center gap-2.5">
              <svg className="h-5 w-5" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
              </svg>
              <span className="text-xs font-semibold text-[#E3E3E3]">Sign in with Google</span>
            </div>

            {/* Left Column (Brand Info) */}
            <div className="w-full md:w-1/2 p-8 pt-20 flex flex-col justify-start text-left">
              <h1 className="text-[32px] font-normal leading-tight text-[#E3E3E3] mt-4">
                Choose an account
              </h1>
              <p className="text-sm text-[#A8A8A8] mt-3">
                to continue to <span className="text-[#8AB4F8] hover:underline cursor-pointer">life-os.vn</span>
              </p>
            </div>

            {/* Right Column (Account Selector List) */}
            <div className="w-full md:w-1/2 p-8 pt-20 border-t md:border-t-0 md:border-l border-[#2D2D2D] flex flex-col justify-between overflow-y-auto max-h-[500px]">
              <div className="flex flex-col">
                <AnimatePresence mode="wait">
                  {!showAddForm ? (
                    <motion.div
                      key="list"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="divide-y divide-[#2D2D2D] text-left"
                    >
                      {accounts.map((acc, index) => (
                        <div
                          key={index}
                          onClick={() => !loadingEmail && handleSelectAccount(acc.email, acc.name)}
                          className={`flex items-center gap-4 py-3 rounded-lg px-2 -mx-2 transition-colors ${
                            loadingEmail
                              ? "opacity-60 cursor-not-allowed"
                              : "cursor-pointer hover:bg-[#202124]"
                          }`}
                        >
                          <div className={`relative h-[30px] w-[30px] shrink-0 rounded-full ${acc.avatarBg} flex items-center justify-center text-[11px] font-bold text-white uppercase`}>
                            {loadingEmail === acc.email ? (
                              <span className="absolute inset-0 flex items-center justify-center">
                                <span className="h-3.5 w-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                              </span>
                            ) : acc.avatarText}
                          </div>
                          <div className="flex flex-col leading-tight min-w-0">
                            <span className="text-[13px] font-medium text-[#E3E3E3] truncate">
                              {acc.name}
                            </span>
                            <span className="text-[11px] text-[#A8A8A8] truncate mt-0.5">
                              {acc.email}
                            </span>
                          </div>
                          {loadingEmail === acc.email && (
                            <span className="ml-auto text-[11px] text-[#8AB4F8] shrink-0">
                              Signing in...
                            </span>
                          )}
                        </div>
                      ))}

                      {/* Use another account button */}
                      <div
                        onClick={() => setShowAddForm(true)}
                        className="flex items-center gap-4 py-3.5 cursor-pointer hover:bg-[#202124] transition-colors rounded-lg px-2 -mx-2 mt-1"
                      >
                        <div className="h-[30px] w-[30px] rounded-full bg-[#303030]/40 border border-[#444] flex items-center justify-center text-[#8AB4F8]">
                          <Plus className="h-4 w-4" />
                        </div>
                        <span className="text-[13px] font-medium text-[#8AB4F8]">
                          Use another account
                        </span>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.form
                      key="form"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      onSubmit={handleAddAccountSubmit}
                      className="space-y-4 text-left pt-2"
                    >
                      <h3 className="text-sm font-semibold text-[#8AB4F8]">Add Mock Account</h3>
                      <div className="space-y-3">
                        <div>
                          <label className="block text-[11px] text-[#A8A8A8] uppercase font-bold tracking-wider mb-1">
                            Email Address
                          </label>
                          <input
                            type="email"
                            required
                            placeholder="user@example.com"
                            value={newEmail}
                            onChange={(e) => setNewEmail(e.target.value)}
                            className="w-full bg-[#1E1F20] border border-[#3C4043] rounded-lg py-2 px-3 text-xs text-[#E3E3E3] focus:outline-none focus:border-[#8AB4F8]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-[#A8A8A8] uppercase font-bold tracking-wider mb-1">
                            Display Name (Optional)
                          </label>
                          <input
                            type="text"
                            placeholder="John Doe"
                            value={newName}
                            onChange={(e) => setNewName(e.target.value)}
                            className="w-full bg-[#1E1F20] border border-[#3C4043] rounded-lg py-2 px-3 text-xs text-[#E3E3E3] focus:outline-none focus:border-[#8AB4F8]"
                          />
                        </div>
                      </div>
                      <div className="flex gap-2 pt-2">
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() => setShowAddForm(false)}
                          className="flex-1 text-xs text-[#A8A8A8] hover:bg-[#2D2D2D] py-2 rounded-lg"
                        >
                          Cancel
                        </Button>
                        <Button
                          type="submit"
                          className="flex-1 text-xs bg-[#8AB4F8] hover:bg-[#AECBFA] text-[#131314] py-2 rounded-lg font-semibold"
                        >
                          Add & Select
                        </Button>
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>

              {/* Close / Skip button */}
              <div className="mt-8 pt-4 border-t border-[#2D2D2D]/60 flex justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={!!loadingEmail}
                  className="text-xs text-[#8AB4F8] hover:underline cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:no-underline"
                >
                  Close Mock Chooser
                </button>
              </div>
            </div>

          </motion.div>

          {/* Footer Bar */}
          <div className="absolute bottom-6 left-8 right-8 flex justify-between items-center text-[11px] text-[#A8A8A8]">
            <div className="flex items-center gap-1 cursor-pointer hover:text-white">
              <span>English (United Kingdom)</span>
              <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </div>
            <div className="flex gap-4">
              <span className="cursor-pointer hover:text-white">Help</span>
              <span className="cursor-pointer hover:text-white">Privacy</span>
              <span className="cursor-pointer hover:text-white">Terms</span>
            </div>
          </div>

        </div>
      )}
    </AnimatePresence>
  );
}
