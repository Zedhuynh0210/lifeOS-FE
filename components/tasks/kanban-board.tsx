"use client";

import KanbanBoardView from "@/components/tasks/kanban-board-view";
import { useKanbanBoard } from "@/hooks/tasks/use-kanban-board";

export default function KanbanBoard() {
  const board = useKanbanBoard();

  return <KanbanBoardView {...board} />;
}
