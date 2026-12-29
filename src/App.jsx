import { useState, useEffect, useMemo, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import TransactionForm from './components/TransactionForm';
import ConfirmModal from './components/ConfirmModal';
import Toast from './components/Toast';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Analytics from './pages/Analytics';
import Budget from './pages/Budget';
import { createSampleTransactions } from './data/sampleData';
import {
  loadTransactions,
  saveTransactions,
  loadMonthlyBudget,
  saveMonthlyBudget,
  loadCategoryBudgets,
  saveCategoryBudgets,
  loadTheme,
  saveTheme,
} from './utils/storage';
import {
  generateId,
  getCurrentMonthKey,
  getMonthKey,
  exportTransactionsToCSV,
} from './utils/formatters';

export default function App() {
  const [transactions, setTransactions] = useState(() => loadTransactions());
  const [monthlyBudget, setMonthlyBudget] = useState(() => loadMonthlyBudget());
  const [categoryBudgets, setCategoryBudgets] = useState(() => loadCategoryBudgets());
  const [theme, setTheme] = useState(() => loadTheme());

  const [activePage, setActivePage] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [toasts, setToasts] = useState([]);

  // Persist data to LocalStorage
  useEffect(() => {
    saveTransactions(transactions);
  }, [transactions]);

  useEffect(() => {
    saveMonthlyBudget(monthlyBudget);
  }, [monthlyBudget]);

  useEffect(() => {
    saveCategoryBudgets(categoryBudgets);
  }, [categoryBudgets]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveTheme(theme);
  }, [theme]);

  const notify = useCallback((message, variant = 'success') => {
    const id = `${Date.now()}_${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const currentMonthKey = getCurrentMonthKey();

  const currentMonthSpent = useMemo(() => {
    return transactions
      .filter((tx) => tx.type === 'expense' && getMonthKey(tx.date) === currentMonthKey)
      .reduce((sum, tx) => sum + (Number(tx.amount) || 0), 0);
  }, [transactions, currentMonthKey]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleOpenAddModal = () => {
    setEditingTransaction(null);
    setFormModalOpen(true);
  };

  const handleOpenEditModal = (transaction) => {
    setEditingTransaction(transaction);
    setFormModalOpen(true);
  };

  const handleCloseFormModal = () => {
    setFormModalOpen(false);
    setEditingTransaction(null);
  };

  const handleSaveTransaction = (data) => {
    if (data.id) {
      setTransactions((prev) => prev.map((tx) => (tx.id === data.id ? { ...data } : tx)));
      notify('Transaction updated successfully.');
    } else {
      const newTx = {
        ...data,
        id: generateId(),
      };
      setTransactions((prev) => [newTx, ...prev]);
      notify(
        data.type === 'income' ? 'Income transaction added.' : 'Expense transaction added.'
      );
    }
    handleCloseFormModal();
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    setTransactions((prev) => prev.filter((tx) => tx.id !== deleteTarget.id));
    notify(`Deleted "${deleteTarget.title}".`, 'info');
    setDeleteTarget(null);
  };

  const handleUpdateBudget = (newLimit) => {
    setMonthlyBudget(newLimit);
    notify('Monthly budget updated.');
  };

  const handleUpdateCategoryBudget = (category, limit) => {
    setCategoryBudgets((prev) => ({
      ...prev,
      [category]: limit,
    }));
    notify(`${category} budget updated.`);
  };

  const handleExportCSV = () => {
    if (transactions.length === 0) return;
    const sorted = [...transactions].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    exportTransactionsToCSV(sorted, 'spendwise-transactions.csv');
    notify(`Exported ${sorted.length} transactions to CSV.`, 'info');
  };

  const handleRestoreSampleData = () => {
    const samples = createSampleTransactions();
    setTransactions(samples);
    notify('Sample transactions restored.');
  };

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        monthlySpent={currentMonthSpent}
        monthlyBudget={monthlyBudget}
        transactionCount={transactions.length}
      />

      <div className="main-wrapper">
        <Header
          activePage={activePage}
          onOpenSidebar={() => setSidebarOpen(true)}
          onAddTransaction={handleOpenAddModal}
          onExportCSV={handleExportCSV}
          hasTransactions={transactions.length > 0}
          theme={theme}
          onToggleTheme={handleToggleTheme}
        />

        <main className="page-content">
          {activePage === 'dashboard' && (
            <Dashboard
              transactions={transactions}
              monthlyBudget={monthlyBudget}
              onUpdateBudget={handleUpdateBudget}
              onEditTransaction={handleOpenEditModal}
              onDeleteTransaction={setDeleteTarget}
              onAddTransaction={handleOpenAddModal}
              onNavigate={setActivePage}
            />
          )}

          {activePage === 'transactions' && (
            <Transactions
              transactions={transactions}
              onAddTransaction={handleOpenAddModal}
              onEditTransaction={handleOpenEditModal}
              onDeleteTransaction={setDeleteTarget}
              onRestoreSampleData={handleRestoreSampleData}
              onNotify={notify}
            />
          )}

          {activePage === 'analytics' && <Analytics transactions={transactions} />}

          {activePage === 'budget' && (
            <Budget
              transactions={transactions}
              monthlyBudget={monthlyBudget}
              categoryBudgets={categoryBudgets}
              onUpdateBudget={handleUpdateBudget}
              onUpdateCategoryBudget={handleUpdateCategoryBudget}
              onEditTransaction={handleOpenEditModal}
              onDeleteTransaction={setDeleteTarget}
              onAddTransaction={handleOpenAddModal}
            />
          )}
        </main>
      </div>

      <TransactionForm
        isOpen={formModalOpen}
        editingTransaction={editingTransaction}
        onSubmit={handleSaveTransaction}
        onClose={handleCloseFormModal}
      />

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        transaction={deleteTarget}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <Toast toasts={toasts} />
    </div>
  );
}
