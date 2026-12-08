"use client";

import NotesView from "@/components/notes/notes-view";
import { useNotesPage } from "@/hooks/notes/use-notes-page";

export default function NotesPage() {
  const state = useNotesPage();

  return <NotesView {...state} />;
}
