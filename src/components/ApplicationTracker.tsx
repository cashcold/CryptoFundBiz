import React, { useState, useEffect } from 'react';
import {
  FileText,
  Search,
  Clock,
  CheckCircle2,
  XCircle,
  ShieldAlert,
  ArrowRight,
  Wallet,
  Building2,
  Calendar,
  ExternalLink,
  Table,
  Zap,
  Info,
  RefreshCw,
  Filter,
} from 'lucide-react';
import { LoanApplication, LoanStatus } from '../types';
import { formatUsd, formatCrypto } from '../utils/calculator';
import { QualificationFeeModal } from './QualificationFeeModal';
import { LoanScheduleModal } from './LoanScheduleModal';
import { api } from '../services/api';

interface ApplicationTrackerProps {
  applications?: LoanApplication[];
  onConfirmFeePayment: (appId: string, txHash: string) => void;
  onNewApplicationClick: () => void;
}

export const ApplicationTracker: React.FC<ApplicationTrackerProps> = ({
  applications: initialApps = [],
  onConfirmFeePayment,
  onNewApplicationClick,
}) => {
  const [apps, setApps] = useState<LoanApplication[]>(initialApps);
  const [loading, setLoading] = useState(false);
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFeeApp, setSelectedFeeApp] = useState<LoanApplication | null>(null);
  const [selectedScheduleApp, setSelectedScheduleApp] = useState<LoanApplication | null>(null);

  // Fetch submitted applications from Express API
  const fetchApplications = async () => {
    try {
      setLoading(true);
      const data = await api.getLoans();
      setApps(data);
    } catch (err) {
      console.error('Error fetching loans from API:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleFeeSubmit = async (appId: string, txHash: string) => {
    try {
      const updated = await api.submitFeePayment(appId, txHash);
      setApps((prev) => prev.map((a) => (a.id === appId ? updated : a)));
      onConfirmFeePayment(appId, txHash);
    } catch (err) {
      console.error('Failed to submit fee payment:', err);
      // Fallback local update
      onConfirmFeePayment(appId, txHash);
    }
  };

  const filteredApps = apps.filter((app) => {
    const matchesStatus =
      selectedStatusFilter === 'All' || app.status === selectedStatusFilter;
    const q = searchQuery.toLowerCase();
    const matchesQuery =
      app.id.toLowerCase().includes(q) ||
      app.businessName.toLowerCase().includes(q) ||
      app.applicantName.toLowerCase().includes(q) ||
      app.cryptoWalletAddress.toLowerCase().includes(q) ||
      app.status.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const getStatusBadge = (status: LoanStatus) => {
    switch (status) {
      case 'Pending':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
            Pending Review
          </span>
        );
      case 'Approved':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Approved
          </span>
        );
      case 'Awaiting Qualification Fee':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-purple-500/15 text-purple-300 border border-purple-500/30 animate-pulse">
            <ShieldAlert className="w-3.5 h-3.5 text-purple-400" />
            Awaiting 20% Fee
          </span>
        );
      case 'Ready for Disbursement':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-teal-500/10 text-teal-300 border border-teal-500/20">
            <Clock className="w-3.5 h-3.5 text-teal-400 animate-spin-slow" />
            Ready for Disbursement
          </span>
        );
      case 'Disbursed':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            Funds Disbursed
          </span>
        );
      case 'Rejected':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20">
            <XCircle className="w-3.5 h-3.5 text-rose-400" />
            Rejected
          </span>
        );
      default:
        return null;
    }
  };

  // Step indicator calculation
  const getStepNumber = (status: LoanStatus) => {
    switch (status) {
      case 'Pending':
        return 1;
      case 'Approved':
        return 2;
      case 'Awaiting Qualification Fee':
        return 2;
      case 'Ready for Disbursement':
        return 3;
      case 'Disbursed':
        return 4;
      case 'Rejected':
        return -1;
      default:
        return 1;
    }
  };

  return (
    <div className="space-y-8 py-6">
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
            <FileText className="w-6 h-6 text-emerald-400" />
            My Business Loan Applications
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Track approval status, submit 20% qualification fee proof, and view disbursement receipts.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative flex-1 md:w-64">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
            <input
              type="text"
              placeholder="Search by ID, business name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>

          <button
            onClick={onNewApplicationClick}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl transition-all cursor-pointer shrink-0"
          >
            <span>+ Apply New</span>
          </button>
        </div>
      </div>

      {/* Applications List */}
      {filteredApps.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-slate-800 text-slate-500 flex items-center justify-center mx-auto">
            <FileText className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white">No loan applications found</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            {searchQuery
              ? `No records matching "${searchQuery}". Try adjusting your search query.`
              : 'You haven’t submitted any crypto loan applications yet.'}
          </p>
          <button
            onClick={onNewApplicationClick}
            className="px-6 py-2.5 bg-emerald-500 text-slate-950 font-bold text-xs rounded-xl shadow-lg hover:bg-emerald-400 cursor-pointer"
          >
            Create First Loan Request
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredApps.map((app) => {
            const step = getStepNumber(app.status);

            return (
              <div
                key={app.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6 hover:border-slate-700/80 transition-all"
              >
                {/* Application Header Bar */}
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded border border-emerald-500/20">
                        {app.id}
                      </span>
                      <h3 className="text-base font-bold text-white">{app.businessName}</h3>
                      <span className="text-xs text-slate-400 hidden sm:inline">
                        ({app.businessType})
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 font-sans">
                      Applicant: <strong className="text-slate-200">{app.applicantName}</strong> • Submitted:{' '}
                      {new Date(app.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    {getStatusBadge(app.status)}
                  </div>
                </div>

                {/* Grid Details */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono text-xs bg-slate-950/60 p-4 rounded-xl border border-slate-800/80">
                  <div>
                    <span className="text-slate-500 block mb-0.5">Loan Amount</span>
                    <span className="text-white font-bold text-sm">{formatUsd(app.amountUsd)}</span>
                    <span className="text-emerald-400 block text-[11px]">
                      {formatCrypto(
                        app.amountUsd / (app.cryptoCurrency === 'USDT' ? 1 : app.cryptoCurrency === 'BTC' ? 67450 : 3480),
                        app.cryptoCurrency
                      )}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-500 block mb-0.5">Term & Rate</span>
                    <span className="text-slate-200 font-bold">{app.termYears} Years</span>
                    <span className="text-slate-400 block text-[11px]">{app.interestRateAnnual}% APR</span>
                  </div>

                  <div>
                    <span className="text-slate-500 block mb-0.5">20% Qualification Fee</span>
                    <span className="text-purple-300 font-bold">{formatUsd(app.qualificationFeeUsd)}</span>
                    <span className="text-purple-400 block text-[11px]">
                      {formatCrypto(app.qualificationFeeCrypto, app.cryptoCurrency)}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-500 block mb-0.5">Receiving Wallet</span>
                    <span className="text-slate-200 font-mono text-[11px] block truncate" title={app.cryptoWalletAddress}>
                      {app.cryptoWalletAddress.substring(0, 10)}...
                    </span>
                    <span className="text-slate-400 text-[10px]">{app.walletNetwork}</span>
                  </div>
                </div>

                {/* Progress Workflow Tracker */}
                {app.status !== 'Rejected' && (
                  <div className="space-y-2 pt-2">
                    <div className="flex justify-between text-[11px] font-mono text-slate-400">
                      <span className={step >= 1 ? 'text-emerald-400 font-bold' : ''}>1. Pending Review</span>
                      <span className={step >= 2 ? 'text-purple-300 font-bold' : ''}>2. 20% Fee Payment</span>
                      <span className={step >= 3 ? 'text-teal-300 font-bold' : ''}>3. Disbursement Ready</span>
                      <span className={step >= 4 ? 'text-emerald-400 font-bold' : ''}>4. Disbursed</span>
                    </div>

                    <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800 flex">
                      <div
                        className={`h-full transition-all duration-500 ${
                          step >= 4
                            ? 'w-full bg-emerald-500'
                            : step === 3
                            ? 'w-3/4 bg-teal-400'
                            : step === 2
                            ? 'w-1/2 bg-purple-500'
                            : 'w-1/4 bg-amber-400'
                        }`}
                      />
                    </div>
                  </div>
                )}

                {/* Status Specific Callouts & Action Buttons */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-800/80">
                  {/* Left Notes/Context */}
                  <div className="text-xs text-slate-300 flex-1">
                    {app.status === 'Awaiting Qualification Fee' || app.status === 'Approved' ? (
                      <div className="p-3 bg-purple-950/40 border border-purple-800/40 rounded-xl text-purple-200 flex items-start gap-2">
                        <ShieldAlert className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold text-white">Action Required: Qualification Fee</p>
                          <p className="text-[11px] text-purple-300/90">
                            Your loan has been approved! To release your funds, please pay the refundable 20% qualification fee of{' '}
                            <strong className="text-white">{formatUsd(app.qualificationFeeUsd)}</strong> ({formatCrypto(app.qualificationFeeCrypto, app.cryptoCurrency)}).
                          </p>
                        </div>
                      </div>
                    ) : app.status === 'Ready for Disbursement' ? (
                      <div className="p-3 bg-teal-950/40 border border-teal-800/40 rounded-xl text-teal-200 flex items-center gap-2">
                        <Clock className="w-4 h-4 text-teal-400 shrink-0" />
                        <span>Qualification fee verified! Admin queue releasing {formatUsd(app.amountUsd)} in {app.cryptoCurrency} to your wallet.</span>
                      </div>
                    ) : app.status === 'Disbursed' ? (
                      <div className="p-3 bg-emerald-950/40 border border-emerald-800/40 rounded-xl text-emerald-200 space-y-1">
                        <p className="font-bold flex items-center gap-1.5 text-emerald-300">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          Loan Disbursed to {app.walletNetwork}
                        </p>
                        {app.disbursementTxHash && (
                          <p className="font-mono text-[11px] text-slate-400 flex items-center gap-1 truncate">
                            Tx Hash: <span className="text-emerald-400">{app.disbursementTxHash}</span>
                          </p>
                        )}
                      </div>
                    ) : app.status === 'Rejected' ? (
                      <div className="p-3 bg-rose-950/40 border border-rose-800/40 rounded-xl text-rose-200 space-y-1">
                        <p className="font-bold text-rose-300 flex items-center gap-1.5">
                          <XCircle className="w-4 h-4 text-rose-400" /> Application Rejected
                        </p>
                        <p className="text-[11px] text-rose-200/90">
                          Reason: {app.rejectionReason || 'Does not meet current credit risk requirements.'}
                        </p>
                      </div>
                    ) : (
                      <p className="text-slate-400 italic">
                        Admin team reviewing business revenue and risk metrics.
                      </p>
                    )}
                  </div>

                  {/* Right Actions */}
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      onClick={() => setSelectedScheduleApp(app)}
                      className="flex items-center gap-1.5 px-3 py-2 bg-slate-950 hover:bg-slate-800 text-slate-300 rounded-xl border border-slate-800 text-xs font-semibold cursor-pointer transition-colors"
                    >
                      <Table className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Repayment Schedule</span>
                    </button>

                    {(app.status === 'Awaiting Qualification Fee' || app.status === 'Approved') && (
                      <button
                        onClick={() => setSelectedFeeApp(app)}
                        className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-purple-500/20 transition-all hover:scale-[1.02] cursor-pointer"
                      >
                        <ShieldAlert className="w-4 h-4" />
                        <span>Pay 20% Qualification Fee</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Qualification Fee Modal */}
      {selectedFeeApp && (
        <QualificationFeeModal
          application={selectedFeeApp}
          onConfirmFeePayment={(appId, txHash) => {
            handleFeeSubmit(appId, txHash);
            setSelectedFeeApp(null);
          }}
          onClose={() => setSelectedFeeApp(null)}
        />
      )}

      {/* Schedule Modal */}
      {selectedScheduleApp && (
        <LoanScheduleModal
          amountUsd={selectedScheduleApp.amountUsd}
          termYears={selectedScheduleApp.termYears}
          crypto={selectedScheduleApp.cryptoCurrency}
          rates={{
            USDT: 1.0,
            BTC: 67450,
            ETH: 3480,
          }}
          onClose={() => setSelectedScheduleApp(null)}
        />
      )}
    </div>
  );
};
