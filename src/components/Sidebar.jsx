import {
  LayoutDashboard,
  ArrowLeftRight,
  PieChart,
  Target,
  Wallet,
  Sun,
  Moon,
  X,
} from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

const ICONS = {
  dashboard: LayoutDashboard,
  transactions: ArrowLeftRight,
  analytics: PieChart,
  budget: Target,
};

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'transactions', label: 'Transactions' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'budget', label: 'Budget' },
];

export default function Sidebar({
  activePage,
  onNavigate,
  isOpen,
  onClose,
  theme,
  onToggleTheme,
  monthlySpent,
  monthlyBudget,
  transactionCount,
}) {
  const safeBudget = monthlyBudget > 0 ? monthlyBudget : 1;
  const pct = Math.min(100, (monthlySpent / safeBudget) * 100);
  const rawPct = Math.round((monthlySpent / safeBudget) * 100);
  const statusClass = rawPct > 100 ? 'danger' : rawPct >= 80 ? 'warning' : '';

  const handleNav = (id) => {
    onNavigate(id);
    onClose();
  };

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Main navigation">
        <div className="sidebar-brand">
          <div className="brand-mark-wrap">
            <div className="brand-logo" aria-hidden="true">
              <Wallet size={21} strokeWidth={2.2} />
            </div>
            <div>
              <div className="brand-name">SpendWise</div>
              <div className="brand-tagline">Personal Finance</div>
            </div>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-section-label">Menu</div>
        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => {
            const Icon = ICONS[item.id];
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => handleNav(item.id)}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon size={19} strokeWidth={isActive ? 2.2 : 1.9} />
                <span>{item.label}</span>
                {item.id === 'transactions' && transactionCount > 0 && (
                  <span className="nav-item-badge tabular-nums">{transactionCount}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="sidebar-budget-widget"
            style={{ width: '100%', textAlign: 'left', cursor: 'pointer' }}
            onClick={() => handleNav('budget')}
          >
            <div className="sidebar-budget-top">
              <span>Monthly Budget</span>
              <span
                className="tabular-nums"
                style={{
                  color:
                    rawPct > 100
                      ? 'var(--expense)'
                      : rawPct >= 80
                      ? 'var(--warning)'
                      : 'var(--income)',
                }}
              >
                {rawPct}%
              </span>
            </div>
            <div className="progress-track sm">
              <div
                className={`progress-fill ${statusClass}`}
                style={{ width: `${pct}%` }}
              />
            </div>
            <div className="sidebar-budget-values tabular-nums">
              <span>
                <strong>{formatCurrency(monthlySpent, { compact: true })}</strong> spent
              </span>
              <span>of {formatCurrency(monthlyBudget, { compact: true })}</span>
            </div>
          </button>

          <button
            type="button"
            className="sidebar-theme-btn"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            <span className="sidebar-theme-left">
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
              <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
            </span>
            <span className="theme-pill">{theme === 'dark' ? 'Dark' : 'Light'}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
