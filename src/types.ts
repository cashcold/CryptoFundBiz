export type LoanStatus =
  | 'Pending'
  | 'Approved'
  | 'Rejected'
  | 'Awaiting Qualification Fee'
  | 'Ready for Disbursement'
  | 'Disbursed';

export type CryptoCurrency = 'USDT' | 'BTC' | 'ETH';

export type BusinessType =
  | 'Startup'
  | 'Small Business'
  | 'Entrepreneur'
  | 'Sole Proprietorship'
  | 'E-Commerce'
  | 'Tech Services';

export interface CryptoRates {
  USDT: number; // USD per USDT
  BTC: number;  // USD per BTC
  ETH: number;  // USD per ETH
}

export interface LoanApplication {
  id: string; // e.g. LOAN-2026-892
  createdAt: string;
  businessName: string;
  businessType: BusinessType;
  registrationId: string;
  yearsInOperation: number;
  annualRevenue: number;
  loanPurpose: string;
  
  applicantName: string;
  email: string;
  phone: string;
  country: string;

  amountUsd: number; // 700 to 50000
  termYears: number; // 1 to 10
  interestRateAnnual: number; // e.g. 7.5%
  cryptoCurrency: CryptoCurrency;
  cryptoWalletAddress: string;
  walletNetwork: string;

  status: LoanStatus;
  
  // Fee breakdown (20% non-refundable)
  qualificationFeePct: number; // 20
  qualificationFeeUsd: number;
  qualificationFeeCrypto: number;
  feeTxHash?: string;
  feePaidAt?: string;

  // Disbursement
  disbursementTxHash?: string;
  disbursedAt?: string;
  
  rejectionReason?: string;
  adminNotes?: string;

  monthlyPaymentUsd: number;
  totalRepaymentUsd: number;
}

export interface LoanCalculation {
  loanAmountUsd: number;
  termYears: number;
  termMonths: number;
  annualRatePct: number;
  monthlyPaymentUsd: number;
  totalRepaymentUsd: number;
  totalInterestUsd: number;
  qualificationFeeUsd: number; // 20%
  cryptoCurrency: CryptoCurrency;
  amountInCrypto: number;
  qualificationFeeCrypto: number;
  monthlyPaymentCrypto: number;
}

export interface AmortizationRow {
  month: number;
  paymentUsd: number;
  principalUsd: number;
  interestUsd: number;
  remainingBalanceUsd: number;
  paymentCrypto: number;
}
