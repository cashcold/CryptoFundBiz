import React, { useState, useEffect } from 'react';
import {
  UserCheck,
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  ShieldAlert,
  Send,
  DollarSign,
  Building2,
  Filter,
  Eye,
  X,
  FileText,
  AlertCircle,
  Zap,
  LogOut,
  RefreshCw,
} from 'lucide-react';
import { LoanApplication, LoanStatus } from '../types';
import { formatUsd, formatCrypto } from '../utils/calculator';
import { api } from '../services/api';

interface AdminDashboardProps {
  adminToken: string;
  onLogout: () => void;
  onUpdateStatus?: (
    appId: string,
    newStatus: LoanStatus,
    notes?: string,
    rejectionReason?: string,
    disbursementTxHash?: string
  ) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  adminToken,
  onLogout,
  onUpdateStatus,
}) => {
  const [applications, setApplications] = useState<LoanApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeModalApp, setActiveModalApp] = useState<LoanApplication | null>(null);

  // Modal Action States
  const [actionType, setActionType] = useState<
    'approve' | 'reject' | 'confirmFee' | 'disburse' | 'changeStatus' | null
  >(null);
  const [rejectionReasonInput, setRejectionReasonInput] = useState('');
  const [adminNotesInput, setAdminNotesInput] = useState('');
  const [disbursementTxInput, setDisbursementTxInput] = useState('');
  const [manualStatusSelection, setManualStatusSelection] = useState<LoanStatus>('Pending');

  // Fetch loans from Express Backend via Axios
  const fetchAdminLoans = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.adminGetLoans(adminToken);
      setApplications(data);
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Failed to fetch admin loans from backend database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminLoans();
  }, [adminToken]);

  // Calculated Stats
  const totalApps = applications.length;
  const totalVolumeUsd = applications.reduce((sum, a) => sum + a.amountUsd, 0);
  const pendingApps = applications.filter((a) => a.status === 'Pending').length;
  const awaitingFeeApps = applications.filter((a) => a.status === 'Awaiting Qualification Fee').length;
  const readyDisburseApps = applications.filter((a) => a.status === 'Ready for Disbursement').length;
  const totalDisbursedUsd = applications
    .filter((a) => a.status === 'Disbursed')
    .reduce((sum, a) => sum + a.amountUsd, 0);
  const totalFeesUsd = applications
    .filter((a) => a.status === 'Ready for Disbursement' || a.status === 'Disbursed')
    .reduce((sum, a) => sum + a.qualificationFeeUsd, 0);

  // Filtered Applications
  const filteredApps = applications.filter((app) => {
    const matchesStatus =
      selectedStatusFilter === 'All' || app.status === selectedStatusFilter;
    const q = searchQuery.toLowerCase();
    const matchesQuery =
      app.id.toLowerCase().includes(q) ||
      app.businessName.toLowerCase().includes(q) ||
      app.applicantName.toLowerCase().includes(q) ||
      app.email.toLowerCase().includes(q) ||
      app.cryptoWalletAddress.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const openActionModal = (
    app: LoanApplication,
    type: 'approve' | 'reject' | 'confirmFee' | 'disburse' | 'changeStatus'
  ) => {
    setActiveModalApp(app);
    setActionType(type);
    setRejectionReasonInput('');
    setAdminNotesInput(app.adminNotes || '');
    setDisbursementTxInput(
      app.disbursementTxHash || `0xdisburse_${Math.random().toString(36).substring(2, 12)}_${Date.now().toString(36)}`
    );
    setManualStatusSelection(app.status);
  };

  const handleExecuteAction = async () => {
    if (!activeModalApp || !actionType) return;

    let targetStatus: LoanStatus = activeModalApp.status;
    let notes = adminNotesInput;
    let rejReason: string | undefined = undefined;
    let disburseTx: string | undefined = undefined;

    if (actionType === 'approve') {
      targetStatus = 'Awaiting Qualification Fee';
      notes = notes || 'Loan approved by Admin. Awaiting 20% qualification fee.';
    } else if (actionType === 'reject') {
      targetStatus = 'Rejected';
      rejReason = rejectionReasonInput || 'Insufficient business revenue / risk threshold.';
    } else if (actionType === 'confirmFee') {
      targetStatus = 'Ready for Disbursement';
      notes = notes || '20% Qualification Fee payment confirmed by Admin.';
    } else if (actionType === 'disburse') {
      targetStatus = 'Disbursed';
      notes = notes || 'Loan funds released to applicant crypto wallet.';
      disburseTx = disbursementTxInput;
    } else if (actionType === 'changeStatus') {
      targetStatus = manualStatusSelection;
      notes = notes || `Status manually updated to ${manualStatusSelection}`;
    }

    try {
      const updated = await api.adminUpdateStatus(
        adminToken,
        activeModalApp.id,
        targetStatus,
        notes,
        rejReason,
        disburseTx
      );

      // Update local state and trigger parent refresh
      setApplications((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
      if (onUpdateStatus) {
        onUpdateStatus(updated.id, targetStatus, notes, rejReason, disburseTx);
      }
    } catch (err: any) {
      alert(err?.response?.data?.error || 'Failed to update status on backend server.');
    } finally {
      setActiveModalApp(null);
      setActionType(null);
    }
  };

  return (
    <div className="space-y-8 py-6">
      {/* Admin Title & Overview Metrics */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/60 to-slate-900 rounded-2xl p-6 sm:p-8 border border-indigo-500/20 shadow-2xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold uppercase tracking-wider mb-2">
              <UserCheck className="w-3.5 h-3.5" /> Institutional Risk & Approval Management
            </div>
            <h2 className="text-2xl font-bold text-white">Admin Loan Operations Center</h2>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={fetchAdminLoans}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-950 hover:bg-slate-800 text-slate-300 rounded-xl border border-slate-800 text-xs font-semibold cursor-pointer transition-colors"
              title="Refresh Loan Database"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-indigo-400 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>

            <button
              onClick={onLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 rounded-xl border border-rose-500/30 text-xs font-semibold cursor-pointer transition-colors"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-400" />
              <span>Log Out Admin</span>
            </button>
          </div>
        </div>

        {/* 4 Key Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-1">
            <span className="text-slate-400 text-xs font-semibold block">Total Applications</span>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-black text-white font-mono">{totalApps}</span>
              <span className="text-xs font-mono text-slate-400">{formatUsd(totalVolumeUsd)}</span>
            </div>
          </div>

          <div className="bg-amber-950/20 p-4 rounded-xl border border-amber-800/30 space-y-1">
            <span className="text-amber-300 text-xs font-semibold block">Pending Reviews</span>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-black text-amber-400 font-mono">{pendingApps}</span>
              <span className="text-xs text-amber-300/80 font-mono">Needs Audit</span>
            </div>
          </div>

          <div className="bg-purple-950/30 p-4 rounded-xl border border-purple-800/40 space-y-1">
            <span className="text-purple-300 text-xs font-semibold block">20% Fees Collected</span>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-black text-purple-200 font-mono">{formatUsd(totalFeesUsd)}</span>
              <span className="text-xs text-purple-400 font-mono">{awaitingFeeApps} Pending</span>
            </div>
          </div>

          <div className="bg-emerald-950/20 p-4 rounded-xl border border-emerald-800/30 space-y-1">
            <span className="text-emerald-300 text-xs font-semibold block">Total Disbursed</span>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-black text-emerald-400 font-mono">{formatUsd(totalDisbursedUsd)}</span>
              <span className="text-xs text-teal-300 font-mono">{readyDisburseApps} Ready</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-slate-900 rounded-2xl border border-slate-800 p-4 shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-none text-xs font-semibold">
          <span className="text-slate-400 font-bold px-2 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Filter:
          </span>
          {[
            'All',
            'Pending',
            'Approved',
            'Awaiting Qualification Fee',
            'Ready for Disbursement',
            'Disbursed',
            'Rejected',
          ].map((st) => (
            <button
              key={st}
              onClick={() => setSelectedStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg transition-colors shrink-0 cursor-pointer ${
                selectedStatusFilter === st
                  ? 'bg-indigo-600 text-white font-bold shadow-md shadow-indigo-600/20'
                  : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full md:w-64 shrink-0">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
          <input
            type="text"
            placeholder="Search business, wallet, or ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </div>
      </div>

      {/* Applications Management Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono border-collapse">
            <thead className="bg-slate-950 text-slate-400 border-b border-slate-800 uppercase tracking-wider text-[11px]">
              <tr>
                <th className="p-4 font-bold">Loan Ref / Business</th>
                <th className="p-4 font-bold">Loan Amount</th>
                <th className="p-4 font-bold">Crypto Asset</th>
                <th className="p-4 font-bold">20% Fee</th>
                <th className="p-4 font-bold">Current Status</th>
                <th className="p-4 font-bold text-right">Admin Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800/80 text-slate-300">
              {filteredApps.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500 font-sans">
                    No applications found matching the selected filter criteria.
                  </td>
                </tr>
              ) : (
                filteredApps.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-4">
                      <div className="font-bold text-white font-mono">{app.id}</div>
                      <div className="text-slate-200 font-sans font-semibold">{app.businessName}</div>
                      <div className="text-[10px] text-slate-400 font-sans">
                        {app.applicantName} ({app.businessType})
                      </div>
                    </td>

                    <td className="p-4 font-bold text-white">
                      {formatUsd(app.amountUsd)}
                      <span className="block text-[10px] font-normal text-slate-400">
                        {app.termYears} Yrs @ {app.interestRateAnnual}%
                      </span>
                    </td>

                    <td className="p-4">
                      <span className="font-bold text-emerald-400">{app.cryptoCurrency}</span>
                      <span className="block text-[10px] text-slate-400 truncate max-w-[120px]" title={app.cryptoWalletAddress}>
                        {app.cryptoWalletAddress}
                      </span>
                    </td>

                    <td className="p-4 text-purple-300 font-bold">
                      {formatUsd(app.qualificationFeeUsd)}
                      <span className="block text-[10px] text-purple-400">
                        {formatCrypto(app.qualificationFeeCrypto, app.cryptoCurrency)}
                      </span>
                    </td>

                    <td className="p-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                          app.status === 'Pending'
                            ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                            : app.status === 'Approved'
                            ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
                            : app.status === 'Awaiting Qualification Fee'
                            ? 'bg-purple-500/15 text-purple-300 border-purple-500/30'
                            : app.status === 'Ready for Disbursement'
                            ? 'bg-teal-500/15 text-teal-300 border-teal-500/30'
                            : app.status === 'Disbursed'
                            ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                            : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                        }`}
                      >
                        {app.status}
                      </span>
                    </td>

                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-1.5 font-sans">
                        {app.status === 'Pending' && (
                          <>
                            <button
                              onClick={() => openActionModal(app, 'approve')}
                              className="px-2.5 py-1 bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-slate-950 font-bold rounded-lg border border-emerald-500/30 transition-colors cursor-pointer"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => openActionModal(app, 'reject')}
                              className="px-2.5 py-1 bg-rose-500/20 hover:bg-rose-500 text-rose-300 hover:text-white font-bold rounded-lg border border-rose-500/30 transition-colors cursor-pointer"
                            >
                              Reject
                            </button>
                          </>
                        )}

                        {app.status === 'Awaiting Qualification Fee' && (
                          <button
                            onClick={() => openActionModal(app, 'confirmFee')}
                            className="px-2.5 py-1 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-lg transition-colors cursor-pointer"
                          >
                            Confirm Fee Paid
                          </button>
                        )}

                        {app.status === 'Ready for Disbursement' && (
                          <button
                            onClick={() => openActionModal(app, 'disburse')}
                            className="px-2.5 py-1 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold rounded-lg transition-colors cursor-pointer"
                          >
                            Disburse Funds
                          </button>
                        )}

                        <button
                          onClick={() => openActionModal(app, 'changeStatus')}
                          className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer"
                          title="Override or change loan status"
                        >
                          Override...
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Admin Action Modal */}
      {activeModalApp && actionType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-indigo-400" />
                Admin Action: {actionType.toUpperCase()}
              </h3>
              <button
                onClick={() => {
                  setActiveModalApp(null);
                  setActionType(null);
                }}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Application Overview */}
            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 font-mono text-xs space-y-1">
              <div className="text-white font-bold">{activeModalApp.businessName} ({activeModalApp.id})</div>
              <div className="text-slate-400">
                Loan: <strong className="text-emerald-400">{formatUsd(activeModalApp.amountUsd)}</strong> ({activeModalApp.cryptoCurrency})
              </div>
              <div className="text-purple-300">
                20% Fee: {formatUsd(activeModalApp.qualificationFeeUsd)} ({formatCrypto(activeModalApp.qualificationFeeCrypto, activeModalApp.cryptoCurrency)})
              </div>
            </div>

            {/* Modal Input Fields based on Action Type */}
            {actionType === 'reject' && (
              <div className="space-y-1.5 text-xs">
                <label className="font-bold text-rose-300 uppercase tracking-wider block">
                  Reason for Rejection <span className="text-rose-400">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Specify credit risk or revenue mismatch details..."
                  value={rejectionReasonInput}
                  onChange={(e) => setRejectionReasonInput(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-rose-500"
                />
              </div>
            )}

            {actionType === 'disburse' && (
              <div className="space-y-1.5 text-xs">
                <label className="font-bold text-emerald-400 uppercase tracking-wider block">
                  Blockchain Disbursement Transaction Hash <span className="text-emerald-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="0x..."
                  value={disbursementTxInput}
                  onChange={(e) => setDisbursementTxInput(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 font-mono text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            )}

            {actionType === 'changeStatus' && (
              <div className="space-y-1.5 text-xs">
                <label className="font-bold text-slate-300 uppercase tracking-wider block">
                  Select Status
                </label>
                <select
                  value={manualStatusSelection}
                  onChange={(e) => setManualStatusSelection(e.target.value as LoanStatus)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono focus:outline-none focus:border-indigo-500"
                >
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="Awaiting Qualification Fee">Awaiting Qualification Fee</option>
                  <option value="Ready for Disbursement">Ready for Disbursement</option>
                  <option value="Disbursed">Disbursed</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
            )}

            <div className="space-y-1.5 text-xs">
              <label className="font-bold text-slate-300 uppercase tracking-wider block">
                Admin Audit Notes
              </label>
              <textarea
                rows={2}
                placeholder="Optional internal administrative notes..."
                value={adminNotesInput}
                onChange={(e) => setAdminNotesInput(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setActiveModalApp(null);
                  setActionType(null);
                }}
                className="px-4 py-2 bg-slate-950 hover:bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleExecuteAction}
                className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg cursor-pointer"
              >
                Confirm {actionType.toUpperCase()}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
