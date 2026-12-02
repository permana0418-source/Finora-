import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  BarChart3,
  Bell,
  Briefcase,
  Calendar,
  ChevronDown,
  Crown,
  Globe,
  Home,
  LogIn,
  LogOut,
  Menu,
  PieChart,
  PiggyBank,
  Plus,
  Receipt,
  Search,
  Settings,
  Shield,
  Sparkles,
  X,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { COPY, formatCurrency } from '../lib/i18n';
import { CURRENCY_CONFIG, CurrencyCode, NavPage } from '../types/finance';
import { BrandLogo } from './BrandLogo';

const NAV_ITEMS: Array<{ id: NavPage; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'dashboard', icon: Home },
  { id: 'transactions', icon: ArrowLeftRight },
  { id: 'budget', icon: PieChart },
  { id: 'savings', icon: PiggyBank },
  { id: 'emergency', icon: Shield },
  { id: 'debt', icon: Receipt },
  { id: 'reports', icon: BarChart3 },
  { id: 'calendar', icon: Calendar },
  { id: 'assets', icon: Briefcase },
  { id: 'ai', icon: Sparkles },
  { id: 'settings', icon: Settings },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    user,
    isDemoMode,
    activePage,
    setActivePage,
    searchQuery,
    setSearchQuery,
    profile,
    transactions,
    summary,
    openQuickTransaction,
    openAuthModal,
    setOnboardingOpen,
    updatePreferences,
    logout,
    exitToLanding,
  } = useFinance();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const lang = profile.language;
  const t = COPY[lang];

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { pages: [] as NavPage[], txs: [] as typeof transactions };
    const matchedPages = NAV_ITEMS.filter((item) =>
      t.nav[item.id].toLowerCase().includes(q)
    ).map((i) => i.id);
    const matchedTxs = transactions
      .filter(
        (tx) =>
          tx.description.toLowerCase().includes(q) ||
          tx.category.toLowerCase().includes(q)
      )
      .slice(0, 5);
    return { pages: matchedPages, txs: matchedTxs };
  }, [searchQuery, transactions, t]);

  const handleNavClick = (page: NavPage) => {
    setActivePage(page);
    setMobileMenuOpen(false);
  };

  const initials = (profile.displayName || 'F')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const SidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-blue-100/70">
      <div className="px-5 pt-6 pb-5">
        <button
          type="button"
          onClick={() => handleNavClick('dashboard')}
          className="text-left cursor-pointer"
        >
          <BrandLogo showSubtitle subtitle={t.brandTagline} />
        </button>
      </div>

      <nav className="flex-1 px-3.5 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] transition-all cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-[#EEF4FF] text-[#2563EB] font-bold shadow-[inset_0_0_0_1px_rgba(37,99,235,0.08)]'
                  : 'text-[#64748B] font-medium hover:bg-[#F5F8FF] hover:text-[#172554]'
              }`}
            >
              <Icon className={`w-[18px] h-[18px] shrink-0 ${isActive ? 'text-[#2563EB]' : 'text-[#64748B]'}`} />
              <span className="truncate">{t.nav[item.id]}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom FINORA Brand Card matching reference image */}
      <div className="p-3.5 mt-2">
        <div
          onClick={() => setOnboardingOpen(true)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter') setOnboardingOpen(true);
          }}
          className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-[#F0F6FF] to-[#DBEAFE] border border-blue-100 p-4 text-center cursor-pointer hover:shadow-sm transition-shadow"
        >
          <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-500 flex items-center justify-center mx-auto mb-1.5">
            <Crown className="w-4 h-4" />
          </div>
          <div className="text-base font-extrabold text-[#14213D] font-display tracking-tight">
            {t.promoTitle}
          </div>
          <div className="text-[11px] font-medium text-[#64748B] mt-0.5 leading-snug relative z-10">
            {t.promoSub}
          </div>
          <svg
            viewBox="0 0 200 40"
            className="w-full h-7 mt-2 -mb-4 text-[#2563EB]"
            preserveAspectRatio="none"
          >
            <path
              d="M0 18 Q50 38 100 18 T200 18 L200 40 L0 40 Z"
              fill="url(#promoWave)"
              opacity="0.85"
            />
            <defs>
              <linearGradient id="promoWave" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#93C5FD" />
                <stop offset="50%" stopColor="#3B82F6" />
                <stop offset="100%" stopColor="#2563EB" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F8FF] text-[#172554] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[248px] shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#14213D]/40 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-[264px] max-w-[82vw] h-full z-10 shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="absolute top-4 right-3 p-1.5 rounded-lg text-[#64748B] hover:bg-slate-100 z-20 cursor-pointer"
              aria-label="Close navigation"
            >
              <X className="w-5 h-5" />
            </button>
            {SidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col relative">
        {/* Subtle decorative background curve matching top-right of reference */}
        <div className="pointer-events-none fixed top-0 right-0 w-[520px] h-[280px] bg-gradient-to-bl from-[#DBEAFE]/60 via-[#EEF4FF]/30 to-transparent rounded-bl-full -z-0" />

        {/* Demo Mode Notice Banner */}
        {isDemoMode && (
          <div className="relative z-20 bg-[#EEF4FF] border-b border-blue-200/70 px-4 sm:px-8 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-[#172554] font-medium">{t.demoBadge}</span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setOnboardingOpen(true)}
                className="px-2.5 py-1 rounded-lg bg-white text-[#2563EB] font-semibold border border-blue-200 hover:bg-blue-50 cursor-pointer"
              >
                {lang === 'id' ? 'Atur Saldo Sendiri' : 'Set My Balances'}
              </button>
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="px-2.5 py-1 rounded-lg bg-[#2563EB] text-white font-semibold hover:bg-blue-700 cursor-pointer"
              >
                {t.signIn}
              </button>
            </div>
          </div>
        )}

        {/* Top Header */}
        <header className="relative z-20 px-4 sm:px-8 pt-4 pb-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2.5 rounded-xl bg-white border border-blue-100 text-[#14213D] shadow-xs cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Search Bar */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#64748B] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white border border-blue-100/80 shadow-[0_2px_10px_rgba(20,33,61,0.03)] text-sm text-[#172554] placeholder:text-[#64748B]/75 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
              />
              {searchQuery.trim() && (searchResults.pages.length > 0 || searchResults.txs.length > 0) && (
                <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl shadow-xl border border-blue-100 p-2 z-40">
                  {searchResults.pages.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => {
                        setActivePage(p);
                        setSearchQuery('');
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-[#2563EB] hover:bg-[#EEF4FF] flex items-center justify-between cursor-pointer"
                    >
                      <span>{t.nav[p]}</span>
                      <span className="text-[11px] text-[#64748B]">{lang === 'id' ? 'Halaman' : 'Page'}</span>
                    </button>
                  ))}
                  {searchResults.txs.map((tx) => (
                    <button
                      key={tx.id}
                      type="button"
                      onClick={() => {
                        setActivePage('transactions');
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs text-[#172554] hover:bg-[#F5F8FF] flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span className="truncate font-medium">{tx.description}</span>
                      <span className="tabular-nums font-semibold shrink-0">
                        {formatCurrency(tx.amount, profile.currency, lang, true)}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => openQuickTransaction('expense')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#2563EB] text-white text-xs font-semibold hover:bg-blue-700 shadow-xs transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              {lang === 'id' ? 'Catat' : 'Record'}
            </button>

            <select
              value={profile.currency}
              onChange={(e) => updatePreferences({ currency: e.target.value as CurrencyCode })}
              className="px-2.5 py-2 rounded-full bg-white border border-blue-100/80 text-xs font-bold text-[#14213D] hover:bg-[#EEF4FF] shadow-xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
              aria-label={lang === 'id' ? 'Pilih Mata Uang' : 'Select Currency'}
            >
              {Object.keys(CURRENCY_CONFIG).map((code) => (
                <option key={code} value={code}>
                  {code} ({CURRENCY_CONFIG[code as CurrencyCode].symbol})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => updatePreferences({ language: lang === 'en' ? 'id' : 'en' })}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white border border-blue-100/80 text-xs font-semibold text-[#14213D] hover:bg-[#EEF4FF] shadow-xs cursor-pointer"
              title="Switch Language (EN / ID)"
            >
              <Globe className="w-3.5 h-3.5 text-[#2563EB]" />
              {lang.toUpperCase()}
            </button>

            {/* Notifications Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setProfileMenuOpen(false);
                }}
                className="relative w-10 h-10 rounded-full bg-white border border-blue-100/80 shadow-xs flex items-center justify-center text-[#14213D] hover:bg-[#EEF4FF] transition-colors cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="w-[18px] h-[18px]" />
                {summary.notifications.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#EF4444] text-white text-[10px] font-bold flex items-center justify-center">
                    {summary.notifications.length}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-blue-100 p-4 z-40">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-bold text-[#14213D]">
                      {lang === 'id' ? 'Notifikasi' : 'Notifications'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs text-[#64748B] hover:text-[#14213D] cursor-pointer"
                    >
                      {lang === 'id' ? 'Tutup' : 'Close'}
                    </button>
                  </div>
                  {summary.notifications.length === 0 ? (
                    <p className="text-xs text-[#64748B] py-4 text-center">
                      {lang === 'id'
                        ? 'Semua anggaran dan tagihan terkendali.'
                        : 'All budgets and upcoming reminders are on track.'}
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {summary.notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            setActivePage(n.targetPage);
                            setNotifOpen(false);
                          }}
                          className="w-full text-left p-2.5 rounded-xl bg-[#F5F8FF] hover:bg-[#EEF4FF] transition-colors cursor-pointer"
                        >
                          <div className="text-xs font-bold text-[#14213D]">{n.title}</div>
                          <div className="text-[11px] text-[#64748B] mt-0.5">{n.message}</div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* User Profile Pill */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen((o) => !o);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2.5 pl-1.5 pr-3 py-1.5 rounded-full bg-white border border-blue-100/80 shadow-xs hover:bg-[#EEF4FF] transition-colors cursor-pointer"
              >
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#2563EB] to-[#6366F1] text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {initials}
                </div>
                <span className="hidden sm:inline text-xs font-semibold text-[#14213D] max-w-[120px] truncate">
                  {profile.displayName}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#64748B]" />
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-blue-100 p-2 z-40">
                  <div className="px-3 py-2 border-b border-slate-100 mb-1">
                    <div className="text-xs font-bold text-[#14213D] truncate">{profile.displayName}</div>
                    <div className="text-[11px] text-[#64748B] truncate">
                      {user ? user.email : lang === 'id' ? 'Mode Demo Lokal' : 'Local Demo Mode'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setActivePage('settings');
                      setProfileMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-[#172554] hover:bg-[#F5F8FF] flex items-center gap-2 cursor-pointer"
                  >
                    <Settings className="w-3.5 h-3.5 text-[#64748B]" />
                    {t.nav.settings}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      updatePreferences({ language: lang === 'en' ? 'id' : 'en' });
                      setProfileMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-[#172554] hover:bg-[#F5F8FF] flex items-center gap-2 cursor-pointer"
                  >
                    <Globe className="w-3.5 h-3.5 text-[#64748B]" />
                    {lang === 'en' ? 'Switch to Indonesian' : 'Ganti ke English'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      exitToLanding();
                      setProfileMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-[#172554] hover:bg-[#F5F8FF] flex items-center gap-2 cursor-pointer"
                  >
                    <Home className="w-3.5 h-3.5 text-[#64748B]" />
                    {lang === 'id' ? 'Halaman Utama' : 'Public Landing Page'}
                  </button>
                  {user ? (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        logout();
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-[#EF4444] hover:bg-red-50 flex items-center gap-2 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      {lang === 'id' ? 'Keluar' : 'Sign Out'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        openAuthModal('login');
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-[#2563EB] hover:bg-[#EEF4FF] flex items-center gap-2 cursor-pointer"
                    >
                      <LogIn className="w-3.5 h-3.5" />
                      {t.signIn}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Viewport */}
        <main className="relative z-10 flex-1 px-4 sm:px-8 pb-20 sm:pb-10 pt-1 max-w-[1400px] w-full mx-auto">
          {children}
        </main>

        {/* Mobile Quick Add Floating Action Button */}
        <button
          type="button"
          onClick={() => openQuickTransaction('expense')}
          className="sm:hidden fixed bottom-5 right-5 z-30 w-12 h-12 rounded-full bg-[#2563EB] text-white shadow-lg flex items-center justify-center hover:bg-blue-700 cursor-pointer"
          aria-label="Record transaction"
        >
          <Plus className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};
