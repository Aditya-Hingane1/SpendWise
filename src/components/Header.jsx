import { Menu, Plus, Download, Sun, Moon } from 'lucide-react';

const PAGE_META = {
  dashboard: {
    title: 'Dashboard',
    subtitle: 'Financial snapshot, spending, and budget health.',
  },
  transactions: {
    title: 'Transactions',
    subtitle: 'Search, filter, edit, and export your records.',
  },
  analytics: {
    title: 'Analytics',
    subtitle: 'Income, expense, and category insights.',
  },
  budget: {
    title: 'Budget',
    subtitle: 'Monthly and category spending limits.',
  },
};

export default function Header({
  activePage,
  onOpenSidebar,
  onAddTransaction,
  onExportCSV,
  hasTransactions,
  theme,
  onToggleTheme,
}) {
  const meta = PAGE_META[activePage] || PAGE_META.dashboard;

  return (
    <header className="header">
      <div className="header-left">
        <button
          type="button"
          className="menu-toggle-btn"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>
        <div style={{ minWidth: 0 }}>
          <h1 className="header-title">{meta.title}</h1>
          <p className="header-subtitle">{meta.subtitle}</p>
        </div>
      </div>

      <div className="header-actions">
        <button
          type="button"
          className="btn-icon"
          onClick={onToggleTheme}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={onExportCSV}
          disabled={!hasTransactions}
          title="Export transactions to CSV"
        >
          <Download size={16} />
          <span className="btn-label-mobile-hide">Export CSV</span>
        </button>

        <button
          type="button"
          className="btn btn-primary"
          onClick={onAddTransaction}
        >
          <Plus size={17} strokeWidth={2.4} />
          <span className="btn-label-mobile-hide">Add Transaction</span>
        </button>
      </div>
    </header>
  );
}
