"use client";

import { Check, FileText, Brain, ChevronRight } from "lucide-react";

interface NotesSectionProps {
  notesList: Array<{ id: number; title: string; tag: string; time: string; content: string }>;
  activeNoteId: number;
  setActiveNoteId: (id: number) => void;
  activeNote: { id: number; title: string; tag: string; time: string; content: string };
  editorMode: "code" | "preview";
  setEditorMode: (mode: "code" | "preview") => void;
  handleNoteContentChange: (content: string) => void;
}

export default function NotesSection({
  notesList,
  activeNoteId,
  setActiveNoteId,
  activeNote,
  editorMode,
  setEditorMode,
  handleNoteContentChange
}: NotesSectionProps) {
  return (
    <section id="notes" className="px-6 py-24 max-w-7xl mx-auto scroll-mt-24">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        
        {/* Left info column */}
        <div className="notes-text lg:col-span-5 flex flex-col gap-6 text-left">
          <div className="w-12 h-12 rounded-xl bg-pink-500/10 text-pink-600 flex items-center justify-center font-bold">03</div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-white leading-[1.15] flex flex-wrap">
            {["Construct", "your", "digital", "second", "brain"].map((word, i) => (
              <span key={i} className="inline-block overflow-hidden mr-2">
                <span className="inline-block notes-header-word">{word}</span>
              </span>
            ))}
          </h2>
          <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Don't let ideas disappear. Jot down summaries, take notes in Markdown, attach category tags, and connect different nodes of knowledge together with bidirectional wiki-links.
          </p>
          
          <ul className="flex flex-col gap-3 font-semibold text-sm text-zinc-700 dark:text-zinc-300">
            <li className="flex items-center gap-3">
              <div className="h-5 w-5 rounded-full bg-pink-500/10 text-pink-600 flex items-center justify-center">
                <Check className="h-3 w-3 stroke-[3]" />
              </div>
              Live Markdown editor and syntax highlighter
            </li>
            <li className="flex items-center gap-3">
              <div className="h-5 w-5 rounded-full bg-pink-500/10 text-pink-600 flex items-center justify-center">
                <Check className="h-3 w-3 stroke-[3]" />
              </div>
              Bidirectional links [[Wiki-Links]] to connect notes
            </li>
            <li className="flex items-center gap-3">
              <div className="h-5 w-5 rounded-full bg-pink-500/10 text-pink-600 flex items-center justify-center">
                <Check className="h-3 w-3 stroke-[3]" />
              </div>
              Aesthetic knowledge network map simulation
            </li>
          </ul>
        </div>

        {/* Right mockup column */}
        <div className="notes-mockup tilt-3d lg:col-span-7 p-6 rounded-2xl bg-zinc-900 text-zinc-100 border border-zinc-800 flex flex-col gap-6 text-left shadow-2xl relative">
          {/* Note Editor Header */}
          <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-pink-500" />
              <span className="text-xs font-mono font-bold text-zinc-400">Editor: {activeNote.title}</span>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => setEditorMode("code")}
                className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold transition-all ${
                  editorMode === "code" ? "bg-pink-500/20 text-pink-400" : "text-zinc-500 hover:text-zinc-300"
                }`}
              >
                Markdown
              </button>
              <button 
                onClick={() => setEditorMode("preview")}
                className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold transition-all ${
                  editorMode === "preview" ? "bg-pink-500/20 text-pink-400" : "text-zinc-500 hover:text-zinc-300"
                }`}
              >
                Preview
              </button>
            </div>
          </div>

          {/* Editor Workspace */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 min-h-[250px]">
            {/* Navigation Pane */}
            <div className="md:col-span-2 flex flex-col gap-2 border-r border-zinc-850/80 pr-2">
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider pl-1 mb-1">Vault Folder</span>
              {notesList.map((note) => (
                <div 
                  key={note.id}
                  onClick={() => setActiveNoteId(note.id)}
                  className={`p-2 rounded font-mono text-[11px] cursor-pointer transition-all ${
                    note.id === activeNoteId 
                      ? "bg-zinc-800/80 text-pink-400 font-bold" 
                      : "text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-200"
                  }`}
                >
                  📄 {note.title}
                </div>
              ))}
              
              {/* Knowledge Graph Micro-Simulation */}
              <div className="mt-4 pt-3 border-t border-zinc-850">
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider pl-1 block mb-2">Network Map</span>
                <div className="h-20 bg-zinc-950 rounded border border-zinc-800/60 relative overflow-hidden flex items-center justify-center">
                  {/* SVG Connectors */}
                  <svg className="absolute inset-0 h-full w-full pointer-events-none">
                    <line x1="20%" y1="50%" x2="50%" y2="20%" stroke="rgba(236, 72, 153, 0.2)" strokeWidth="1" />
                    <line x1="20%" y1="50%" x2="50%" y2="80%" stroke="rgba(236, 72, 153, 0.2)" strokeWidth="1" />
                    <line x1="50%" y1="20%" x2="80%" y2="50%" stroke="rgba(236, 72, 153, 0.2)" strokeWidth="1" />
                    <line x1="50%" y1="80%" x2="80%" y2="50%" stroke="rgba(236, 72, 153, 0.2)" strokeWidth="1" />
                    <line x1="50%" y1="20%" x2="50%" y2="80%" stroke="rgba(236, 72, 153, 0.4)" strokeWidth="1.5" className="animate-pulse" />
                  </svg>
                  {/* Nodes */}
                  <div className="absolute top-[10%] left-[40%] h-2 w-2 rounded-full bg-pink-500 shadow-lg shadow-pink-500/50" />
                  <div className="absolute bottom-[10%] left-[40%] h-2 w-2 rounded-full bg-indigo-500 shadow-lg shadow-indigo-500/50" />
                  <div className="absolute left-[10%] top-[40%] h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/50" />
                  <div className="absolute right-[10%] top-[40%] h-2 w-2 rounded-full bg-pink-400" />
                  <span className="text-[8px] font-mono text-pink-400 bg-pink-950/80 px-1 rounded border border-pink-500/20 z-10">Atomic Habits</span>
                </div>
              </div>
            </div>

            {/* Editor Content Area */}
            <div className="md:col-span-3 flex flex-col gap-2">
              {editorMode === "code" ? (
                <textarea 
                  value={activeNote.content}
                  onChange={(e) => handleNoteContentChange(e.target.value)}
                  className="w-full h-full bg-transparent border-0 outline-none text-zinc-300 font-mono text-xs leading-relaxed resize-none p-1 focus:ring-0 focus:outline-none"
                  placeholder="Type markdown here..."
                />
              ) : (
                <div className="w-full h-full text-zinc-300 text-xs leading-relaxed overflow-y-auto max-h-[240px] pr-1 scrollbar-thin">
                  <h1 className="text-base font-bold text-white mb-2 border-b border-zinc-800 pb-1">{activeNote.title}</h1>
                  <div className="flex flex-col gap-3">
                    <p className="text-[11px] text-zinc-400 italic">Category: <span className="text-pink-400">#{activeNote.tag}</span></p>
                    <p className="font-semibold text-white mt-1">Core Principles</p>
                    <ul className="list-disc pl-4 flex flex-col gap-1.5 text-zinc-400">
                      <li><strong className="text-zinc-200">1% better every day</strong>: Compounding improvement is massive.</li>
                      <li><strong className="text-zinc-200">Systems &gt; Goals</strong>: You fall to the level of your systems.</li>
                    </ul>
                    <span className="text-indigo-400 font-bold hover:underline cursor-pointer block mt-2">➔ [[My Daily Habit Loop]]</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Editor Stats Footer */}
          <div className="mt-auto pt-3 border-t border-zinc-800 flex justify-between items-center text-[10px] text-zinc-500 font-mono">
            <span>Lines: {activeNote.content.split('\n').length}</span>
            <span className="text-indigo-400">Ctrl + S to compile links</span>
          </div>
        </div>

      </div>
    </section>
  );
}
