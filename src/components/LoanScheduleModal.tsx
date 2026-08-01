import React, { useState } from 'react';
import { X, Calendar, DollarSign, Coins, Download } from 'lucide-react';
import { CryptoCurrency, CryptoRates } from '../types';
import { generateAmortizationSchedule, calculateLoan, formatUsd, formatCrypto } from '../utils/calculator';

interface LoanScheduleModalProps {
  amountUsd: number;
  termYears: number;
  crypto: CryptoCurrency;
  rates: CryptoRates;
  onClose: () => void;
}

export const LoanScheduleModal: React.FC<LoanScheduleModalProps> = ({
  amountUsd,
  termYears,
  crypto,
  rates,
  onClose,
}) => {
  const schedule = generateAmortizationSchedule(amountUsd, termYears, crypto, rates);
  const calc = calculateLoan(amountUsd, termYears, crypto, rates);
  const [currencyView, setCurrencyView] = useState<'USD' | 'Crypto'>('USD');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div>
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-emerald-400" />
              Loan Repayment Amortization Schedule
            </h3>
            <p className="text-xs text-slate-400 mt-1 font-mono">
              {formatUsd(calc.loanAmountUsd)} ({formatCrypto(calc.amountInCrypto, crypto)}) • {calc.termYears} Years ({calc.termMonths} Months) @ {calc.annualRatePct}% APR
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-lg bg-slate-800/60 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Controls & Summary */}
        <div className="p-4 bg-slate-900 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400">Display Currency:</span>
            <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800 font-mono">
              <button
                onClick={() => setCurrencyView('USD')}
                className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                  currencyView === 'USD'
                    ? 'bg-emerald-500 text-slate-950'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                USD ($)
              </button>
              <button
                onClick={() => setCurrencyView('Crypto')}
                className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                  currencyView === 'Crypto'
                    ? 'bg-emerald-500 text-slate-950'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {crypto}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono">
            <span className="text-slate-400">
              Monthly Payment:{' '}
              <strong className="text-emerald-400">
                {currencyView === 'USD'
                  ? formatUsd(calc.monthlyPaymentUsd)
                  : formatCrypto(calc.monthlyPaymentCrypto, crypto)}
              </strong>
            </span>
            <span className="text-slate-400">
              Total Interest:{' '}
              <strong className="text-slate-200">{formatUsd(calc.totalInterestUsd)}</strong>
            </span>
          </div>
        </div>

        {/* Schedule Table */}
        <div className="flex-1 overflow-y-auto p-4 scrollbar-thin scrollbar-thumb-slate-800">
          <table className="w-full text-left text-xs font-mono border-collapse">
            <thead className="sticky top-0 bg-slate-950 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-3 px-4 font-semibold">Month</th>
                <th className="py-3 px-4 font-semibold">Scheduled Payment</th>
                <th className="py-3 px-4 font-semibold">Principal</th>
                <th className="py-3 px-4 font-semibold">Interest</th>
                <th className="py-3 px-4 font-semibold text-right">Remaining Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {schedule.map((row) => (
                <tr key={row.month} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-2.5 px-4 font-bold text-slate-400">Month {row.month}</td>
                  <td className="py-2.5 px-4 text-emerald-400 font-semibold">
                    {currencyView === 'USD'
                      ? formatUsd(row.paymentUsd)
                      : formatCrypto(row.paymentCrypto, crypto)}
                  </td>
                  <td className="py-2.5 px-4 text-slate-200">
                    {currencyView === 'USD'
                      ? formatUsd(row.principalUsd)
                      : formatCrypto(row.principalUsd / (rates[crypto] || 1), crypto)}
                  </td>
                  <td className="py-2.5 px-4 text-amber-400/90">
                    {currencyView === 'USD'
                      ? formatUsd(row.interestUsd)
                      : formatCrypto(row.interestUsd / (rates[crypto] || 1), crypto)}
                  </td>
                  <td className="py-2.5 px-4 text-right text-slate-100 font-bold">
                    {currencyView === 'USD'
                      ? formatUsd(row.remainingBalanceUsd)
                      : formatCrypto(row.remainingBalanceUsd / (rates[crypto] || 1), crypto)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-950/80 border-t border-slate-800 flex justify-between items-center text-xs">
          <span className="text-slate-500 font-sans">
            Note: Fixed rate amortization. Qualification fee (20%) is paid separately upon loan approval.
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-semibold transition-colors cursor-pointer"
          >
            Close Schedule
          </button>
        </div>
      </div>
    </div>
  );
};
