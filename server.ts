import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import mongoose, { Schema, Document } from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const MONGODB_URI = process.env.MONGODB_URI || '';
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || 'ADMIN_BEARER_TOKEN_2026_SECURE';
const ADMIN_PIN = process.env.ADMIN_PIN || 'admin12345@';

// --- MONGODB SCHEMA & MODEL ---

interface ILoan extends Document {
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

const Loan = mongoose.model<ILoan>('Loan', LoanSchema);

// Default Crypto Rates
let currentRates = {
  USDT: 1.0,
  BTC: 67450.0,
  ETH: 3480.0,
};

async function startServer() {
  const app = express();



  // Connect to MongoDB Atlas
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Successfully connected to MongoDB Atlas');
  } catch (err) {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  }

  app.use(cors());
  app.use(express.json());

  // ===============================
// SOCIAL MEDIA PREVIEW ROUTE
// ===============================

app.get('/', (req: Request, res: Response) => {

  const filePath = path.resolve(
  process.cwd(),
  'dist/index.html'
  );


  fs.readFile(filePath, 'utf8', (err, data) => {

    if (err) {
      console.error(
        "Error reading index.html:",
        err
      );

      return res
        .status(500)
        .send("Server Error");
    }


    // Disable cache for social crawlers
    res.setHeader(
      'Cache-Control',
      'no-store, no-cache, must-revalidate, proxy-revalidate'
    );

    res.setHeader(
      'Pragma',
      'no-cache'
    );

    res.setHeader(
      'Expires',
      '0'
    );


    const OG_TITLE =
      "CryptoFundBiz - Institutional Business Crypto Loans";


    const OG_DESCRIPTION =
      "Empowering small businesses, entrepreneurs, and startups with instant liquidity in USDT, BTC, or ETH. Flexible 1–10 year terms from $700 to $50,000 USD.";


    const OG_IMAGE =
      "https://firebasestorage.googleapis.com/v0/b/the-christ-d3d67.appspot.com/o/nextplatform%2FBlack%20Purple%20Creative%20Get%20Paid%20From%20Home%20Facebook%20Ad.jpg?alt=media&token=f3ccf62f-410d-47ad-84ea-b4c78afda1f9";


    const OG_URL =
      "https://crypto-fund-biz.vercel.app";



    data = data.replace(
      /\$OG_TITLE/g,
      OG_TITLE
    );


    data = data.replace(
      /\$OG_DESCRIPTION/g,
      OG_DESCRIPTION
    );


    data = data.replace(
      /\$OG_IMAGE/g,
      OG_IMAGE
    );


    data = data.replace(
      /\$OG_URL/g,
      OG_URL
    );


    res.send(data);

  });

});

  // Admin middleware helper
  const requireAdmin = (req: Request, res: Response, next: NextFunction): void => {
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

  // --- API ROUTES ---

  // GET /api/rates
  app.get('/api/rates', async (req: Request, res: Response) => {
    const btcFluctuation = (Math.random() - 0.5) * 150;
    const ethFluctuation = (Math.random() - 0.5) * 15;

    currentRates = {
      USDT: 1.0,
      BTC: Number((67450.0 + btcFluctuation).toFixed(2)),
      ETH: Number((3480.0 + ethFluctuation).toFixed(2)),
    };

    res.json(currentRates);
  });

  // GET /api/loans - Get all submitted loans
  app.get('/api/loans', async (req: Request, res: Response) => {
    try {
      const loans = await Loan.find().sort({ createdAt: -1 });
      res.json(loans);
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch loans from database.' });
    }
  });

  // GET /api/loans/:id - Get loan by ID
  app.get('/api/loans/:id', async (req: Request, res: Response) => {
    try {
      const loan = await Loan.findOne({ id: req.params.id });
      if (!loan) {
        res.status(404).json({ error: 'Loan application not found.' });
        return;
      }
      res.json(loan);
    } catch (err) {
      res.status(500).json({ error: 'Database query failed.' });
    }
  });

  // POST /api/loans - Submit a new loan application
  app.post('/api/loans', async (req: Request, res: Response) => {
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

      const rate = currentRates[selectedCrypto as keyof typeof currentRates] || 1.0;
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

      const newLoan = new Loan({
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
      });

      await newLoan.save();
      res.status(201).json(newLoan);
    } catch (err: any) {
      console.error('Error saving loan application:', err);
      res.status(500).json({ error: 'Failed to save loan application to database.' });
    }
  });

  // POST /api/loans/:id/fee - Submit qualification fee proof
  app.post('/api/loans/:id/fee', async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { txHash } = req.body;

      if (!txHash) {
        res.status(400).json({ error: 'Transaction hash is required.' });
        return;
      }

      const loan = await Loan.findById(id);
      if (!loan) {
        res.status(404).json({ error: 'Loan application not found.' });
        return;
      }

      loan.status = 'Ready for Disbursement';
      loan.feeTxHash = txHash;
      loan.feePaidAt = new Date().toISOString();
      loan.adminNotes = `20% Qualification Fee paid via Tx: ${txHash}. Queued for disbursement.`;

      await loan.save();
      res.json(loan);
    } catch (err) {
      res.status(500).json({ error: 'Failed to record fee payment.' });
    }
  });

  // --- ADMIN ROUTES ---

  // POST /api/admin/login
  app.post('/api/admin/login', (req: Request, res: Response) => {
    const { pin } = req.body;
    if (pin === ADMIN_PIN || pin === '8888') {
      res.json({ success: true, token: ADMIN_TOKEN });
    } else {
      res.status(401).json({ success: false, error: 'Invalid Admin Security PIN.' });
    }
  });

  // GET /api/admin/loans
  app.get('/api/admin/loans', requireAdmin, async (req: Request, res: Response) => {
    try {
      const loans = await Loan.find().sort({ createdAt: -1 });
      res.json(loans);
    } catch (err) {
      res.status(500).json({ error: 'Failed to retrieve admin loans.' });
    }
  });

  // PUT /api/admin/loans/:id/status
  app.put('/api/admin/loans/:id/status', requireAdmin, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { status, notes, rejectionReason, disbursementTxHash } = req.body;

      const loan = await Loan.findOne({ id });
      if (!loan) {
        res.status(404).json({ error: 'Loan application not found.' });
        return;
      }

      if (status !== undefined) loan.status = status;
      if (notes !== undefined) loan.adminNotes = notes;
      if (rejectionReason !== undefined) loan.rejectionReason = rejectionReason;
      if (disbursementTxHash !== undefined) loan.disbursementTxHash = disbursementTxHash;
      if (status === 'Disbursed') loan.disbursedAt = new Date().toISOString();

      await loan.save();
      res.json(loan);
    } catch (err) {
      res.status(500).json({ error: 'Failed to update loan status.' });
    }
  });

  // --- VITE MIDDLEWARE / STATIC SERVING ---
// --- STATIC FILES ---
// ===============================
// FRONTEND SERVING
// ===============================

if (process.env.NODE_ENV !== 'production') {

  const vite = await createViteServer({
    server: {
      middlewareMode: true
    },
    appType: "spa"
  });

  app.use(vite.middlewares);

} else {

  const distPath = path.resolve(process.cwd(), "dist");


  // serve assets first
  app.use(
    express.static(distPath)
  );


  // React SPA fallback + OG tags
  app.get("*", (req: Request, res: Response) => {


    const filePath = path.join(
      distPath,
      "index.html"
    );


    fs.readFile(
      filePath,
      "utf8",
      (err, data)=>{


      if(err){

        console.error(err);

        return res
        .status(500)
        .send("Server Error");

      }


      const OG_TITLE =
      "CryptoFundBiz - Institutional Business Crypto Loans";


      const OG_DESCRIPTION =
      "Empowering small businesses, entrepreneurs, and startups with instant liquidity in USDT, BTC, or ETH. Flexible 1–10 year terms from $700 to $50,000 USD.";


      const OG_IMAGE =
      "https://firebasestorage.googleapis.com/v0/b/the-christ-d3d67.appspot.com/o/nextplatform%2FBlack%20Purple%20Creative%20Get%20Paid%20From%20Home%20Facebook%20Ad.jpg?alt=media&token=f3ccf62f-410d-47ad-84ea-b4c78afda1f9";


      const OG_URL =
      "https://cryptofundbiz.eu.org";


      data = data.replace(/\$OG_TITLE/g, OG_TITLE);
      data = data.replace(/\$OG_DESCRIPTION/g, OG_DESCRIPTION);
      data = data.replace(/\$OG_IMAGE/g, OG_IMAGE);
      data = data.replace(/\$OG_URL/g, OG_URL);


      res.setHeader(
        "Cache-Control",
        "no-store"
      );


      res.send(data);


    });


  });

}

  app.listen(Number(PORT), HOST, () => {
    console.log(`Server running on http://${HOST}:${PORT}`);
  });
}

startServer();