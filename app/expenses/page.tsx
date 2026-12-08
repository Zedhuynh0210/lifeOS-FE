"use client";

import ExpensesView from "@/components/expenses/expenses-view";
import { useExpensesPage } from "@/hooks/expenses/use-expenses-page";

export default function ExpensesPage() {
  const state = useExpensesPage();

  return <ExpensesView {...state} />;
}
