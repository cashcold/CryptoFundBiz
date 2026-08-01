import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { LoanCalculator } from './components/LoanCalculator';
import { LoanApplicationWizard } from './components/LoanApplicationWizard';
import { ApplicationTracker } from './components/ApplicationTracker';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminLoginModal } from './components/AdminLoginModal';
import { FAQSection } from './components/FAQSection';
import { CryptoCurrency, CryptoRates, LoanApplication, LoanStatus } from './types';
import { DEFAULT_CRYPTO_RATES } from './utils/calculator';
import { api } from './services/api';
import { ShieldAlert, CheckCircle2, Lock, UserCheck } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'calculator' | 'apply' | 'tracker' | 'admin' | 'faq'>(
    'calculator'
  );

  // Database-backed applications list
  const [applications, setApplications] = useState<LoanApplication[]>([]);
  const [rates, setRates] = useState<CryptoRates>(DEFAULT_CRYPTO_RATES);
  const [notification, setNotification] = useState<string | null>(null);

  // Admin Auth State
  const [adminToken, setAdminToken] = useState<string | null>(() => {
    return sessionStorage.getItem('admin_token');
  });
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);

  // Calculator Pre-fill parameters for Wizard
  const [wizardConfig, setWizardConfig] = useState<{
    amount: number;
    term: number;
    crypto: CryptoCurrency;
  }>({
    amount: 15000,
    term: 3,
    crypto: 'USDT',
  });

  // Toast banner helper
  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => {
      setNotification((curr) => (curr === msg ? null : curr));
    }, 4500);
  };

  // Load initial crypto rates from API
  const fetchRates = async () => {
    try {
      const liveRates = await api.getRates();
      setRates(liveRates);
    } catch (e) {
      console.error('Error fetching rates:', e);
    }
  };

  // Load applications from API
const fetchApplications = async () => {
  try {
    const data = await api.getLoans();
    setApplications(Array.isArray(data) ? data : []);
  } catch (e) {
    console.error('Error loading loan applications:', e);
    setApplications([]); // Fallback to empty array on failure
  }
};

  useEffect(() => {
    fetchRates();
    fetchApplications();
  }, []);

  const handleRefreshRates = async () => {
    await fetchRates();
    showNotification('Crypto market rates updated from backend live price feed!');
  };

  // Submit Application Handler
  const handleSubmitApplication = (newApp: LoanApplication) => {
    setApplications((prev) => [newApp, ...prev]);
    setActiveTab('tracker');
    showNotification(`Loan application ${newApp.id} submitted! Saved to database as Pending review.`);
  };

  // Confirm Fee Payment Handler
  const handleConfirmFeePayment = (appId: string, txHash: string) => {
    setApplications((prev) =>
      prev.map((app) => {
        if (app.id === appId) {
          return {
            ...app,
            status: 'Ready for Disbursement' as LoanStatus,
            feeTxHash: txHash,
            feePaidAt: new Date().toISOString(),
            adminNotes: `Qualification fee paid via Tx: ${txHash}. Queued for disbursement.`,
          };
        }
        return app;
      })
    );
    showNotification(`Qualification fee for ${appId} recorded! Status updated to Ready for Disbursement.`);
  };

  // Admin Status Update Callback
  const handleAdminUpdateStatus = (
    appId: string,
    newStatus: LoanStatus,
    notes?: string,
    rejectionReason?: string,
    disbursementTxHash?: string
  ) => {
    setApplications((prev) =>
      prev.map((app) => {
        if (app.id === appId) {
          return {
            ...app,
            status: newStatus,
            adminNotes: notes || app.adminNotes,
            rejectionReason: rejectionReason || app.rejectionReason,
            disbursementTxHash: disbursementTxHash || app.disbursementTxHash,
            disbursedAt: newStatus === 'Disbursed' ? new Date().toISOString() : app.disbursedAt,
          };
        }
        return app;
      })
    );
    showNotification(`Admin updated loan ${appId} status to "${newStatus}".`);
  };

  // Trigger Admin Portal
  const handleOpenAdminPortal = () => {
    if (adminToken) {
      setActiveTab('admin');
    } else {
      setIsAdminModalOpen(true);
    }
  };

  const handleAdminAuthSuccess = (token: string) => {
    setAdminToken(token);
    sessionStorage.setItem('admin_token', token);
    setIsAdminModalOpen(false);
    setActiveTab('admin');
    showNotification('Admin authenticated! Entered Admin Operations Center.');
  };

  const handleAdminLogout = () => {
    setAdminToken(null);
    sessionStorage.removeItem('admin_token');
    setActiveTab('calculator');
    showNotification('Admin logged out safely.');
  };

  // Handle CTA from Calculator
  const handleApplyWithConfig = (amount: number, term: number, crypto: CryptoCurrency) => {
    setWizardConfig({ amount, term, crypto });
    setActiveTab('apply');
  };

  const pendingCount = applications.filter((a) => a.status === 'Pending').length;
  const awaitingFeeCount = applications.filter((a) => a.status === 'Awaiting Qualification Fee').length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased selection:bg-emerald-500 selection:text-slate-950 flex flex-col">
      {/* Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        rates={rates}
        onRefreshRates={handleRefreshRates}
        pendingCount={pendingCount}
        awaitingFeeCount={awaitingFeeCount}
      />

      {/* Floating Notification Banner */}
      {notification && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 border border-emerald-500/40 text-emerald-300 px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 text-xs font-semibold animate-bounce-short">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* Admin Security Login Modal */}
      {isAdminModalOpen && (
        <AdminLoginModal
          onSuccess={handleAdminAuthSuccess}
          onClose={() => setIsAdminModalOpen(false)}
        />
      )}

      {/* Main View Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'calculator' && (
          <LoanCalculator rates={rates} onApplyWithConfig={handleApplyWithConfig} />
        )}

        {activeTab === 'apply' && (
          <LoanApplicationWizard
            rates={rates}
            initialAmount={wizardConfig.amount}
            initialTerm={wizardConfig.term}
            initialCrypto={wizardConfig.crypto}
            onSubmitApplication={handleSubmitApplication}
            onCancel={() => setActiveTab('calculator')}
          />
        )}

        {activeTab === 'tracker' && (
          <ApplicationTracker
            applications={applications}
            onConfirmFeePayment={handleConfirmFeePayment}
            onNewApplicationClick={() => setActiveTab('apply')}
          />
        )}

        {activeTab === 'admin' && adminToken ? (
          <AdminDashboard
            adminToken={adminToken}
            onLogout={handleAdminLogout}
            onUpdateStatus={handleAdminUpdateStatus}
          />
        ) : activeTab === 'admin' ? (
          <div className="py-12 text-center space-y-4 max-w-md mx-auto">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-white">Admin Authentication Required</h2>
            <p className="text-xs text-slate-400">
              The Admin Portal is restricted to authorized risk and loan management staff.
            </p>
            <button
              onClick={() => setIsAdminModalOpen(true)}
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg cursor-pointer"
            >
              Enter Admin Security Passcode
            </button>
          </div>
        ) : null}

        {activeTab === 'faq' && <FAQSection />}
      </main>

      {/* Footer */}
      <footer className="bg-slate-950 border-t border-slate-900 py-6 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-bold text-white">CryptoFundBiz Portal</span>
            <span>• Commercial Crypto Loans ($700 - $50,000 USD)</span>
          </div>

          <div className="flex items-center gap-4 text-slate-400 font-mono text-[11px]">
            <span>Supported: USDT | BTC | ETH</span>
            <span>•</span>
            <span className="text-purple-400">20% Qualification Fee Policy</span>
            <span>•</span>
            <button
              onClick={handleOpenAdminPortal}
              className="text-slate-400 hover:text-indigo-400 flex items-center gap-1 font-semibold cursor-pointer transition-colors"
            >
              <UserCheck className="w-3.5 h-3.5 text-indigo-400" />
              <span>{adminToken ? 'Admin Portal' : 'Staff Admin Access'}</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
