"use client";

import { Loader2 } from "lucide-react";
import Navbar from "@/components/navbar";
import FooterSection from "@/components/landing/footer-section";
import UserOnlyGuard from "@/components/auth/user-only-guard";
import CategoriesPanel from "@/components/expenses/categories-panel";
import CategoryDeleteModal from "@/components/expenses/category-delete-modal";
import CategoryEditorModal from "@/components/expenses/category-editor-modal";
import ExpenseDeleteModal from "@/components/expenses/expense-delete-modal";
import ExpenseDetailModal from "@/components/expenses/expense-detail-modal";
import ExpenseEditorModal from "@/components/expenses/expense-editor-modal";
import ExpensesHeader from "@/components/expenses/expenses-header";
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
  dateRange,
  setDateRange,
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
              <ExpensesHeader
                activeTab={activeTab}
                onTabChange={setActiveTab}
                categoriesTotal={categoryCounts.total}
                isFetchingAny={isFetchingAny}
                onRefresh={handleRefresh}
                onCreateExpense={openCreateExpenseModal}
                onCreateCategory={openCreateCategoryModal}
              />

              {activeTab === "transactions" ? (
                <ExpensesTransactionsSection
                  scopeMode={scopeMode}
                  onScopeModeChange={setScopeMode}
                  dateRange={dateRange}
                  onDateRangeChange={setDateRange}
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
