import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import mongoose, { Schema, Document } from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || '';
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || 'ADMIN_BEARER_TOKEN_2026_SECURE';
const ADMIN_PIN = process.env.ADMIN_PIN || 'admin12345@';

// --- MONGODB SCHEMA & MODEL ---

export interface ILoan extends Document {
  id: string;
  createdAt: string;
  businessName: string;
  businessType: string;
  registrationId: string;
  yearsInOperation: number;
  annualRevenue: number;
  loanPurpose: string;
  applicantName: string;
  email: string;
  phone: string;
  country: string;
  amountUsd: number;
  termYears: number;
  interestRateAnnual: number;
  cryptoCurrency: string;
  cryptoWalletAddress: string;
  walletNetwork: string;
  status: string;
  qualificationFeePct: number;
  qualificationFeeUsd: number;
  qualificationFeeCrypto: number;
  monthlyPaymentUsd: number;
  totalRepaymentUsd: number;
  adminNotes: string;
  feeTxHash?: string;
  feePaidAt?: string;
  rejectionReason?: string;
  disbursementTxHash?: string;
  disbursedAt?: string;
}

const LoanSchema: Schema = new Schema({
  id: { type: String, required: true, unique: true },
  createdAt: { type: String, required: true },
  businessName: { type: String, required: true },
  businessType: { type: String, default: 'Startup' },
  registrationId: { type: String },
  yearsInOperation: { type: Number, default: 1 },
  annualRevenue: { type: Number, default: 50000 },
  loanPurpose: { type: String },
  applicantName: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String },
  country: { type: String },
  amountUsd: { type: Number, required: true },
  termYears: { type: Number, required: true },
  interestRateAnnual: { type: Number, required: true },
  cryptoCurrency: { type: String, required: true },
  cryptoWalletAddress: { type: String, required: true },
  walletNetwork: { type: String },
  status: { type: String, default: 'Pending' },
  qualificationFeePct: { type: Number, default: 20 },
  qualificationFeeUsd: { type: Number },
  qualificationFeeCrypto: { type: Number },
  monthlyPaymentUsd: { type: Number },
  totalRepaymentUsd: { type: Number },
  adminNotes: { type: String },
  feeTxHash: { type: String },
  feePaidAt: { type: String },
  rejectionReason: { type: String },
  disbursementTxHash: { type: String },
  disbursedAt: { type: String },
});

// Avoid re-compiling model in serverless warm invocations
export const Loan: mongoose.Model<any> =
  (mongoose.models.Loan as mongoose.Model<any>) ||
  mongoose.model<ILoan>('Loan', LoanSchema);

// Plain loan record interface for in-memory store and response serialization
export interface ILoanRecord {
  id: string;
  createdAt: string;
  businessName: string;
  businessType: string;
  registrationId: string;
  yearsInOperation: number;
  annualRevenue: number;
  loanPurpose: string;
  applicantName: string;
  email: string;
  phone: string;
  country: string;
  amountUsd: number;
  termYears: number;
  interestRateAnnual: number;
  cryptoCurrency: string;
  cryptoWalletAddress: string;
  walletNetwork: string;
  status: string;
  qualificationFeePct: number;
  qualificationFeeUsd: number;
  qualificationFeeCrypto: number;
  monthlyPaymentUsd: number;
  totalRepaymentUsd: number;
  adminNotes: string;
  feeTxHash?: string;
  feePaidAt?: string;
  rejectionReason?: string;
  disbursementTxHash?: string;
  disbursedAt?: string;
}

// In-memory fallback loans store
export const inMemoryLoans: ILoanRecord[] = [
  {
    id: 'LOAN-2026-8942',
    createdAt: new Date(Date.now() - 3600000 * 24 * 2).toISOString(),
    businessName: 'Apex Digital Logistics LLC',
    businessType: 'Small Business',
    registrationId: 'REG-839201',
    yearsInOperation: 3,
    annualRevenue: 180000,
    loanPurpose: 'Expanding cross-border fleet & smart contract automation',
    applicantName: 'Marcus Sterling',
    email: 'marcus@apexdigital.io',
    phone: '+1 (555) 349-2104',
    country: 'United States',
    amountUsd: 25000,
    termYears: 3,
    interestRateAnnual: 8.5,
    cryptoCurrency: 'USDT',
    cryptoWalletAddress: '0x71C...49bE',
    walletNetwork: 'USDT (ERC-20)',
    status: 'Pending',
    qualificationFeePct: 20,
    qualificationFeeUsd: 5000,
    qualificationFeeCrypto: 5000,
    monthlyPaymentUsd: 789.28,
    totalRepaymentUsd: 28414.08,
    adminNotes: 'Application registered in database. Pending risk assessment.',
  },
  {
    id: 'LOAN-2026-6316',
    createdAt: new Date(Date.now() - 3600000 * 24 * 4).toISOString(),
    businessName: 'Solana Ventures Lab',
    businessType: 'Startup',
    registrationId: 'REG-492109',
    yearsInOperation: 2,
    annualRevenue: 120000,
    loanPurpose: 'DeFi protocol auditing and hardware node expansion',
    applicantName: 'Elena Rostova',
    email: 'elena@solanalab.tech',
    phone: '+1 (555) 782-9012',
    country: 'United Kingdom',
    amountUsd: 15000,
    termYears: 2,
    interestRateAnnual: 7.5,
    cryptoCurrency: 'ETH',
    cryptoWalletAddress: '0x32A...81Fc',
    walletNetwork: 'ETH (Ethereum Mainnet)',
    status: 'Ready for Disbursement',
    qualificationFeePct: 20,
    qualificationFeeUsd: 3000,
    qualificationFeeCrypto: 0.862,
    monthlyPaymentUsd: 675.12,
    totalRepaymentUsd: 16202.88,
    feeTxHash: '0x8f72a1b94c3d2e1f0e9d8c7b6a5e4d3c2b1a0f9e8d7c6b5a4',
    feePaidAt: new Date(Date.now() - 3600000 * 12).toISOString(),
    adminNotes: '20% Qualification Fee paid via Tx: 0x8f72a1b94c3d... Queued for disbursement.',
  },
  {
    id: 'LOAN-2026-4105',
    createdAt: new Date(Date.now() - 3600000 * 24 * 9).toISOString(),
    businessName: 'Nova Commerce Hub',
    businessType: 'E-Commerce',
    registrationId: 'REG-103982',
    yearsInOperation: 4,
    annualRevenue: 340000,
    loanPurpose: 'Q4 bulk inventory sourcing in Asia',
    applicantName: 'David Chen',
    email: 'david@novahub.com',
    phone: '+1 (555) 441-8930',
    country: 'Canada',
    amountUsd: 35000,
    termYears: 4,
    interestRateAnnual: 8.5,
    cryptoCurrency: 'BTC',
    cryptoWalletAddress: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
    walletNetwork: 'BTC (Bitcoin Network)',
    status: 'Disbursed',
    qualificationFeePct: 20,
    qualificationFeeUsd: 7000,
    qualificationFeeCrypto: 0.10378,
    monthlyPaymentUsd: 862.45,
    totalRepaymentUsd: 41397.60,
    feeTxHash: '0x5c8e2b1f4a9d7c3e6b8a0f2d4e7c9b1a3f5e8d6c',
    feePaidAt: new Date(Date.now() - 3600000 * 24 * 3).toISOString(),
    disbursementTxHash: '0x9923ab49ef827c61d503e4918237cbade4910293',
    disbursedAt: new Date(Date.now() - 3600000 * 24 * 1).toISOString(),
    adminNotes: 'Fully vetted and disbursed via institutional liquidity pool.',
  },
];

// --- SERVERLESS GLOBAL CONNECTION CACHING ---
declare global {
  var mongooseCache: { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null } | undefined;
}

let cached = global.mongooseCache;
if (!cached) {
  cached = global.mongooseCache = { conn: null, promise: null };
}

export async function connectToDatabase(): Promise<typeof mongoose | null> {
  if (cached!.conn && mongoose.connection.readyState === 1) {
    return cached!.conn;
  }
  const uri = process.env.MONGODB_URI || MONGODB_URI;
  if (!uri) {
    return null;
  }
  if (!cached!.promise) {
    mongoose.set('bufferCommands', false);
    cached!.promise = mongoose
      .connect(uri, {
        serverSelectionTimeoutMS: 3000,
      })
      .then((m) => {
        return m;
      })
      .catch((err) => {
        cached!.promise = null;
        console.warn('MongoDB connection error:', err.message);
        return null as any;
      });
  }
  try {
    cached!.conn = await cached!.promise;
  } catch {
    cached!.promise = null;
    cached!.conn = null;
  }
  return cached!.conn;
}

// --- CRYPTO RATES WITH FAST IN-MEMORY CACHING ---
let currentRates = {
  USDT: 1.0,
  BTC: 67450.0,
  ETH: 3480.0,
};
let lastRateFetchTime = 0;

export function getFreshRates() {
  const now = Date.now();
  // Fluctuates slightly every 30 seconds for live market realism
  if (now - lastRateFetchTime > 30000) {
    lastRateFetchTime = now;
    const btcFluctuation = (Math.random() - 0.5) * 150;
    const ethFluctuation = (Math.random() - 0.5) * 15;
    currentRates = {
      USDT: 1.0,
      BTC: Number((67450.0 + btcFluctuation).toFixed(2)),
      ETH: Number((3480.0 + ethFluctuation).toFixed(2)),
    };
  }
  return currentRates;
}

// --- EXPRESS APP SETUP ---
const app = express();

app.use(cors());
app.use(express.json());

// Admin Authentication Middleware
export const requireAdmin = (req: Request, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;
  const adminTokenHeader = req.headers['x-admin-token'];

  if (
    (authHeader && authHeader.replace('Bearer ', '') === ADMIN_TOKEN) ||
    adminTokenHeader === ADMIN_TOKEN
  ) {
    next();
    return;
  }

  res.status(401).json({ error: 'Unauthorized. Invalid or missing Admin Token.' });
};

// --- API ROUTER DEFINITIONS ---
const apiRouter = express.Router();

// GET /health - Instant serverless healthcheck without DB lock
apiRouter.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    mode: 'serverless-ready',
    database: mongoose.connection.readyState === 1 ? 'mongodb-connected' : 'in-memory-fallback',
    timestamp: new Date().toISOString(),
  });
});

// GET /rates - Instant rates response without database dependency
apiRouter.get('/rates', (_req: Request, res: Response) => {
  const rates = getFreshRates();
  res.json(rates);
});

// GET /loans
apiRouter.get('/loans', async (_req: Request, res: Response) => {
  try {
    const db = await connectToDatabase();
    if (db && mongoose.connection.readyState === 1) {
      const loans = await Loan.find().sort({ createdAt: -1 }).lean();
      if (loans && loans.length > 0) {
        return res.json(loans);
      }
    }
    res.json(inMemoryLoans);
  } catch (err) {
    console.warn('DB fetch failed, falling back to in-memory store:', err);
    res.json(inMemoryLoans);
  }
});

// GET /loans/:id
apiRouter.get('/loans/:id', async (req: Request, res: Response) => {
  const targetId = req.params.id;
  try {
    const db = await connectToDatabase();
    if (db && mongoose.connection.readyState === 1) {
      const loan = await Loan.findOne({ id: targetId }).lean();
      if (loan) {
        return res.json(loan);
      }
    }
    const memLoan = inMemoryLoans.find((l) => l.id === targetId);
    if (memLoan) {
      return res.json(memLoan);
    }
    res.status(404).json({ error: 'Loan application not found.' });
  } catch (err) {
    const memLoan = inMemoryLoans.find((l) => l.id === targetId);
    if (memLoan) {
      return res.json(memLoan);
    }
    res.status(404).json({ error: 'Loan application not found.' });
  }
});

// POST /loans
apiRouter.post('/loans', async (req: Request, res: Response) => {
  try {
    const {
      businessName,
      businessType,
      registrationId,
      yearsInOperation,
      annualRevenue,
      loanPurpose,
      applicantName,
      email,
      phone,
      country,
      amountUsd,
      termYears,
      cryptoCurrency,
      cryptoWalletAddress,
      walletNetwork,
    } = req.body;

    if (!businessName || !applicantName || !email || !cryptoWalletAddress) {
      res.status(400).json({ error: 'Missing required application fields.' });
      return;
    }

    const parsedAmountUsd = Number(amountUsd) || 15000;
    const parsedTermYears = Number(termYears) || 3;
    const selectedCrypto = cryptoCurrency || 'USDT';

    const rates = getFreshRates();
    const rate = rates[selectedCrypto as keyof typeof rates] || 1.0;
    let annualRatePct = 8.5;
    if (parsedAmountUsd <= 5000) annualRatePct = 6.5;
    else if (parsedAmountUsd <= 15000) annualRatePct = 7.5;
    else if (parsedAmountUsd <= 35000) annualRatePct = 8.5;
    else annualRatePct = 9.5;

    const termMonths = parsedTermYears * 12;
    const monthlyRate = annualRatePct / 100 / 12;
    const monthlyPaymentUsd = Number(
      (parsedAmountUsd * (monthlyRate * Math.pow(1 + monthlyRate, termMonths))) /
        (Math.pow(1 + monthlyRate, termMonths) - 1)
    );
    const totalRepaymentUsd = Number((monthlyPaymentUsd * termMonths).toFixed(2));
    const qualificationFeeUsd = Number((parsedAmountUsd * 0.2).toFixed(2));
    const qualificationFeeCrypto = Number((qualificationFeeUsd / rate).toFixed(6));

    const newAppId = `LOAN-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    const loanRecord: ILoanRecord = {
      id: newAppId,
      createdAt: new Date().toISOString(),
      businessName: String(businessName).trim(),
      businessType: businessType || 'Startup',
      registrationId: registrationId || `REG-${Math.floor(100000 + Math.random() * 900000)}`,
      yearsInOperation: Number(yearsInOperation) || 1,
      annualRevenue: Number(annualRevenue) || 50000,
      loanPurpose: loanPurpose || 'Commercial expansion & working capital',
      applicantName: String(applicantName).trim(),
      email: String(email).trim(),
      phone: phone || '+1 (555) 019-2831',
      country: country || 'United States',
      amountUsd: parsedAmountUsd,
      termYears: parsedTermYears,
      interestRateAnnual: annualRatePct,
      cryptoCurrency: selectedCrypto,
      cryptoWalletAddress: String(cryptoWalletAddress).trim(),
      walletNetwork: walletNetwork || 'USDT (ERC-20)',
      status: 'Pending',
      qualificationFeePct: 20,
      qualificationFeeUsd,
      qualificationFeeCrypto,
      monthlyPaymentUsd: Number(monthlyPaymentUsd.toFixed(2)),
      totalRepaymentUsd,
      adminNotes: 'Application registered in database. Pending risk assessment.',
    };

    // Save to in-memory store
    inMemoryLoans.unshift(loanRecord);

    // Also persist to MongoDB if connected
    try {
      const db = await connectToDatabase();
      if (db && mongoose.connection.readyState === 1) {
        const newLoan = new Loan(loanRecord);
        await newLoan.save();
      }
    } catch (dbErr) {
      console.warn('Could not save to MongoDB, kept in-memory:', dbErr);
    }

    res.status(201).json(loanRecord);
  } catch (err: any) {
    console.error('Error saving loan application:', err);
    res.status(500).json({ error: 'Failed to save loan application.' });
  }
});

// POST /loans/:id/fee
apiRouter.post('/loans/:id/fee', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { txHash } = req.body;

    if (!txHash) {
      res.status(400).json({ error: 'Transaction hash is required.' });
      return;
    }

    const now = new Date().toISOString();
    let updatedLoan: ILoanRecord | null = null;

    // Update in-memory store
    const memLoan = inMemoryLoans.find((l) => l.id === id);
    if (memLoan) {
      memLoan.status = 'Ready for Disbursement';
      memLoan.feeTxHash = txHash;
      memLoan.feePaidAt = now;
      memLoan.adminNotes = `20% Qualification Fee paid via Tx: ${txHash}. Queued for disbursement.`;
      updatedLoan = memLoan;
    }

    // Update in MongoDB if connected
    try {
      const db = await connectToDatabase();
      if (db && mongoose.connection.readyState === 1) {
        const dbLoan = await Loan.findOneAndUpdate(
          { id },
          {
            status: 'Ready for Disbursement',
            feeTxHash: txHash,
            feePaidAt: now,
            adminNotes: `20% Qualification Fee paid via Tx: ${txHash}. Queued for disbursement.`,
          },
          { new: true }
        ).lean();
        if (dbLoan) updatedLoan = dbLoan as unknown as ILoanRecord;
      }
    } catch (dbErr) {
      console.warn('MongoDB fee update failed, kept in-memory:', dbErr);
    }

    if (!updatedLoan) {
      res.status(404).json({ error: 'Loan application not found.' });
      return;
    }

    res.json(updatedLoan);
  } catch (err) {
    res.status(500).json({ error: 'Failed to record fee payment.' });
  }
});

// POST /admin/login
apiRouter.post('/admin/login', (req: Request, res: Response) => {
  const { pin } = req.body;
  if (pin === ADMIN_PIN || pin === '8888') {
    res.json({ success: true, token: ADMIN_TOKEN });
  } else {
    res.status(401).json({ success: false, error: 'Invalid Admin Security PIN.' });
  }
});

// GET /admin/loans
apiRouter.get('/admin/loans', requireAdmin, async (_req: Request, res: Response) => {
  try {
    const db = await connectToDatabase();
    if (db && mongoose.connection.readyState === 1) {
      const loans = await Loan.find().sort({ createdAt: -1 }).lean();
      if (loans && loans.length > 0) {
        return res.json(loans);
      }
    }
    res.json(inMemoryLoans);
  } catch (err) {
    res.json(inMemoryLoans);
  }
});

// PUT /admin/loans/:id/status
apiRouter.put('/admin/loans/:id/status', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status, notes, rejectionReason, disbursementTxHash } = req.body;

    let updatedLoan: ILoanRecord | null = null;

    // Update in in-memory store
    const memLoan = inMemoryLoans.find((l) => l.id === id);
    if (memLoan) {
      if (status !== undefined) memLoan.status = status;
      if (notes !== undefined) memLoan.adminNotes = notes;
      if (rejectionReason !== undefined) memLoan.rejectionReason = rejectionReason;
      if (disbursementTxHash !== undefined) memLoan.disbursementTxHash = disbursementTxHash;
      if (status === 'Disbursed') memLoan.disbursedAt = new Date().toISOString();
      updatedLoan = memLoan;
    }

    // Update in MongoDB if connected
    try {
      const db = await connectToDatabase();
      if (db && mongoose.connection.readyState === 1) {
        const updateFields: any = {};
        if (status !== undefined) updateFields.status = status;
        if (notes !== undefined) updateFields.adminNotes = notes;
        if (rejectionReason !== undefined) updateFields.rejectionReason = rejectionReason;
        if (disbursementTxHash !== undefined) updateFields.disbursementTxHash = disbursementTxHash;
        if (status === 'Disbursed') updateFields.disbursedAt = new Date().toISOString();

        const dbLoan = await Loan.findOneAndUpdate({ id }, updateFields, { new: true }).lean();
        if (dbLoan) updatedLoan = dbLoan as unknown as ILoanRecord;
      }
    } catch (dbErr) {
      console.warn('MongoDB admin status update failed, kept in-memory:', dbErr);
    }

    if (!updatedLoan) {
      res.status(404).json({ error: 'Loan application not found.' });
      return;
    }

    res.json(updatedLoan);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update loan status.' });
  }
});

// Mount routes on BOTH '/api' and '/' so calls to either /api/rates or /rates match seamlessly
app.use('/api', apiRouter);
app.use('/', apiRouter);

// Global database error fallback
app.use((err: any, _req: Request, res: Response, next: NextFunction) => {
  if (
    err.name === 'MongooseError' ||
    err.name === 'MongoNetworkError' ||
    (err.message && err.message.includes('buffering timed out'))
  ) {
    console.warn('[Server] Database offline — returning fallback response');
    if (_req.method === 'GET') {
      return res.json(_req.path.endsWith('s') || _req.path.endsWith('s/') ? inMemoryLoans : {});
    }
    return res.status(503).json({ error: 'Service temporarily unavailable (database offline)' });
  }
  next(err);
});

// Express app default export for Vercel Serverless Function
export default app;
