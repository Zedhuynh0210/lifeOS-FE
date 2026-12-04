"use client";

import { motion, AnimatePresence } from "framer-motion";
import { FileText, Shield } from "lucide-react";

interface TermsModalProps {
  showTermsModal: boolean;
  setShowTermsModal: (show: boolean) => void;
  onAccept: () => void;
}

export default function TermsModal({
  showTermsModal,
  setShowTermsModal,
  onAccept
}: TermsModalProps) {
  return (
    <AnimatePresence>
      {showTermsModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setShowTermsModal(false)}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 350 }}
            className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl relative"
            onClick={e => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center text-left">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-indigo-500 dark:text-indigo-400" />
                <h3 className="text-xl font-bold text-zinc-900 dark:text-white">Terms & Conditions</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowTermsModal(false)}
                className="text-zinc-400 dark:text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer text-sm font-semibold"
              >
                ✕
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="p-6 overflow-y-auto flex-1 flex flex-col gap-6 text-zinc-650 dark:text-zinc-350 text-sm leading-relaxed scrollbar-thin text-left">
              <div className="p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/10 flex gap-3.5 items-start">
                <Shield className="h-5.5 w-5.5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Life OS operates with a zero-knowledge architecture. Your notes, habits, and tasks are encrypted. Your privacy is paramount.
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <h4 className="font-bold text-zinc-800 dark:text-white flex items-center gap-2">
                  <span className="text-indigo-500 dark:text-indigo-400 font-mono text-xs">01.</span>
                  Acceptance of Terms
                </h4>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  By registering for, accessing, or using Life OS (&quot;the Service&quot;), you agree to be bound by these Terms & Conditions. If you do not agree to all terms, you may not access or use the Service.
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <h4 className="font-bold text-zinc-800 dark:text-white flex items-center gap-2">
                  <span className="text-indigo-500 dark:text-indigo-400 font-mono text-xs">02.</span>
                  Description of Service
                </h4>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Life OS provides a secure, unified personal productivity dashboard including task planner (Kanban), atomic habits streak tracking, and bidirectional markdown notes (Second Brain).
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <h4 className="font-bold text-zinc-800 dark:text-white flex items-center gap-2">
                  <span className="text-indigo-500 dark:text-indigo-400 font-mono text-xs">03.</span>
                  User Accounts & Security
                </h4>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  To access certain features of the Service, you must create a secure user account requiring verification via email OTP. You are entirely responsible for keeping your credentials and verification tokens confidential.
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <h4 className="font-bold text-zinc-800 dark:text-white flex items-center gap-2">
                  <span className="text-indigo-500 dark:text-indigo-400 font-mono text-xs">04.</span>
                  Intellectual Property
                </h4>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  All proprietary code, branding assets, stylesheets, icons, and micro-animations belong exclusively to Life OS. You are prohibited from copy-pasting, cloning, scraping, or commercializing any portion of our Service.
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <h4 className="font-bold text-zinc-800 dark:text-white flex items-center gap-2">
                  <span className="text-indigo-500 dark:text-indigo-400 font-mono text-xs">05.</span>
                  Limitation of Liability
                </h4>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  The Service is provided on an &quot;AS IS&quot; and &quot;AS AVAILABLE&quot; basis. Life OS shall not be held liable for any data loss, service interruptions, or server outages, nor any direct or indirect damages.
                </p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-zinc-200 dark:border-zinc-800 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowTermsModal(false)}
                className="px-5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white text-xs font-semibold cursor-pointer transition-colors"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  onAccept();
                  setShowTermsModal(false);
                }}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors shadow-lg shadow-indigo-600/20"
              >
                Accept Terms
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
