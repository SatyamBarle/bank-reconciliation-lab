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



/*
///// PREV CODE /////
import { Router } from 'express';
import multer from 'multer';

import BankReconciliationHandler from './bank-reconciliation.handler';

const router = Router();

// ======================================================
// MULTER (memory storage for CSV uploads)
// ======================================================

const upload = multer({
  storage: multer.memoryStorage(),
});

// ======================================================
// 7.1 UPLOAD BANK STATEMENT
// ======================================================

router.post(
  '/upload',
  upload.single('file'),
  BankReconciliationHandler.uploadBankStatement
);

// ======================================================
// 7.2 LIST TRANSACTIONS
// ======================================================

router.get(
  '/transactions',
  BankReconciliationHandler.listBankTransactions
);

// ======================================================
// 7.3 SUGGESTIONS
// ======================================================

router.get(
  '/suggestions',
  BankReconciliationHandler.getReconciliationSuggestions
);

// ======================================================
// MATCH TRANSACTION
// ======================================================

router.post(
  '/match',
  BankReconciliationHandler.matchBankTransaction
);

// ======================================================
// IGNORE / UNIGNORE
// ======================================================

router.patch(
  '/transactions/:id/ignore',
  BankReconciliationHandler.ignoreBankTransaction
);

export default router;
*/
