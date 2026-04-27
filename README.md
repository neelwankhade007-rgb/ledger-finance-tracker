# Ledger 🏦

A full-featured personal finance tracker web application built with React, TypeScript, and Tailwind CSS. Track your income, expenses, and budgets with a premium, dark-themed interface.

![Ledger App Preview](https://via.placeholder.com/1200x600/0F172A/10B981?text=Ledger+Personal+Finance+Tracker)

## ✨ Features

- **Dashboard**: High-level overview of your net worth, monthly cash flow, and spending habits.
- **Transactions**: Full CRUD support for your financial data with advanced filtering and search.
- **Budget Management**: Set and track monthly limits for different spending categories.
- **Analytics**: Deep dive into your spending trends with interactive charts.
- **Multiple Accounts**: Track balances across Savings, Checking, Wallet, and Credit Cards.
- **Data Persistence**: All your data is stored locally in your browser using `localStorage`.
- **Responsive Design**: Optimized for both desktop and mobile devices.

## 🚀 Tech Stack

- **Framework**: [React](https://reactjs.org/) (with Hooks)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Charts**: [Recharts](https://recharts.org/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Date Handling**: [date-fns](https://date-fns.org/)
- **Build Tool**: [Vite](https://vitejs.dev/)

## 🛠️ Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-username/ledger-app.git
   cd ledger-app
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm run dev
   ```

4. **Build for production**:
   ```bash
   npm run build
   ```

## 📂 Project Structure

```text
/src
  /components  # UI components (Dashboard, Sidebar, Modals, etc.)
  /hooks       # Custom React hooks (useLocalStorage)
  /store       # State management (LedgerContext)
  /data        # Default categories and sample data generation
  /types       # TypeScript interfaces
  /utils       # Helper functions
  App.tsx      # Main application entry
  main.tsx     # React DOM initialization
```

## 🔒 Privacy & Security

Ledger is a **client-side only** application. Your financial data never leaves your browser. It is stored securely in your browser's `localStorage`. For production use, remember to regularly export your data for backups.

## 📄 License

This project is licensed under the MIT License.
