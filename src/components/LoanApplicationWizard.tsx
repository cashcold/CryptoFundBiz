import React, { useState } from 'react';
import {
  Building2,
  DollarSign,
  User,
  Wallet,
  ShieldAlert,
  CheckCircle2,
  ArrowRight,
  Info,
  Briefcase,
  AlertCircle,
  FileCheck2,
} from 'lucide-react';
import { BusinessType, CryptoCurrency, CryptoRates, LoanApplication } from '../types';
import { calculateLoan, formatUsd, formatCrypto } from '../utils/calculator';
import { api } from '../services/api';

interface LoanApplicationWizardProps {
  rates: CryptoRates;
  initialAmount?: number;
  initialTerm?: number;
  initialCrypto?: CryptoCurrency;
  onSubmitApplication: (app: LoanApplication) => void;
  onCancel: () => void;
}

export const LoanApplicationWizard: React.FC<LoanApplicationWizardProps> = ({
  rates,
  initialAmount = 15000,
  initialTerm = 3,
  initialCrypto = 'USDT',
  onSubmitApplication,
  onCancel,
}) => {
  // Form State
  const [businessName, setBusinessName] = useState('');
  const [businessType, setBusinessType] = useState<BusinessType>('Startup');
  const [registrationId, setRegistrationId] = useState('');
  const [yearsInOperation, setYearsInOperation] = useState<number>(2);
  const [annualRevenue, setAnnualRevenue] = useState<number>(120000);
  const [loanPurpose, setLoanPurpose] = useState('');

  const [applicantName, setApplicantName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('United States');

  const [amountUsd, setAmountUsd] = useState<number>(initialAmount);
  const [termYears, setTermYears] = useState<number>(initialTerm);
  const [cryptoCurrency, setCryptoCurrency] = useState<CryptoCurrency>(initialCrypto);
  const [cryptoWalletAddress, setCryptoWalletAddress] = useState('');
  const [walletNetwork, setWalletNetwork] = useState('USDT (ERC-20)');

  const [agreedFeePolicy, setAgreedFeePolicy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const calc = calculateLoan(amountUsd, termYears, cryptoCurrency, rates);

  // Network default updater
  const handleCryptoChange = (crypto: CryptoCurrency) => {
    setCryptoCurrency(crypto);
    if (crypto === 'USDT') setWalletNetwork('USDT (ERC-20)');
    else if (crypto === 'BTC') setWalletNetwork('Bitcoin Native');
    else if (crypto === 'ETH') setWalletNetwork('Ethereum Mainnet');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!businessName.trim()) {
      setErrorMsg('Please enter your business or startup name.');
      return;
    }
    if (!applicantName.trim() || !email.trim()) {
      setErrorMsg('Please provide your full applicant name and valid email.');
      return;
    }
    if (!cryptoWalletAddress.trim() || cryptoWalletAddress.length < 10) {
      setErrorMsg('Please enter a valid crypto receiving wallet address.');
      return;
    }
    if (amountUsd < 700 || amountUsd > 50000) {
      setErrorMsg('Loan amount must be between $700 USD and $50,000 USD.');
      return;
    }
    if (!agreedFeePolicy) {
      setErrorMsg('You must explicitly acknowledge the 20% non-refundable qualification fee requirement.');
      return;
    }

    try {
      setSubmitting(true);
      const newApp = await api.createLoan({
        businessName: businessName.trim(),
        businessType,
        registrationId: registrationId.trim(),
        yearsInOperation: Number(yearsInOperation),
        annualRevenue: Number(annualRevenue),
        loanPurpose: loanPurpose.trim(),
        applicantName: applicantName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        country,
        amountUsd,
        termYears,
        cryptoCurrency,
        cryptoWalletAddress: cryptoWalletAddress.trim(),
        walletNetwork,
      });

      onSubmitApplication(newApp);
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.error || 'Failed to submit loan application to server.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-6 space-y-8">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0">
            <FileCheck2 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              Business Crypto Loan Application
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Complete your profile for fast $700 - $50,000 USD crypto funding in USDT, BTC, or ETH.
            </p>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-4 text-rose-300 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Section 1: Business Profile */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-800 text-emerald-400 font-bold text-base">
            <Building2 className="w-5 h-5" />
            <span>1. Business & Entity Information</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Business / Entity Name <span className="text-emerald-400">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g., NovaTech Systems LLC"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Business Classification <span className="text-emerald-400">*</span>
              </label>
              <select
                value={businessType}
                onChange={(e) => setBusinessType(e.target.value as BusinessType)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors"
              >
                <option value="Startup">Startup</option>
                <option value="Small Business">Small Business</option>
                <option value="Entrepreneur">Entrepreneur / Solo Venture</option>
                <option value="Sole Proprietorship">Sole Proprietorship</option>
                <option value="E-Commerce">E-Commerce Brand</option>
                <option value="Tech Services">Tech / Web3 Services</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Tax ID / Business Registration Number
              </label>
              <input
                type="text"
                placeholder="e.g., US-EIN-9841239"
                value={registrationId}
                onChange={(e) => setRegistrationId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Years Operating
              </label>
              <input
                type="number"
                min={0}
                max={50}
                value={yearsInOperation}
                onChange={(e) => setYearsInOperation(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Estimated Annual Revenue (USD)
              </label>
              <input
                type="number"
                min={0}
                step={5000}
                value={annualRevenue}
                onChange={(e) => setAnnualRevenue(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Primary Purpose of Loan
              </label>
              <textarea
                rows={2}
                placeholder="Describe how the funds will be deployed (e.g. equipment upgrade, inventory, marketing, operational expansion)..."
                value={loanPurpose}
                onChange={(e) => setLoanPurpose(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Contact & Representative */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-800 text-emerald-400 font-bold text-base">
            <User className="w-5 h-5" />
            <span>2. Authorized Representative Contact</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Full Legal Name <span className="text-emerald-400">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Jane Doe"
                value={applicantName}
                onChange={(e) => setApplicantName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Email Address <span className="text-emerald-400">*</span>
              </label>
              <input
                type="email"
                required
                placeholder="jane@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Phone Number
              </label>
              <input
                type="text"
                placeholder="+1 (555) 000-0000"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Country
              </label>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Loan Parameters & Wallet Config */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-800 text-emerald-400 font-bold text-base">
            <Wallet className="w-5 h-5" />
            <span>3. Loan Parameters & Receiving Crypto Wallet</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Requested Loan Amount (USD $700–$50,000)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-3 text-slate-400 font-mono">$</span>
                <input
                  type="number"
                  min={700}
                  max={50000}
                  step={100}
                  value={amountUsd}
                  onChange={(e) => setAmountUsd(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-4 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Loan Term (1–10 Years)
              </label>
              <select
                value={termYears}
                onChange={(e) => setTermYears(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-emerald-500 transition-colors"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((y) => (
                  <option key={y} value={y}>
                    {y} {y === 1 ? 'Year' : 'Years'} ({y * 12} Months)
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Preferred Crypto Asset
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['USDT', 'BTC', 'ETH'] as CryptoCurrency[]).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => handleCryptoChange(c)}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      cryptoCurrency === c
                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Blockchain Network
              </label>
              <select
                value={walletNetwork}
                onChange={(e) => setWalletNetwork(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-emerald-500 transition-colors"
              >
                {cryptoCurrency === 'USDT' && (
                  <>
                    <option value="USDT (ERC-20)">Ethereum (ERC-20)</option>
                    <option value="USDT (TRC-20)">TRON (TRC-20)</option>
                    <option value="USDT (Solana)">Solana (SPL)</option>
                  </>
                )}
                {cryptoCurrency === 'BTC' && (
                  <>
                    <option value="Bitcoin Native">Bitcoin Mainnet (Native SegWit / Taproot)</option>
                    <option value="Lightning Network">Lightning Network</option>
                  </>
                )}
                {cryptoCurrency === 'ETH' && (
                  <>
                    <option value="Ethereum Mainnet">Ethereum Mainnet (ERC-20)</option>
                    <option value="Arbitrum One">Arbitrum One L2</option>
                    <option value="Optimism">Optimism L2</option>
                  </>
                )}
              </select>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center justify-between">
                <span>
                  Receiving Crypto Wallet Address <span className="text-emerald-400">*</span>
                </span>
                <span className="text-[11px] font-mono text-slate-500">Must match selected network</span>
              </label>
              <input
                type="text"
                required
                placeholder={`Enter your ${cryptoCurrency} wallet address...`}
                value={cryptoWalletAddress}
                onChange={(e) => setCryptoWalletAddress(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-emerald-400 font-mono focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Section 4: 20% Qualification Fee Acknowledgment & Summary */}
        <div className="bg-gradient-to-br from-purple-950/40 via-slate-900 to-slate-900 border border-purple-800/40 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
          <div className="flex items-center gap-2 pb-3 border-b border-purple-800/40 text-purple-300 font-bold text-base">
            <ShieldAlert className="w-5 h-5 text-purple-400" />
            <span>4. Mandatory Qualification Fee Acknowledgment (20%)</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
              <span className="text-slate-400 block mb-1">Approved Loan Amount:</span>
              <span className="text-white font-bold text-base">{formatUsd(calc.loanAmountUsd)}</span>
              <span className="text-slate-500 block text-[11px] mt-0.5">
                ≈ {formatCrypto(calc.amountInCrypto, cryptoCurrency)}
              </span>
            </div>

            <div className="bg-purple-950/60 p-4 rounded-xl border border-purple-800/60">
              <span className="text-purple-300 block mb-1 font-semibold">20% Qualification Fee:</span>
              <span className="text-purple-200 font-black text-base">{formatUsd(calc.qualificationFeeUsd)}</span>
              <span className="text-purple-300/80 block text-[11px] mt-0.5 font-bold">
                ≈ {formatCrypto(calc.qualificationFeeCrypto, cryptoCurrency)}
              </span>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
              <span className="text-slate-400 block mb-1">Estimated Monthly Repayment:</span>
              <span className="text-emerald-400 font-bold text-base">{formatUsd(calc.monthlyPaymentUsd)}/mo</span>
              <span className="text-slate-500 block text-[11px] mt-0.5">
                ≈ {formatCrypto(calc.monthlyPaymentCrypto, cryptoCurrency)}
              </span>
            </div>
          </div>

          <div className="bg-purple-900/20 border border-purple-700/30 rounded-xl p-4 space-y-3 text-xs text-purple-200">
            <div className="flex items-start gap-2.5">
              <Info className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-bold">How the Qualification Fee Works:</p>
                <ol className="list-decimal list-inside space-y-1 text-purple-200/80">
                  <li>Your loan application is reviewed by our admin team (Status: <strong>Pending</strong>).</li>
                  <li>Once approved (Status: <strong>Awaiting Qualification Fee</strong>), you will receive deposit instructions.</li>
                  <li>You must pay the non-refundable 20% qualification fee in <strong>{cryptoCurrency}</strong> ({formatCrypto(calc.qualificationFeeCrypto, cryptoCurrency)}).</li>
                  <li>Upon fee confirmation, full funds ({formatCrypto(calc.amountInCrypto, cryptoCurrency)}) will be released to your wallet.</li>
                </ol>
              </div>
            </div>

            <label className="flex items-start gap-3 pt-3 border-t border-purple-800/40 cursor-pointer">
              <input
                type="checkbox"
                checked={agreedFeePolicy}
                onChange={(e) => setAgreedFeePolicy(e.target.checked)}
                className="mt-1 w-4 h-4 rounded border-purple-700 text-emerald-500 focus:ring-emerald-500 bg-slate-950"
              />
              <span className="text-xs text-slate-200 font-medium leading-relaxed">
                I understand and explicitly agree that if my loan of{' '}
                <strong className="text-white">{formatUsd(calc.loanAmountUsd)}</strong> is approved, I am required to pay a non-refundable qualification fee equal to 20% ({formatUsd(calc.qualificationFeeUsd)} / {formatCrypto(calc.qualificationFeeCrypto, cryptoCurrency)}) before loan disbursement.
              </span>
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-3 bg-slate-950 hover:bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold border border-slate-800 transition-colors cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="flex items-center gap-2 px-8 py-3.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-black text-sm rounded-xl shadow-lg shadow-emerald-500/20 transition-all hover:scale-[1.02] cursor-pointer"
            >
              <span>Submit Loan Application</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
