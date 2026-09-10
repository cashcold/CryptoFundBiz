import axios from 'axios';
import { CryptoRates, LoanApplication, LoanStatus } from '../types';

// Trim any trailing slashes from the env variable. If empty, uses relative path (same origin)
const rawUrl = import.meta.env.VITE_API_URL || '';
const API_BASE_URL = rawUrl.replace(/\/+$/, ''); 

const client = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const api = {
  // Get live crypto rates
  getRates: async (): Promise<CryptoRates> => {
    const res = await client.get<CryptoRates>('/rates');
    return res.data;
  },

// Get all submitted loan applications
  getLoans: async (): Promise<LoanApplication[]> => {
    try {
      const res = await client.get('/loans');
      
      // Handle cases where data is wrapped (e.g., res.data.loans or res.data.data)
      const data = Array.isArray(res.data) 
        ? res.data 
        : res.data?.loans || res.data?.data || [];
        
      return data;
    } catch (error) {
      console.error('Error fetching loans:', error);
      return []; // Return empty array so React doesn't crash on .filter()
    }
  },

  // Get single loan application by ID
  getLoanById: async (id: string): Promise<LoanApplication> => {
    const res = await client.get<LoanApplication>(`/loans/${id}`);
    return res.data;
  },

  // Submit a new loan application to backend DB
  createLoan: async (data: {
    businessName: string;
    businessType: string;
    registrationId?: string;
    yearsInOperation: number;
    annualRevenue: number;
    loanPurpose?: string;
    applicantName: string;
    email: string;
    phone?: string;
    country?: string;
    amountUsd: number;
    termYears: number;
    cryptoCurrency: string;
    cryptoWalletAddress: string;
    walletNetwork?: string;
  }): Promise<LoanApplication> => {
    const res = await client.post<LoanApplication>('/loans', data);
    return res.data;
  },

  // Submit 20% qualification fee payment proof
  submitFeePayment: async (id: string, txHash: string): Promise<LoanApplication> => {
    const res = await client.post<LoanApplication>(`/loans/${id}/fee`, { txHash });
    return res.data;
  },

  // Admin PIN Login
  adminLogin: async (pin: string): Promise<{ success: boolean; token: string }> => {
    const res = await client.post<{ success: boolean; token: string }>('/admin/login', { pin });
    return res.data;
  },

  // Admin fetch all loans
  adminGetLoans: async (token: string): Promise<LoanApplication[]> => {
    const res = await client.get<LoanApplication[]>('/admin/loans', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return res.data;
  },

  // Admin update loan status and notes
  adminUpdateStatus: async (
    token: string,
    id: string,
    status: LoanStatus,
    notes?: string,
    rejectionReason?: string,
    disbursementTxHash?: string
  ): Promise<LoanApplication> => {
    const res = await client.put<LoanApplication>(
      `/admin/loans/${id}/status`,
      { status, notes, rejectionReason, disbursementTxHash },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return res.data;
  },
};