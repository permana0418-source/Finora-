import React, { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Check,
  ChevronDown,
  Globe,
  Lock,
  PiggyBank,
  Shield,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { BrandLogo } from './BrandLogo';

export const LandingPage: React.FC = () => {
  const { enterDemoWorkspace, openAuthModal, profile, updatePreferences, user } = useFinance();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const isId = profile.language === 'id';

  const features = isId
    ? [
        {
          icon: Wallet,
          title: 'Pencatatan Manual Fleksibel',
          desc: 'Catat saldo tunai, rekening bank, dan e-wallet secara manual. Mulai dari 0 atau masukkan saldo awal tanpa menghubungkan bank.',
        },
        {
          icon: BarChart3,
          title: 'Anggaran & Batas Harian',
          desc: 'Tetapkan batas pengeluaran harian, mingguan, bulanan, dan per kategori lengkap dengan peringatan otomatis.',
        },
        {
          icon: PiggyBank,
          title: 'Tujuan Tabungan & Dana Darurat',
          desc: 'Pantau target tanpa batas, riwayat setoran/penarikan manual, dan kalkulator dana darurat 3–6 bulan.',
        },
        {
          icon: Shield,
          title: 'Manajer Utang & Kekayaan Bersih',
          desc: 'Catat utang, piutang, cicilan, aset, serta kewajiban untuk memantau net worth secara akurat.',
        },
        {
          icon: Sparkles,
          title: 'FINORA AI Assistant',
          desc: 'Tanyakan ke mana perginya uang Anda dan cara mengoptimalkan anggaran dengan kendali privasi penuh.',
        },
      ]
    : [
        {
          icon: Wallet,
          title: 'Pure Manual Account Tracking',
          desc: 'Record cash, bank, and e-wallet balances manually. Start at zero or enter existing balances with no bank linking.',
        },
        {
          icon: BarChart3,
          title: 'Smart Daily & Monthly Budgets',
          desc: 'Set daily spending caps, category budgets, and automated threshold alerts before overspending happens.',
        },
        {
          icon: PiggyBank,
          title: 'Unlimited Savings & Emergency Fund',
          desc: 'Track goals with deposit and withdrawal logs plus a 3–6 month essential expense emergency calculator.',
        },
        {
          icon: Shield,
          title: 'Debt Manager & Net Worth',
          desc: 'Monitor money borrowed, money lent, installments, assets, and liabilities in one unified net worth ledger.',
        },
        {
          icon: Sparkles,
          title: 'FINORA AI Insights',
          desc: 'Ask where your money goes and how to optimize budgets using your own recorded data with explicit consent.',
        },
      ];

  const faqs = isId
    ? [
        {
          q: 'Apakah FINORA benar-benar gratis tanpa iklan?',
          a: 'Ya. Seluruh fitur FINORA 100% gratis tanpa iklan, tanpa langganan wajib, dan tanpa paywall.',
        },
        {
          q: 'Apakah saya harus menghubungkan rekening bank atau melakukan top-up?',
          a: 'Tidak pernah. FINORA adalah aplikasi pencatatan keuangan pribadi manual. Kami tidak menyimpan uang Anda dan tidak pernah meminta akses login bank.',
        },
        {
          q: 'Apakah transfer antar akun saya dihitung sebagai pemasukan atau pengeluaran?',
          a: 'Tidak. Fitur Transfer Internal memindahkan saldo dari satu akun catatan ke akun lain tanpa menggandakan pemasukan atau pengeluaran.',
        },
        {
          q: 'Bisakah saya mengekspor data keuangan saya kapan saja?',
          a: 'Tentu. Anda dapat mengunduh seluruh riwayat transaksi dan ringkasan data dalam format CSV maupun JSON kapan pun.',
        },
      ]
    : [
        {
          q: 'Is FINORA completely free with no advertisements?',
          a: 'Yes. Every core feature in FINORA is 100% free with zero ads, zero sponsored banners, and zero mandatory subscriptions.',
        },
        {
          q: 'Do I need to connect a bank account or deposit money?',
          a: 'Never. FINORA is strictly a manual financial tracking platform. It never holds, transfers, or receives real funds and never asks for bank credentials.',
        },
        {
          q: 'Do internal transfers between my accounts count as income or expenses?',
          a: 'No. Internal transfers move balances between your tracked accounts (e.g., Bank to Cash) without double-counting income or expenses.',
        },
        {
          q: 'Can I export or delete my financial records?',
          a: 'Yes. You can export your transactions as CSV or full data as JSON anytime, and delete your account and records directly in Settings.',
        },
      ];

  return (
    <div className="min-h-screen bg-[#F5F8FF] text-[#172554]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-blue-100/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3.5 flex items-center justify-between gap-6">
          <BrandLogo size="sm" />

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#64748B]">
            <a href="#features" className="hover:text-[#2563EB] transition-colors whitespace-nowrap">
              {isId ? 'Fitur' : 'Features'}
            </a>
            <a href="#how-it-works" className="hover:text-[#2563EB] transition-colors whitespace-nowrap">
              {isId ? 'Cara Kerja' : 'How It Works'}
            </a>
            <a href="#security" className="hover:text-[#2563EB] transition-colors whitespace-nowrap">
              {isId ? 'Privasi' : 'Security'}
            </a>
            <a href="#faq" className="hover:text-[#2563EB] transition-colors whitespace-nowrap">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => updatePreferences({ language: isId ? 'en' : 'id' })}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-[#14213D] hover:bg-[#EEF4FF] cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-[#2563EB]" />
              {profile.language.toUpperCase()}
            </button>
            {!user && (
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="hidden sm:inline-flex px-3.5 py-2 rounded-xl text-xs font-semibold text-[#14213D] hover:bg-[#EEF4FF] cursor-pointer whitespace-nowrap"
              >
                {isId ? 'Masuk' : 'Sign In'}
              </button>
            )}
            <button
              type="button"
              onClick={enterDemoWorkspace}
              className="px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs sm:text-sm font-semibold hover:bg-blue-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              {user
                ? isId
                  ? 'Buka Dasbor'
                  : 'Open Dashboard'
                : isId
                  ? 'Mulai Gratis'
                  : 'Get Started'}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-12 pb-16 lg:pt-16 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#2563EB]">
              <span>FINORA</span>
              <span aria-hidden="true">·</span>
              <span>{isId ? '100% Gratis & Tanpa Iklan' : '100% Free & Ad-Free'}</span>
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold text-[#14213D] tracking-tight leading-[1.12] font-display text-balance">
              {isId
                ? 'Uang Anda. Tujuan Anda. Masa Depan Anda.'
                : 'Your Money. Your Goals. Your Future.'}
            </h1>

            <p className="text-base sm:text-lg text-[#64748B] leading-relaxed max-w-xl">
              {isId
                ? 'Kelola uang Anda dengan lebih cerdas. Catat pengeluaran, buat anggaran, bangun tabungan, dan kendalikan masa depan finansial Anda.'
                : 'Manage your money smarter. Track expenses, create budgets, build savings, and take control of your financial future.'}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={enterDemoWorkspace}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#2563EB] text-white text-sm font-bold shadow-md shadow-blue-500/20 hover:bg-blue-700 transition-all cursor-pointer"
              >
                {isId ? 'Mulai Sekarang — Gratis' : 'Get Started Free'}
                <ArrowRight className="w-4 h-4" />
              </button>
              {!user && (
                <button
                  type="button"
                  onClick={() => openAuthModal('register')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-white text-[#14213D] border border-blue-200 text-sm font-semibold hover:bg-[#EEF4FF] transition-colors cursor-pointer"
                >
                  {isId ? 'Daftar dengan Google / Email' : 'Create Cloud Account'}
                </button>
              )}
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-blue-100 max-w-lg">
              <div>
                <div className="text-lg font-extrabold text-[#14213D] tabular-nums">
                  {isId ? 'Rp 0' : '$0'}
                </div>
                <div className="text-xs text-[#64748B]">{isId ? 'Selamanya Gratis' : 'Forever Free'}</div>
              </div>
              <div>
                <div className="text-lg font-extrabold text-[#14213D]">0 Ads</div>
                <div className="text-xs text-[#64748B]">{isId ? 'Tanpa Iklan' : 'Zero Distractions'}</div>
              </div>
              <div>
                <div className="text-lg font-extrabold text-[#14213D]">EN / ID</div>
                <div className="text-xs text-[#64748B]">{isId ? 'Multi Mata Uang' : 'Multi-Currency'}</div>
              </div>
            </div>
          </div>

          {/* Dashboard Visual Preview */}
          <div className="lg:col-span-6">
            <div className="bg-white rounded-3xl p-3 sm:p-4 shadow-xl shadow-blue-900/5 border border-blue-100">
              <div className="rounded-2xl overflow-hidden bg-[#F5F8FF] border border-blue-100/70">
                <img
                  src="/assets/aistudio/a_clean_modern_fintech_dashboard_ui_mockup_for_a_b2704d7c.png"
                  alt="FINORA Personal Finance Dashboard Preview"
                  className="w-full h-auto object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="flex items-center justify-between px-2 pt-3 text-xs text-[#64748B]">
                <span>{isId ? 'Pratinjau Dasbor FINORA' : 'FINORA Live Workspace Preview'}</span>
                <button
                  type="button"
                  onClick={enterDemoWorkspace}
                  className="text-[#2563EB] font-semibold hover:underline cursor-pointer"
                >
                  {isId ? 'Coba Interaktif →' : 'Try Interactive Demo →'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-8 py-14">
        <div className="max-w-2xl mb-10">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#14213D] font-display">
            {isId
              ? 'Semua yang Anda butuhkan untuk kejelasan finansial'
              : 'Everything you need for complete financial clarity'}
          </h2>
          <p className="text-sm sm:text-base text-[#64748B] mt-2">
            {isId
              ? 'Dirancang untuk pencatatan manual yang jujur dan mudah—tanpa perlu menautkan rekening bank.'
              : 'Built around transparent manual recording—you stay 100% in control without sharing bank logins.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="bg-white rounded-2xl p-6 border border-blue-100/80 shadow-[0_4px_20px_rgba(20,33,61,0.03)]"
              >
                <div className="w-11 h-11 rounded-xl bg-[#EEF4FF] text-[#2563EB] flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-[#14213D] mb-2">{f.title}</h3>
                <p className="text-sm text-[#64748B] leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="bg-white border-y border-blue-100/80 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#14213D] font-display mb-8">
            {isId ? 'Cara Kerja FINORA' : 'How FINORA Works'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: '01',
                title: isId ? 'Mulai dari 0 atau Saldo Awal' : 'Start at Zero or Enter Initial Balances',
                body: isId
                  ? 'Buat akun gratis dan catat saldo awal Tunai, Bank, atau E-Wallet yang sudah Anda miliki.'
                  : 'Create your free account and optionally record your existing cash, bank, and e-wallet balances.',
              },
              {
                step: '02',
                title: isId ? 'Catat Pemasukan & Pengeluaran' : 'Log Daily Income, Expenses & Transfers',
                body: isId
                  ? 'Tambahkan transaksi harian dalam hitungan detik. Saldo, anggaran harian, dan grafik diperbarui otomatis.'
                  : 'Log daily spending and income in seconds. Balances, daily budgets, and charts update immediately.',
              },
              {
                step: '03',
                title: isId ? 'Pantau Tujuan & Kekayaan Bersih' : 'Grow Savings & Track Net Worth',
                body: isId
                  ? 'Bangun dana darurat, lacak cicilan utang, ekspor laporan, dan konsultasi dengan FINORA AI.'
                  : 'Build your emergency fund, track debts, export reports anytime, and ask FINORA AI for practical insights.',
              },
            ].map((item) => (
              <div key={item.step} className="p-6 rounded-2xl bg-[#F5F8FF] border border-blue-100/70">
                <div className="text-xs font-bold text-[#2563EB] mb-2">{item.step}</div>
                <h3 className="text-base font-bold text-[#14213D] mb-2">{item.title}</h3>
                <p className="text-sm text-[#64748B] leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Privacy & Security */}
      <section id="security" className="max-w-7xl mx-auto px-4 sm:px-8 py-14">
        <div className="rounded-3xl bg-gradient-to-br from-[#14213D] to-[#1E3A8A] text-white p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-200">
              <Lock className="w-4 h-4" />
              {isId ? 'Privasi & Keamanan Utama' : 'Privacy & Security First'}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold font-display">
              {isId
                ? 'Data keuangan Anda hanya milik Anda.'
                : 'Your financial records belong strictly to you.'}
            </h2>
            <p className="text-sm sm:text-base text-blue-100/90 leading-relaxed">
              {isId
                ? 'FINORA tidak pernah meminta password bank, top-up saldo, atau menampilkan iklan pihak ketiga. Semua catatan tersimpan terisolasi per akun.'
                : 'FINORA never requests bank credentials, never asks for money deposits, and never runs third-party ads. Records are isolated per user.'}
            </p>
          </div>
          <div className="lg:col-span-5 space-y-3">
            {[
              isId ? 'Tanpa top-up atau simpanan dana nyata' : 'No top-ups, deposits, or payment gateways',
              isId ? 'Akses database terkunci hanya untuk pemilik akun' : 'Owner-isolated Firestore security rules',
              isId ? 'Persetujuan eksplisit sebelum analisis AI' : 'Explicit consent toggle for FINORA AI analysis',
              isId ? 'Ekspor CSV & JSON kapan saja' : 'One-click CSV & JSON data export anytime',
            ].map((pt) => (
              <div key={pt} className="flex items-center gap-3 text-sm text-white/95">
                <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5" />
                </div>
                <span>{pt}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="max-w-4xl mx-auto px-4 sm:px-8 pb-16">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#14213D] font-display text-center mb-8">
          {isId ? 'Pertanyaan yang Sering Diajukan' : 'Frequently Asked Questions'}
        </h2>
        <div className="space-y-3">
          {faqs.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="bg-white rounded-2xl border border-blue-100 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                >
                  <span className="text-sm sm:text-base font-bold text-[#14213D]">{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#64748B] shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-4 text-sm text-[#64748B] leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-blue-100 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#64748B]">
          <div className="flex items-center gap-3">
            <BrandLogo size="sm" />
            <span aria-hidden="true">·</span>
            <span>{isId ? 'Kendalikan Uangmu.' : 'Take Control of Your Money.'}</span>
          </div>
          <div>
            {isId
              ? 'Gratis Selamanya · Tanpa Iklan · Pencatatan Keuangan Manual'
              : 'Completely Free · No Advertisements · Manual Personal Finance Tracking'}
          </div>
        </div>
      </footer>
    </div>
  );
};
