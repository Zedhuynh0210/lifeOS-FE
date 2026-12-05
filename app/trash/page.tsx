"use client";

import TrashView from "@/components/trash/trash-view";
import { useTrash } from "@/hooks/trash/use-trash";

export default function TrashPage() {
  const trash = useTrash();

  return <TrashView {...trash} />;
}
