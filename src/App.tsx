import React from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FinanceProvider, useFinance } from './context/FinanceContext';
import { LandingPage } from './components/LandingPage';
import { AppShell } from './components/AppShell';
import {
  AuthModal,
  EditBalancesModal,
  OnboardingModal,
  QuickTransactionModal,
  ToastContainer,
} from './components/Modals';
import { DashboardPage } from './pages/DashboardPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { BudgetPage } from './pages/BudgetPage';
import { SavingsPage } from './pages/SavingsPage';
import { EmergencyFundPage } from './pages/EmergencyFundPage';
import { DebtManagerPage } from './pages/DebtManagerPage';
import { ReportsPage } from './pages/ReportsPage';
import { CalendarPage } from './pages/CalendarPage';
import { AssetsPage } from './pages/AssetsPage';
import { FinoraAiPage } from './pages/FinoraAiPage';
import { SettingsPage } from './pages/SettingsPage';

const WorkspaceRouter: React.FC = () => {
  const { activePage, inWorkspace, authReady } = useFinance();

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F5F8FF] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#2563EB] animate-pulse" />
          <div className="text-xs font-semibold text-[#64748B]">Loading FINORA...</div>
        </div>
      </div>
    );
  }

  if (!inWorkspace) {
    return <LandingPage />;
  }

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'transactions':
        return <TransactionsPage />;
      case 'budget':
        return <BudgetPage />;
      case 'savings':
        return <SavingsPage />;
      case 'emergency':
        return <EmergencyFundPage />;
      case 'debt':
        return <DebtManagerPage />;
      case 'reports':
        return <ReportsPage />;
      case 'calendar':
        return <CalendarPage />;
      case 'assets':
        return <AssetsPage />;
      case 'ai':
        return <FinoraAiPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <DashboardPage />;
    }
  };

  return <AppShell>{renderPage()}</AppShell>;
};

export default function App() {
  return (
    <ErrorBoundary>
      <FinanceProvider>
        <WorkspaceRouter />
        <QuickTransactionModal />
        <EditBalancesModal />
        <AuthModal />
        <OnboardingModal />
        <ToastContainer />
      </FinanceProvider>
    </ErrorBoundary>
  );
}
