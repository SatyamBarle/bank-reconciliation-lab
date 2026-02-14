console.log("🚀 BANK ROUTES LOADED");

import { Router } from 'express';
import BankReconciliationHandler from './bank-reconciliation.handler';
import multer from 'multer';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

// ================= UPLOAD =================
router.post(
  '/upload',
  upload.single('file'),
  BankReconciliationHandler.uploadBankStatement
);

// ================= LIST =================
router.get(
  '/transactions',
  BankReconciliationHandler.listBankTransactions
);

// ================= SUGGESTIONS =================
router.get(
  '/suggestions',
  BankReconciliationHandler.getReconciliationSuggestions
);

// ================= MATCH =================
router.patch(
  '/match',
  BankReconciliationHandler.matchBankTransaction
);

// ================= IGNORE =================
router.patch(
  '/ignore/:id',
  BankReconciliationHandler.ignoreBankTransaction
);

export default router;



