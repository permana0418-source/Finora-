import React, { useEffect, useState } from 'react';
import { AlertCircle, Send, ShieldCheck, Sparkles } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency } from '../lib/i18n';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

export const FinoraAiPage: React.FC = () => {
  const {
    profile,
    transactions,
    savingsGoals,
    debts,
    summary,
    updatePreferences,
  } = useFinance();

  const lang = profile.language;
  const cur = profile.currency;
  const isId = lang === 'id';

  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((data) => {
        setAiConfigured(Boolean(data?.aiConfigured));
      })
      .catch(() => {
        setAiConfigured(false);
      });
  }, []);

  const quickPrompts = isId
    ? [
        'Ke mana sebagian besar uang saya pergi?',
        'Berapa banyak yang sebaiknya saya tabung?',
        'Bagaimana cara mengurangi pengeluaran saya?',
        'Berapa dana darurat yang saya butuhkan?',
        'Bagaimana cara memperbaiki anggaran saya?',
      ]
    : [
        'Where does most of my money go?',
        'How much should I save?',
        'How can I reduce expenses?',
        'How much emergency funding do I need?',
        'How can I improve my budget?',
      ];

  const buildFinancialContext = () => ({
    currency: cur,
    currentBalance: summary.currentBalance,
    initialBalance: summary.initialBalance,
    totalIncome: summary.totalIncome,
    totalExpenses: summary.totalExpenses,
    monthIncome: summary.monthIncome,
    monthExpenses: summary.monthExpenses,
    dailySpendingLimit: profile.dailySpendingLimit,
    todayExpenses: summary.todayExpenses,
    monthlyBudgetLimit: profile.monthlyBudgetLimit,
    emergencyFundCurrent: summary.emergencyCurrent,
    emergencyFundTarget: summary.emergencyTarget,
    monthlyEssentialExpense: profile.monthlyEssentialExpense,
    totalSavings: summary.totalSavings,
    netWorth: summary.netWorth,
    topExpenseCategories: summary.categoryBreakdown.map((c) => ({
      category: c.category,
      amount: c.amount,
      percentage: c.percentage,
    })),
    budgets: summary.budgetStatuses.map((b) => ({
      name: b.budget.name,
      period: b.budget.period,
      category: b.budget.category,
      limit: b.budget.limitAmount,
      spent: b.spent,
      percentage: b.percentage,
    })),
    savingsGoals: savingsGoals.map((g) => ({
      name: g.name,
      current: g.currentAmount,
      target: g.targetAmount,
      deadline: g.deadline,
    })),
    activeDebtsCount: debts.filter((d) => d.status === 'active').length,
    totalBorrowedRemaining: summary.totalBorrowedRemaining,
    totalTransactionsCount: transactions.length,
  });

  const sendMessage = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    setErrorMsg('');
    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: trimmed,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          language: lang,
          currency: cur,
          consentGiven: profile.aiConsent,
          financialContext: profile.aiConsent ? buildFinancialContext() : undefined,
          history: messages.map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data?.configured === false) {
          setAiConfigured(false);
        }
        setErrorMsg(data?.error || 'Unable to get a response from FINORA AI.');
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: 'assistant',
          content: data.reply,
        },
      ]);
    } catch {
      setErrorMsg(isId ? 'Gagal menghubungi server FINORA AI.' : 'Could not connect to FINORA AI server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#14213D] font-display flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-[#2563EB]" />
            FINORA AI
          </h1>
          <p className="text-sm text-[#64748B]">
            {isId
              ? 'Asisten keuangan pribadi yang menganalisis catatan Anda secara aman dengan persetujuan.'
              : 'Your personal finance assistant powered by server-side Gemini with strict privacy controls.'}
          </p>
        </div>

        {/* Consent Toggle */}
        <label className="flex items-center gap-3 bg-white px-4 py-2.5 rounded-2xl border border-blue-100 cursor-pointer self-start sm:self-auto">
          <ShieldCheck className={`w-4 h-4 ${profile.aiConsent ? 'text-[#16A36A]' : 'text-[#64748B]'}`} />
          <span className="text-xs font-semibold text-[#14213D]">
            {isId ? 'Izinkan analisis catatan saya' : 'Allow analysis of my records'}
          </span>
          <input
            type="checkbox"
            checked={profile.aiConsent}
            onChange={(e) => updatePreferences({ aiConsent: e.target.checked })}
            className="w-4 h-4 accent-[#2563EB] cursor-pointer"
          />
        </label>
      </div>

      {aiConfigured === false && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-xs text-amber-900">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold mb-0.5">
              {isId ? 'Konfigurasi Gemini API Diperlukan' : 'Gemini AI Setup Required'}
            </div>
            <p>
              {isId
                ? 'Variabel rahasia GEMINI_API_KEY belum dikonfigurasi di server. Tambahkan GEMINI_API_KEY melalui Cloudflare Workers Secrets (atau Settings > Secrets) untuk mengaktifkan FINORA AI.'
                : 'GEMINI_API_KEY is not configured on the server yet. Add GEMINI_API_KEY in Cloudflare Workers Secrets (or Settings > Secrets) to enable live FINORA AI responses.'}
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Chat Column */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-blue-100/80 shadow-[0_4px_20px_rgba(20,33,61,0.03)] flex flex-col h-[560px]">
          <div className="flex-1 p-5 overflow-y-auto space-y-4">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-4">
                <div className="w-12 h-12 rounded-2xl bg-[#EEF4FF] text-[#2563EB] flex items-center justify-center mb-3">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h2 className="text-base font-bold text-[#14213D] mb-1">
                  {isId ? 'Tanyakan apa saja tentang keuangan Anda' : 'Ask anything about your finances'}
                </h2>
                <p className="text-xs text-[#64748B] max-w-md mb-5">
                  {isId
                    ? 'FINORA AI tidak pernah mengarang angka atau menjanjikan imbal hasil investasi. Pilih pertanyaan di bawah atau ketik pertanyaan Anda sendiri.'
                    : 'FINORA AI never invents numbers or promises investment returns. Pick a prompt below or type your own question.'}
                </p>
                <div className="flex flex-wrap justify-center gap-2 max-w-lg">
                  {quickPrompts.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendMessage(q)}
                      className="px-3.5 py-2 rounded-xl bg-[#F5F8FF] hover:bg-[#EEF4FF] border border-blue-100 text-xs font-semibold text-[#172554] transition-colors cursor-pointer text-left"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                      m.role === 'user'
                        ? 'bg-[#2563EB] text-white'
                        : 'bg-[#F5F8FF] text-[#172554] border border-blue-100'
                    }`}
                  >
                    {m.content}
                  </div>
                </div>
              ))
            )}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-[#F5F8FF] border border-blue-100 rounded-2xl px-4 py-3 text-xs text-[#64748B]">
                  {isId ? 'FINORA AI sedang menganalisis...' : 'FINORA AI is thinking...'}
                </div>
              </div>
            )}
          </div>

          {errorMsg && (
            <div className="mx-5 mb-2 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-[#EF4444]">
              {errorMsg}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-4 border-t border-slate-100 flex items-center gap-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                isId ? 'Ketik pertanyaan keuangan Anda...' : 'Ask FINORA AI a financial question...'
              }
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-bold hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              {isId ? 'Kirim' : 'Ask'}
            </button>
          </form>
        </div>

        {/* Context Sidebar */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-2xl p-5 border border-blue-100/80 shadow-[0_4px_20px_rgba(20,33,61,0.03)] space-y-3">
            <h3 className="text-sm font-bold text-[#14213D]">
              {isId ? 'Ringkasan yang Dibagikan' : 'Data Context Summary'}
            </h3>
            <p className="text-xs text-[#64748B]">
              {profile.aiConsent
                ? isId
                  ? 'Ringkasan agregat berikut dikirim saat Anda bertanya (tanpa kata sandi atau info bank).'
                  : 'This aggregated summary is shared with FINORA AI when you ask a question.'
                : isId
                  ? 'Akses data dimatikan. FINORA AI hanya memberikan panduan umum.'
                  : 'Data sharing is paused. FINORA AI will give general advice only.'}
            </p>
            <div className="space-y-2 text-xs pt-2 border-t border-slate-100 tabular-nums">
              <div className="flex justify-between">
                <span className="text-[#64748B]">{isId ? 'Saldo Saat Ini' : 'Current Balance'}</span>
                <span className="font-bold text-[#14213D]">
                  {formatCurrency(summary.currentBalance, cur, lang, true)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">{isId ? 'Pemasukan Bulan Ini' : 'Month Income'}</span>
                <span className="font-bold text-[#16A36A]">
                  {formatCurrency(summary.monthIncome, cur, lang, true)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">{isId ? 'Pengeluaran Bulan Ini' : 'Month Expenses'}</span>
                <span className="font-bold text-[#EF4444]">
                  {formatCurrency(summary.monthExpenses, cur, lang, true)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">{isId ? 'Dana Darurat' : 'Emergency Fund'}</span>
                <span className="font-bold text-[#2563EB]">{summary.emergencyPct}%</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-blue-100/80 space-y-2">
            <h3 className="text-sm font-bold text-[#14213D]">
              {isId ? 'Pertanyaan Populer' : 'Suggested Questions'}
            </h3>
            <div className="space-y-1.5">
              {quickPrompts.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  className="w-full text-left px-3 py-2 rounded-xl bg-[#F5F8FF] hover:bg-[#EEF4FF] text-xs font-medium text-[#172554] cursor-pointer transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
