import { CryptoCurrency, CryptoRates, LoanCalculation, AmortizationRow } from '../types';

export const DEFAULT_CRYPTO_RATES: CryptoRates = {
  USDT: 1.0,
  BTC: 67450,
  ETH: 3480,
};

export const QUALIFICATION_FEE_PERCENT = 0.20; // 20% non-refundable fee

// Annual interest rate based on loan term and amount tier
export function calculateInterestRate(amountUsd: number, termYears: number): number {
  let baseRate = 7.5; // Base 7.5% APR
  if (amountUsd > 25000) {
    baseRate -= 1.0; // Volume discount
  } else if (amountUsd < 5000) {
    baseRate += 1.0;
  }

  if (termYears > 5) {
    baseRate += 0.8;
  }
  return Number(baseRate.toFixed(2));
}

export function calculateLoan(
  amountUsd: number,
  termYears: number,
  crypto: CryptoCurrency,
  rates: CryptoRates = DEFAULT_CRYPTO_RATES
): LoanCalculation {
  // Clamp boundaries according to specs
  const clampedAmount = Math.max(700, Math.min(50000, amountUsd));
  const clampedTerm = Math.max(1, Math.min(10, termYears));

  const annualRate = calculateInterestRate(clampedAmount, clampedTerm);
  const monthlyRate = annualRate / 100 / 12;
  const termMonths = clampedTerm * 12;

  let monthlyPaymentUsd = 0;
  if (monthlyRate > 0) {
    monthlyPaymentUsd =
      (clampedAmount * monthlyRate * Math.pow(1 + monthlyRate, termMonths)) /
      (Math.pow(1 + monthlyRate, termMonths) - 1);
  } else {
    monthlyPaymentUsd = clampedAmount / termMonths;
  }

  const totalRepaymentUsd = monthlyPaymentUsd * termMonths;
  const totalInterestUsd = totalRepaymentUsd - clampedAmount;
  const qualificationFeeUsd = clampedAmount * QUALIFICATION_FEE_PERCENT;

  const cryptoRate = rates[crypto] || 1;
  const amountInCrypto = clampedAmount / cryptoRate;
  const qualificationFeeCrypto = qualificationFeeUsd / cryptoRate;
  const monthlyPaymentCrypto = monthlyPaymentUsd / cryptoRate;

  return {
    loanAmountUsd: clampedAmount,
    termYears: clampedTerm,
    termMonths,
    annualRatePct: annualRate,
    monthlyPaymentUsd: Number(monthlyPaymentUsd.toFixed(2)),
    totalRepaymentUsd: Number(totalRepaymentUsd.toFixed(2)),
    totalInterestUsd: Number(totalInterestUsd.toFixed(2)),
    qualificationFeeUsd: Number(qualificationFeeUsd.toFixed(2)),
    cryptoCurrency: crypto,
    amountInCrypto: Number(amountInCrypto.toFixed(crypto === 'USDT' ? 2 : 6)),
    qualificationFeeCrypto: Number(qualificationFeeCrypto.toFixed(crypto === 'USDT' ? 2 : 6)),
    monthlyPaymentCrypto: Number(monthlyPaymentCrypto.toFixed(crypto === 'USDT' ? 2 : 6)),
  };
}

export function generateAmortizationSchedule(
  amountUsd: number,
  termYears: number,
  crypto: CryptoCurrency,
  rates: CryptoRates = DEFAULT_CRYPTO_RATES
): AmortizationRow[] {
  const calc = calculateLoan(amountUsd, termYears, crypto, rates);
  const monthlyRate = calc.annualRatePct / 100 / 12;
  const cryptoRate = rates[crypto] || 1;

  let balance = calc.loanAmountUsd;
  const schedule: AmortizationRow[] = [];

  for (let month = 1; month <= calc.termMonths; month++) {
    const interest = balance * monthlyRate;
    let principal = calc.monthlyPaymentUsd - interest;
    
    if (month === calc.termMonths || balance - principal < 0) {
      principal = balance;
    }
    balance = Math.max(0, balance - principal);

    schedule.push({
      month,
      paymentUsd: Number(calc.monthlyPaymentUsd.toFixed(2)),
      principalUsd: Number(principal.toFixed(2)),
      interestUsd: Number(interest.toFixed(2)),
      remainingBalanceUsd: Number(balance.toFixed(2)),
      paymentCrypto: Number((calc.monthlyPaymentUsd / cryptoRate).toFixed(crypto === 'USDT' ? 2 : 6)),
    });
  }

  return schedule;
}

export function formatUsd(val: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(val);
}

export function formatCrypto(val: number, crypto: CryptoCurrency): string {
  if (crypto === 'USDT') {
    return `${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDT`;
  }
  return `${val.toFixed(crypto === 'BTC' ? 5 : 4)} ${crypto}`;
}
