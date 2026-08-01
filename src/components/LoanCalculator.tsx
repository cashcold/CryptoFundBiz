import React, { useState } from 'react';
import {
  Calculator,
  ArrowRight,
  ShieldAlert,
  Coins,
  CheckCircle2,
  Table,
  Info,
  DollarSign,
  Calendar,
  Sparkles,
} from 'lucide-react';
import { CryptoCurrency, CryptoRates } from '../types';
import { calculateLoan, formatUsd, formatCrypto } from '../utils/calculator';
import { LoanScheduleModal } from './LoanScheduleModal';

interface LoanCalculatorProps {
  rates: CryptoRates;
  onApplyWithConfig: (amount: number, term: number, crypto: CryptoCurrency) => void;
}

export const LoanCalculator: React.FC<LoanCalculatorProps> = ({
  rates,
  onApplyWithConfig,
}) => {
  const [amountUsd, setAmountUsd] = useState<number>(15000);
  const [termYears, setTermYears] = useState<number>(3);
  const [crypto, setCrypto] = useState<CryptoCurrency>('USDT');
  const [showScheduleModal, setShowScheduleModal] = useState<boolean>(false);

  const calc = calculateLoan(amountUsd, termYears, crypto, rates);

  const presets = [1000, 5000, 15000, 30000, 50000];
  const terms = [1, 2, 3, 5, 7, 10];

  return (
    <div className="space-y-8 py-6">
      {/* Hero Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-800 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" /> Fast Commercial Crypto Capital
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Institutional Business Crypto Loans
          </h2>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            Empowering small businesses, entrepreneurs, and startups with instant liquidity in{' '}
            <strong className="text-emerald-400">USDT, BTC, or ETH</strong>. Flexible 1–10 year terms from{' '}
            <strong className="text-white">$700 to $50,000 USD</strong>.
          </p>
        </div>
      </div>

      {/* Main Interactive Estimator Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Controls (7 cols) */}
        <div className="lg:col-span-7 bg-slate-900 rounded-2xl border border-slate-800 p-6 sm:p-8 shadow-xl space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Calculator className="w-5 h-5 text-emerald-400" />
              Loan Configuration
            </h3>
            <span className="text-xs text-slate-400 font-mono">Real-time Calculation</span>
          </div>

          {/* 1. Crypto Asset Selection */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
              <span>Select Disbursement Crypto</span>
              <span className="text-slate-400 font-normal text-[11px]">
                1 {crypto} = {formatUsd(rates[crypto])}
              </span>
            </label>
            <div className="grid grid-cols-3 gap-3">
              {(['USDT', 'BTC', 'ETH'] as CryptoCurrency[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCrypto(c)}
                  className={`flex flex-col items-center justify-center p-3.5 rounded-xl border text-sm font-bold transition-all cursor-pointer ${
                    crypto === c
                      ? 'bg-emerald-500/15 border-emerald-500 text-emerald-400 shadow-lg shadow-emerald-500/10'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  <Coins className={`w-5 h-5 mb-1 ${crypto === c ? 'text-emerald-400' : 'text-slate-500'}`} />
                  <span>{c}</span>
                  <span className="text-[10px] font-mono font-normal opacity-75">
                    {formatUsd(rates[c])}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* 2. Loan Amount Slider */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <DollarSign className="w-4 h-4 text-emerald-400" />
                Loan Amount (USD)
              </label>
              <div className="text-right">
                <span className="text-xl sm:text-2xl font-black text-white font-mono">
                  {formatUsd(amountUsd)}
                </span>
                <span className="block text-xs font-mono text-emerald-400 font-semibold">
                  ≈ {formatCrypto(calc.amountInCrypto, crypto)}
                </span>
              </div>
            </div>

            <input
              type="range"
              min={700}
              max={50000}
              step={100}
              value={amountUsd}
              onChange={(e) => setAmountUsd(Number(e.target.value))}
              className="w-full h-2.5 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-emerald-500 border border-slate-800"
            />

            <div className="flex justify-between text-[11px] font-mono text-slate-500">
              <span>Min: $700</span>
              <span>Max: $50,000</span>
            </div>

            {/* Amount Presets */}
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="text-xs text-slate-400 flex items-center mr-1">Quick Select:</span>
              {presets.map((val) => (
                <button
                  key={val}
                  onClick={() => setAmountUsd(val)}
                  className={`px-2.5 py-1 text-xs rounded-lg font-mono transition-colors border cursor-pointer ${
                    amountUsd === val
                      ? 'bg-emerald-500 text-slate-950 font-bold border-emerald-400'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  ${val.toLocaleString()}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Loan Term Selection */}
          <div className="space-y-3 pt-2 border-t border-slate-800/80">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-emerald-400" />
                Loan Duration (Years)
              </label>
              <span className="text-lg font-bold text-white font-mono">
                {termYears} {termYears === 1 ? 'Year' : 'Years'} ({termYears * 12} Months)
              </span>
            </div>

            <input
              type="range"
              min={1}
              max={10}
              step={1}
              value={termYears}
              onChange={(e) => setTermYears(Number(e.target.value))}
              className="w-full h-2.5 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-emerald-500 border border-slate-800"
            />

            <div className="grid grid-cols-6 gap-2 pt-1">
              {terms.map((yr) => (
                <button
                  key={yr}
                  onClick={() => setTermYears(yr)}
                  className={`py-1.5 rounded-lg text-xs font-mono font-semibold border transition-all cursor-pointer ${
                    termYears === yr
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {yr} yr
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Summary Card & Fee Transparency Breakdown (5 cols) */}
        <div className="lg:col-span-5 bg-slate-900 rounded-2xl border border-slate-800 p-6 sm:p-8 shadow-2xl space-y-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />

          <h3 className="text-lg font-bold text-white pb-3 border-b border-slate-800 flex items-center justify-between">
            <span>Loan Calculation Summary</span>
            <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
              {calc.annualRatePct}% Estimated APR
            </span>
          </h3>

          <div className="space-y-3 font-mono text-xs">
            <div className="flex justify-between items-center py-2 border-b border-slate-800/60">
              <span className="text-slate-400">Approved Loan Amount:</span>
              <span className="text-slate-100 font-bold text-sm">{formatUsd(calc.loanAmountUsd)}</span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-slate-800/60">
              <span className="text-slate-400">Loan Equivalent in Crypto:</span>
              <span className="text-emerald-400 font-bold">{formatCrypto(calc.amountInCrypto, crypto)}</span>
            </div>

            {/* Highlighted 20% Qualification Fee */}
            <div className="bg-purple-950/40 border border-purple-800/50 rounded-xl p-3.5 space-y-1.5">
              <div className="flex justify-between items-center text-purple-300 font-bold">
                <span className="flex items-center gap-1">
                  <ShieldAlert className="w-4 h-4 text-purple-400" />
                  20% Qualification Fee:
                </span>
                <span className="text-sm font-black text-purple-200">
                  {formatUsd(calc.qualificationFeeUsd)}
                </span>
              </div>
              <div className="flex justify-between text-[11px] text-purple-300/80">
                <span>Crypto Equivalent:</span>
                <span className="font-bold">{formatCrypto(calc.qualificationFeeCrypto, crypto)}</span>
              </div>
              <p className="text-[10px] text-purple-300/70 pt-1 font-sans leading-snug">
                * Non-refundable fee required after loan approval prior to releasing funds to your wallet.
              </p>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-slate-800/60">
              <span className="text-slate-400">Estimated Monthly Payment:</span>
              <div className="text-right">
                <span className="text-white font-bold text-sm block">{formatUsd(calc.monthlyPaymentUsd)}/mo</span>
                <span className="text-emerald-400 text-[11px]">
                  ≈ {formatCrypto(calc.monthlyPaymentCrypto, crypto)}/mo
                </span>
              </div>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-slate-800/60">
              <span className="text-slate-400">Total Interest Payable:</span>
              <span className="text-slate-300">{formatUsd(calc.totalInterestUsd)}</span>
            </div>

            <div className="flex justify-between items-center py-2">
              <span className="text-slate-300 font-semibold">Total Repayment Amount:</span>
              <span className="text-slate-100 font-bold text-sm">{formatUsd(calc.totalRepaymentUsd)}</span>
            </div>
          </div>

          {/* Schedule Button */}
          <button
            onClick={() => setShowScheduleModal(true)}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-white rounded-xl border border-slate-800 text-xs font-semibold transition-colors cursor-pointer"
          >
            <Table className="w-4 h-4 text-emerald-400" />
            <span>View Full Amortization Schedule</span>
          </button>

          {/* Apply CTA */}
          <button
            onClick={() => onApplyWithConfig(calc.loanAmountUsd, calc.termYears, crypto)}
            className="w-full flex items-center justify-center gap-2 py-4 px-6 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-extrabold text-sm rounded-xl shadow-lg shadow-emerald-500/20 transition-all hover:scale-[1.02] cursor-pointer"
          >
            <span>Apply for {formatUsd(calc.loanAmountUsd)} Loan</span>
            <ArrowRight className="w-5 h-5" />
          </button>

          {/* Approval Process Stepper Preview */}
          <div className="pt-4 border-t border-slate-800/80 space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
              Approval Process Checklist:
            </span>
            <div className="space-y-1.5 text-xs text-slate-300 font-sans">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>1. Submit Business & Wallet Details</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>2. Admin Reviews & Sets Status to Approved</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                <span>3. Pay 20% Non-refundable Qualification Fee</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>4. Crypto Released Directly to Your Wallet</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full Amortization Modal */}
      {showScheduleModal && (
        <LoanScheduleModal
          amountUsd={amountUsd}
          termYears={termYears}
          crypto={crypto}
          rates={rates}
          onClose={() => setShowScheduleModal(false)}
        />
      )}
    </div>
  );
};
