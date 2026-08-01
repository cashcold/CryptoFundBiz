import React from 'react';
import {
  Wallet,
  ShieldCheck,
  Calculator,
  FileText,
  UserCheck,
  Building2,
  TrendingUp,
  RefreshCw,
  Coins,
} from 'lucide-react';
import { CryptoRates } from '../types';
import { formatUsd } from '../utils/calculator';

interface NavbarProps {
  activeTab: 'calculator' | 'apply' | 'tracker' | 'admin' | 'faq';
  setActiveTab: (tab: 'calculator' | 'apply' | 'tracker' | 'admin' | 'faq') => void;
  rates: CryptoRates;
  onRefreshRates: () => void;
  pendingCount: number;
  awaitingFeeCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  rates,
  onRefreshRates,
  pendingCount,
  awaitingFeeCount,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 text-slate-100 shadow-xl">
      {/* Top Banner / Ticker */}
      <div className="bg-slate-950/80 px-4 py-1.5 border-b border-slate-800/60 text-xs font-mono text-slate-400 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4 overflow-x-auto py-0.5 scrollbar-none">
          <span className="flex items-center gap-1.5 text-emerald-400 font-semibold uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Crypto Rates:
          </span>
          <span className="flex items-center gap-1 bg-slate-900 px-2 py-0.5 rounded border border-slate-800 text-slate-200">
            <span className="text-emerald-400 font-bold">USDT:</span> {formatUsd(rates.USDT)}
          </span>
          <span className="flex items-center gap-1 bg-slate-900 px-2 py-0.5 rounded border border-slate-800 text-slate-200">
            <span className="text-amber-400 font-bold">BTC:</span> {formatUsd(rates.BTC)}
          </span>
          <span className="flex items-center gap-1 bg-slate-900 px-2 py-0.5 rounded border border-slate-800 text-slate-200">
            <span className="text-indigo-400 font-bold">ETH:</span> {formatUsd(rates.ETH)}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onRefreshRates}
            className="flex items-center gap-1 hover:text-slate-200 transition-colors cursor-pointer text-slate-400"
            title="Refresh Live Crypto Rates"
          >
            <RefreshCw className="w-3 h-3 text-emerald-400 animate-spin-slow" />
            <span>Update Rates</span>
          </button>
          <span className="text-slate-600">|</span>
          <span className="text-slate-400 hidden sm:inline">
            Loans: <strong className="text-emerald-400">$700 - $50,000 USD</strong> • 1–10 Yrs
          </span>
        </div>
      </div>

      {/* Main Header Nav */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
        {/* Logo & Target Audience Tagline */}
        <div
          onClick={() => setActiveTab('calculator')}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center text-slate-950 shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform">
            <Coins className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-white group-hover:text-emerald-400 transition-colors">
                CryptoFund<span className="text-emerald-400">Biz</span>
              </h1>
              <span className="px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Institutional Crypto Loans
              </span>
            </div>
            <p className="text-xs text-slate-400">
              For Small Businesses, Entrepreneurs & Startups
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1.5 bg-slate-950/70 p-1.5 rounded-xl border border-slate-800/80">
          <button
            onClick={() => setActiveTab('calculator')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              activeTab === 'calculator'
                ? 'bg-emerald-500 text-slate-950 font-semibold shadow-md shadow-emerald-500/20'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Calculator className="w-4 h-4" />
            <span>Loan Estimator</span>
          </button>

          <button
            onClick={() => setActiveTab('apply')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              activeTab === 'apply'
                ? 'bg-emerald-500 text-slate-950 font-semibold shadow-md shadow-emerald-500/20'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>Apply Now</span>
          </button>

          <button
            onClick={() => setActiveTab('tracker')}
            className={`relative flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              activeTab === 'tracker'
                ? 'bg-emerald-500 text-slate-950 font-semibold shadow-md shadow-emerald-500/20'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>My Applications</span>
            {awaitingFeeCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-purple-500 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full animate-bounce">
                {awaitingFeeCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('faq')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              activeTab === 'faq'
                ? 'bg-slate-800 text-white font-semibold'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>20% Fee Info</span>
          </button>
        </nav>
      </div>
    </header>
  );
};
