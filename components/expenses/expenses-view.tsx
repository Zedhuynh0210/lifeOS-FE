"use client";

import { Loader2, Plus, ReceiptText, RefreshCw, Tag, Wallet } from "lucide-react";
import Navbar from "@/components/navbar";
import FooterSection from "@/components/landing/footer-section";
import UserOnlyGuard from "@/components/auth/user-only-guard";
import ActiveDateBadge from "@/components/calendar/active-date-badge";
import { Button } from "@/components/ui/button";
import CategoriesPanel from "@/components/expenses/categories-panel";
import CategoryDeleteModal from "@/components/expenses/category-delete-modal";
import CategoryEditorModal from "@/components/expenses/category-editor-modal";
import ExpenseDeleteModal from "@/components/expenses/expense-delete-modal";
import ExpenseDetailModal from "@/components/expenses/expense-detail-modal";
import ExpenseEditorModal from "@/components/expenses/expense-editor-modal";
import ExpensesTransactionsSection from "@/components/expenses/expenses-transactions-section";
import type { UseExpensesPageReturn } from "@/hooks/expenses/use-expenses-page";

export type ExpensesViewProps = UseExpensesPageReturn;

export default function ExpensesView({
  isCheckingAuth,
  selectedDate,
  activeTab,
  setActiveTab,
  scopeMode,
  setScopeMode,
  expenseTypeFilter,
  setExpenseTypeFilter,
  expenseSearch,
  setExpenseSearch,
  expenses,
  expensePagination,
  handleExpensePageChange,
  isFetchingExpenses,
  categories,
  visibleCategories,
  categoryCounts,
  categoryTypeFilter,
  setCategoryTypeFilter,
  categorySearch,
  setCategorySearch,
  isCategoryModalOpen,
  editingCategory,
  isSavingCategory,
  openCreateCategoryModal,
  openEditCategoryModal,
  closeCategoryModal,
  handleSaveCategory,
  deletingCategory,
  deleteCategoryError,
  isDeletingCategory,
  requestDeleteCategory,
  cancelDeleteCategory,
  confirmDeleteCategory,
  isExpenseModalOpen,
  editingExpense,
  isSavingExpense,
  deletingExpense,
  isDeletingExpense,
  requestDeleteExpense,
  cancelDeleteExpense,
  confirmDeleteExpense,
  viewingExpense,
  isLoadingExpenseDetail,
  openExpenseDetailModal,
  closeExpenseDetailModal,
  openCreateExpenseModal,
  openEditExpenseModal,
  closeExpenseModal,
  handleQuickCreateCategoryFromExpense,
  handleSaveExpense,
  summary,
  selectedCategoryId,
  setSelectedCategoryId,
  isLoading,
  isLoadingCategories,
  isCategoriesError,
  categoriesErrorMessage,
  isFetchingAny,
  handleRefresh,
}: ExpensesViewProps) {
  return (
    <UserOnlyGuard>
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 flex flex-col justify-between transition-colors duration-300">
        <Navbar />

        <main className="flex-1 pt-24 pb-20 px-4 sm:px-6 max-w-6xl w-full mx-auto">
          {isCheckingAuth ? (
            <div className="min-h-[55vh] flex flex-col items-center justify-center gap-3 text-zinc-500 dark:text-zinc-400">
              <Loader2 className="h-7 w-7 text-indigo-600 animate-spin" />
              <p className="text-sm font-semibold">Loading expenses...</p>
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-xl border bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 shrink-0">
                    <Wallet className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
                        My Expenses
                      </h1>
                      <ActiveDateBadge />
                    </div>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
                      Track income, expenses, and categories linked to your calendar.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800">
                    <button
                      type="button"
                      onClick={() => setActiveTab("transactions")}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        activeTab === "transactions"
                          ? "bg-indigo-600 text-white shadow-xs"
                          : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                      }`}
                    >
                      <ReceiptText className="h-3.5 w-3.5" />
                      <span>Transactions</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("categories")}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        activeTab === "categories"
                          ? "bg-indigo-600 text-white shadow-xs"
                          : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                      }`}
                    >
                      <Tag className="h-3.5 w-3.5" />
                      <span>Categories</span>
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none ${
                          activeTab === "categories"
                            ? "bg-white/20 text-white"
                            : "bg-zinc-200/80 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300"
                        }`}
                      >
                        {categoryCounts.total}
                      </span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleRefresh}
                    disabled={isFetchingAny}
                    aria-label="Refresh expenses and categories"
                    title="Refresh"
                    className="h-10 w-10 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/80 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`h-4 w-4 ${isFetchingAny ? "animate-spin" : ""}`}
                    />
                  </button>

                  {activeTab === "transactions" ? (
                    <Button
                      type="button"
                      onClick={openCreateExpenseModal}
                      className="h-10 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm shadow-indigo-600/20 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                      <span>New Transaction</span>
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      onClick={openCreateCategoryModal}
                      className="h-10 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm shadow-indigo-600/20 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                      <span>New Category</span>
                    </Button>
                  )}
                </div>
              </div>

              {activeTab === "transactions" ? (
                <ExpensesTransactionsSection
                  scopeMode={scopeMode}
                  onScopeModeChange={setScopeMode}
                  typeFilter={expenseTypeFilter}
                  onTypeFilterChange={setExpenseTypeFilter}
                  searchQuery={expenseSearch}
                  onSearchChange={setExpenseSearch}
                  expenses={expenses}
                  pagination={expensePagination}
                  onPageChange={handleExpensePageChange}
                  isFetching={isFetchingExpenses}
                  categories={categories}
                  summary={summary}
                  selectedCategoryId={selectedCategoryId}
                  onSelectCategoryId={setSelectedCategoryId}
                  isLoading={isLoading}
                  onCreateExpense={openCreateExpenseModal}
                  onViewExpense={openExpenseDetailModal}
                  onEditExpense={openEditExpenseModal}
                  onDeleteExpense={requestDeleteExpense}
                />
              ) : (
                <CategoriesPanel
                  categories={visibleCategories}
                  totalCategoriesCount={categoryCounts.total}
                  incomeCategoriesCount={categoryCounts.income}
                  expenseCategoriesCount={categoryCounts.expense}
                  typeFilter={categoryTypeFilter}
                  onTypeFilterChange={setCategoryTypeFilter}
                  searchQuery={categorySearch}
                  onSearchChange={setCategorySearch}
                  isLoading={isLoadingCategories}
                  isError={isCategoriesError}
                  errorMessage={categoriesErrorMessage}
                  onRetry={handleRefresh}
                  onCreateCategory={openCreateCategoryModal}
                  onEditCategory={openEditCategoryModal}
                  onDeleteCategory={requestDeleteCategory}
                />
              )}
            </div>
          )}
        </main>

        <FooterSection />

        <ExpenseDetailModal
          expense={viewingExpense}
          categories={categories}
          isLoading={isLoadingExpenseDetail}
          onClose={closeExpenseDetailModal}
          onEdit={openEditExpenseModal}
          onDelete={requestDeleteExpense}
        />

        <ExpenseDeleteModal
          expense={deletingExpense}
          isDeleting={isDeletingExpense}
          onCancel={cancelDeleteExpense}
          onConfirm={confirmDeleteExpense}
        />

        <ExpenseEditorModal
          open={isExpenseModalOpen}
          expense={editingExpense}
          defaultDate={selectedDate}
          categories={categories}
          isSubmitting={isSavingExpense}
          onClose={closeExpenseModal}
          onQuickCreateCategory={handleQuickCreateCategoryFromExpense}
          onSubmit={handleSaveExpense}
        />

        <CategoryEditorModal
          open={isCategoryModalOpen}
          category={editingCategory}
          defaultType={
            categoryTypeFilter === "INCOME" ? "INCOME" : "EXPENSE"
          }
          existingCategories={categories}
          isSubmitting={isSavingCategory}
          onClose={closeCategoryModal}
          onSubmit={handleSaveCategory}
        />

        <CategoryDeleteModal
          category={deletingCategory}
          isDeleting={isDeletingCategory}
          errorMessage={deleteCategoryError}
          onCancel={cancelDeleteCategory}
          onConfirm={confirmDeleteCategory}
        />
      </div>
    </UserOnlyGuard>
  );
}
