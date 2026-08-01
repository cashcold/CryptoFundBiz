import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  Copy,
  Check,
  ExternalLink,
  QrCode,
  Zap,
  Clock,
  Coins,
  DollarSign,
  AlertCircle,
} from 'lucide-react';
import { LoanApplication } from '../types';
import { formatUsd, formatCrypto } from '../utils/calculator';

interface QualificationFeeModalProps {
  application: LoanApplication;
  onConfirmFeePayment: (appId: string, txHash: string) => void;
  onClose: () => void;
}

export const QualificationFeeModal: React.FC<QualificationFeeModalProps> = ({
  application,
  onConfirmFeePayment,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  const [txHash, setTxHash] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Institutional fee collection deposit addresses per crypto
  const platformDepositWallets: Record<string, string> = {
    USDT: '0x89201f823901f820391820398102938102938102',
    BTC: 'bc1qfee20pctqualify829301928301928301928301',
    ETH: '0xFee9201823901823091823019283019283019283',
  };

  const depositAddress = platformDepositWallets[application.cryptoCurrency] || '0xPlatformFeeWallet1234567890';

  const handleCopy = () => {
    navigator.clipboard.writeText(depositAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleSubmitTx = (e: React.FormEvent) => {
    e.preventDefault();
    if (!txHash.trim() || txHash.length < 8) {
      setErrorMsg('Please enter a valid transaction hash (or click Simulate Test Payment).');
      return;
    }
    setIsSubmitting(true);
    setTimeout(() => {
      onConfirmFeePayment(application.id, txHash.trim());
      setIsSubmitting(false);
    }, 600);
  };

  const handleSimulatePayment = () => {
    const simHash = `0xfee_${Math.random().toString(36).substring(2, 12)}_${Date.now().toString(36)}`;
    setTxHash(simHash);
    setIsSubmitting(true);
    setTimeout(() => {
      onConfirmFeePayment(application.id, simHash);
      setIsSubmitting(false);
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-purple-500/30 rounded-2xl w-full max-w-xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden relative">
        {/* Top Glow Bar */}
        <div className="h-2 bg-gradient-to-r from-purple-500 via-indigo-500 to-emerald-500 w-full" />

        {/* Modal Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-purple-950/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-500/40 text-purple-300 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">
                Pay 20% Qualification Fee
              </h3>
              <p className="text-xs text-purple-300/80 font-mono">
                Loan Ref: <span className="text-white font-bold">{application.id}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-lg bg-slate-800/60 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs scrollbar-thin scrollbar-thumb-slate-800">
          {/* Fee Amount Banner */}
          <div className="bg-slate-950 rounded-xl p-4 border border-slate-800 grid grid-cols-2 gap-4 font-mono">
            <div>
              <span className="text-slate-400 block mb-1">Approved Loan Amount:</span>
              <span className="text-white font-bold text-sm">
                {formatUsd(application.amountUsd)}
              </span>
            </div>
            <div className="border-l border-slate-800 pl-4">
              <span className="text-purple-300 font-semibold block mb-1">
                20% Qualification Fee Due:
              </span>
              <span className="text-purple-200 font-black text-base">
                {formatUsd(application.qualificationFeeUsd)}
              </span>
              <span className="text-emerald-400 block text-[11px] font-bold mt-0.5">
                ≈ {formatCrypto(application.qualificationFeeCrypto, application.cryptoCurrency)}
              </span>
            </div>
          </div>

          {/* Deposit Address Box */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
              <span>Deposit {application.cryptoCurrency} Address ({application.walletNetwork})</span>
              <span className="text-purple-400 text-[10px]">Non-refundable Fee Wallet</span>
            </label>

            <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl p-3 font-mono text-xs">
              <input
                type="text"
                readOnly
                value={depositAddress}
                className="bg-transparent text-emerald-400 flex-1 focus:outline-none select-all text-ellipsis"
              />
              <button
                onClick={handleCopy}
                className="flex items-center gap-1 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors cursor-pointer shrink-0 font-sans"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400 font-bold">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-400" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* QR Code Representation */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 flex items-center justify-center gap-4">
            <div className="w-24 h-24 bg-white p-2 rounded-xl flex items-center justify-center shrink-0 shadow-md">
              <QrCode className="w-20 h-20 text-slate-950" />
            </div>
            <div className="space-y-1 text-slate-300 text-xs leading-relaxed">
              <p className="font-bold text-white">Scan QR with {application.cryptoCurrency} Wallet</p>
              <p className="text-[11px] text-slate-400">
                Send exactly <strong className="text-emerald-400">{formatCrypto(application.qualificationFeeCrypto, application.cryptoCurrency)}</strong> on the <strong className="text-white">{application.walletNetwork}</strong> network.
              </p>
              <p className="text-[10px] text-purple-300 font-mono">
                * Non-refundable fee required prior to loan disbursement.
              </p>
            </div>
          </div>

          {/* Submission Form */}
          <form onSubmit={handleSubmitTx} className="space-y-4 pt-2 border-t border-slate-800">
            {errorMsg && (
              <div className="bg-rose-500/10 border border-rose-500/30 rounded-lg p-3 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Transaction Hash / Payment Proof
              </label>
              <input
                type="text"
                placeholder="Paste transaction hash (0x... or txid)..."
                value={txHash}
                onChange={(e) => setTxHash(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-purple-500 transition-colors"
              />
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={handleSimulatePayment}
                disabled={isSubmitting}
                className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-4 py-2.5 bg-purple-950 hover:bg-purple-900 border border-purple-700/50 text-purple-200 rounded-xl font-bold text-xs transition-colors cursor-pointer"
              >
                <Zap className="w-4 h-4 text-purple-400" />
                <span>Simulate Instant Fee Payment</span>
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all cursor-pointer"
              >
                <span>{isSubmitting ? 'Verifying Payment...' : 'Submit Payment Proof'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
