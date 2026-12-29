# SpendWise — Personal Finance Management Dashboard

SpendWise is a modern, responsive personal expense and income tracking application built with React, Vite, Recharts, and Lucide React. All data is stored locally in the browser using `localStorage`—no backend or database required.

## Features

- **Dashboard**: Real-time summary cards (Total Balance, Total Income, Total Expenses, Monthly Budget), monthly spending overview bar chart, category-wise donut chart, budget tracker, and recent transactions.
- **Transactions Management**: Add, edit, and delete (with confirmation dialog) income and expense records. Search by title/note/category, filter by type, category, and month, sort by date or amount, and export filtered or full records to CSV.
- **Budget Planning**: Set an overall monthly spending limit plus individual per-category limits, view progress bars, daily safe spend allowance, and automatic warning/over-budget alerts.
- **Analytics**: Interactive 6-month, 12-month, and all-time insights including savings rate, average monthly spending, top category, largest expense, income vs. expense bar chart, spending trend area chart, and category breakdown.
- **Light & Dark Themes**: Crisp light and slate-navy dark themes persisted in `localStorage`.
- **Responsive Design**: Collapsible sidebar drawer on tablet/mobile and mobile-friendly transaction cards.

## Getting Started

```bash
npm install
npm run dev
```

To create a production build:

```bash
npm run build
npm run preview
```

## Tech Stack

- HTML5, CSS3, JavaScript (ES6+)
- React 18 & Vite 6
- React Hooks (`useState`, `useEffect`, `useMemo`, `useCallback`)
- Recharts
- Lucide React
- LocalStorage API
