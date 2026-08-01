import React, { useState } from 'react';
import {
  HelpCircle,
  ChevronDown,
  ShieldAlert,
  Coins,
  DollarSign,
  Calendar,
  CheckCircle2,
  Building2,
  Lock,
} from 'lucide-react';

export const FAQSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: 'What are the loan limits and available terms?',
      a: 'We offer commercial crypto loans ranging from a minimum of $700 USD up to $50,000 USD maximum. Repayment terms are flexible from 1 to 10 years (12 to 120 months) with fixed annual interest rates based on business revenue and loan volume.',
    },
    {
      q: 'Why is a 20% non-refundable qualification fee required?',
      a: 'The 20% qualification fee covers decentralized liquidity pool provisioning, cross-chain smart contract escrow validation, and anti-fraud verification. Once your loan is approved by our risk assessment team, paying this fee triggers automatic disbursement of your total loan amount.',
    },
    {
      q: 'Which cryptocurrencies are supported for funding?',
      a: 'Loans can be requested and disbursed in USDT (Ethereum ERC-20, TRON TRC-20, or Solana SPL), Bitcoin (Native SegWit / Taproot or Lightning), and Ethereum (Mainnet or Layer-2s like Arbitrum & Optimism).',
    },
    {
      q: 'Who is eligible to apply for a loan?',
      a: 'Our portal is tailored specifically for small businesses, entrepreneurs, startups, e-commerce stores, and Web3 ventures. You will need to provide basic business registration details, estimated revenue, and a valid crypto wallet address.',
    },
    {
      q: 'What is the step-by-step loan approval process?',
      a: '1. Submit your loan application (Status: Pending).\n2. Admin team conducts risk assessment.\n3. Upon approval (Status: Awaiting Qualification Fee), you receive payment details for the 20% qualification fee.\n4. Submit fee payment proof (Status: Ready for Disbursement).\n5. Admin confirms fee receipt and releases funds directly to your wallet (Status: Disbursed).',
    },
    {
      q: 'Can I pay off my crypto loan early?',
      a: 'Yes, early repayment is supported with zero penalty fees. Monthly repayments can be made in USD equivalent or directly in your chosen crypto asset.',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto py-8 space-y-8">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl text-center space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/30">
          <HelpCircle className="w-6 h-6" />
        </div>
        <h2 className="text-2xl font-bold text-white">
          Crypto Loan Platform Guidelines & FAQ
        </h2>
        <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto">
          Clear, transparent answers regarding loan eligibility, supported crypto assets, and the 20% qualification fee requirement.
        </p>
      </div>

      {/* Key Policy Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
            <DollarSign className="w-4 h-4" />
            <span>$700 - $50,000 USD</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Flexible capital limits tailored for small business growth, equipment acquisition, and startup runway.
          </p>
        </div>

        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
            <Coins className="w-4 h-4" />
            <span>USDT, BTC & ETH</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Multi-chain crypto disbursement across Ethereum, Bitcoin Native, TRON, and Solana.
          </p>
        </div>

        <div className="bg-slate-900 p-5 rounded-2xl border border-purple-800/40 space-y-2">
          <div className="flex items-center gap-2 text-purple-300 font-bold text-sm">
            <ShieldAlert className="w-4 h-4 text-purple-400" />
            <span>20% Qualification Fee</span>
          </div>
          <p className="text-xs text-purple-200/80 leading-relaxed">
            Non-refundable fee payable after loan approval before final wallet fund release.
          </p>
        </div>
      </div>

      {/* Accordion FAQ */}
      <div className="space-y-3">
        {faqs.map((faq, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={idx}
              className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden transition-colors"
            >
              <button
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full p-5 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-800/50 transition-colors"
              >
                <span className="text-sm font-bold text-white flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  {faq.q}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 transition-transform ${
                    isOpen ? 'rotate-180 text-emerald-400' : ''
                  }`}
                />
              </button>

              {isOpen && (
                <div className="px-5 pb-5 pt-1 text-xs text-slate-300 leading-relaxed font-sans border-t border-slate-800/60 whitespace-pre-line">
                  {faq.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
