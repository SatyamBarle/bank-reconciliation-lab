import { Request, Response } from 'express';
import BankReconciliationServices from './bank-reconciliation.services';

class BankReconciliationHandler {

  // ======================================================
  // DEV CONTEXT (SANDBOX ONLY)
  // ======================================================

  private static getDevContext() {
    return {
      //organizationId: 'dev-org-id',
      // using specific org id since no req.session.activeOrganization in sandbox
       organizationId: '691f9ae51ffb92d1dd209c88',
      userId: 'dev-user-id',
    };
  }

  // ======================================================
  // SMALL HELPER → FIXES string | string[] ISSUE
  // ======================================================

  private static q(val: any): string | undefined {
    if (!val) return undefined;
    return Array.isArray(val) ? val[0] : val;
  }

  // ======================================================
  // UPLOAD
  // ======================================================

  static async uploadBankStatement(req: Request, res: Response) {
    try {
      const { organizationId, userId } =
        BankReconciliationHandler.getDevContext();

      const file = req.file as any;

      if (!file) {
        return res.status(400).json({ message: 'CSV file required' });
      }

      const result =
        await BankReconciliationServices.uploadBankStatement(
          req.body ?? {},
          file,
          organizationId,
          userId
        );

      return res.status(201).json({
        message: 'Upload success',
        data: result,
      });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: 'Upload failed' });
    }
  }

  // ======================================================
  // LIST TRANSACTIONS
  // ======================================================

  static async listBankTransactions(req: Request, res: Response) {
    try {
      const { organizationId } =
        BankReconciliationHandler.getDevContext();

      const bankAccountId =
        BankReconciliationHandler.q(req.query.bankAccountId);

      const statementId =
        BankReconciliationHandler.q(req.query.statementId);

      const reconciled =
        req.query.reconciled !== undefined
          ? BankReconciliationHandler.q(req.query.reconciled) === 'true'
          : undefined;

      const ignored =
        req.query.ignored !== undefined
          ? BankReconciliationHandler.q(req.query.ignored) === 'true'
          : undefined;

      const page = Number(
        BankReconciliationHandler.q(req.query.page) ?? 1
      );

      const limit = Number(
        BankReconciliationHandler.q(req.query.limit) ?? 20
      );

      const data =
        await BankReconciliationServices.listBankTransactions({
          organizationId,
          bankAccountId,
          statementId,
          reconciled,
          ignored,
          page,
          limit,
        });

      return res.json({
        message: 'Transactions fetched',
        data,
      });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: 'List failed' });
    }
  }

  // ======================================================
  // SUGGESTIONS
  // ======================================================

  static async getReconciliationSuggestions(req: Request, res: Response) {
    try {
      const { organizationId } =
        BankReconciliationHandler.getDevContext();

      const transactionId =
        BankReconciliationHandler.q(req.query.transactionId);

      if (!transactionId) {
        return res.status(400).json({
          message: 'transactionId required',
        });
      }

      const data =
        await BankReconciliationServices.getReconciliationSuggestions(
          transactionId,
          organizationId
        );

      return res.json({
        message: 'Suggestions fetched',
        data,
      });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: 'Suggestions failed' });
    }
  }

  // ======================================================
  // MATCH
  // ======================================================

  static async matchBankTransaction(req: Request, res: Response) {
    try {
      const { organizationId, userId } =
        BankReconciliationHandler.getDevContext();

      const transactionId = req.body?.transactionId;
      const paymentId = req.body?.paymentId;

      if (!transactionId || !paymentId) {
        return res.status(400).json({
          message: 'transactionId and paymentId required',
        });
      }

      const data =
        await BankReconciliationServices.matchBankTransaction(
          transactionId,
          paymentId,
          organizationId,
          userId
        );

      return res.json({
        message: 'Transaction matched',
        data,
      });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: 'Match failed' });
    }
  }

  // ======================================================
  // IGNORE / UNIGNORE
  // ======================================================

  static async ignoreBankTransaction(req: Request, res: Response) {
    try {
      const { organizationId, userId } =
        BankReconciliationHandler.getDevContext();

      const transactionId =
        BankReconciliationHandler.q(req.params.id);

      if (!transactionId) {
        return res.status(400).json({
          message: 'transactionId required',
        });
      }

      const { ignore = true } = req.body ?? {};

      const data =
        await BankReconciliationServices.ignoreBankTransaction(
          transactionId,
          Boolean(ignore),
          organizationId,
          userId
        );

      return res.json({
        message: 'Transaction updated',
        data,
      });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: 'Ignore failed' });
    }
  }
}

export default BankReconciliationHandler;
