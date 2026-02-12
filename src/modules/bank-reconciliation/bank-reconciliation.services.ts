import fs from 'fs/promises';
import path from 'path';

import BankStatementModel from '../../models/bank-statement.model';
import BankTransactionModel from '../../models/bank-transaction.model';
import JournalEntryModel from '../../models/journal-entry.model';

// ======================================================
// SANDBOX TYPES (Fix TS errors cleanly)
// ======================================================

type JournalTransaction = {
  amount: number;
  type: string;
  accountId: string;
  description?: string;
};

type JournalEntryLean = {
  _id: any;
  organizationId: string;
  name: string;
  date: Date;
  status: string;
  transactions: JournalTransaction[];
};

class BankReconciliationServices {

  // ======================================================
  // SIMPLE CSV PARSER (sandbox safe)
  // ======================================================

  private static parseCSV(csvText: string): Record<string, string>[] {
    const lines = csvText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    if (!lines.length) return [];

    const headers = lines[0].split(',');

    const rows: Record<string, string>[] = [];

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',');
      const row: Record<string, string> = {};

      headers.forEach((h, idx) => {
        row[h.trim()] = (values[idx] ?? '').trim();
      });

      rows.push(row);
    }

    return rows;
  }

  // ======================================================
  // 7.1 UPLOAD BANK STATEMENT
  // ======================================================

  static async uploadBankStatement(
    payload: any,
    file: any,
    organizationId: string,
    userId: string
  ) {
    let csvText: string;

    if (file.buffer) {
      csvText = file.buffer.toString('utf8');
    } else if (file.path) {
      csvText = (
        await fs.readFile(path.resolve(file.path))
      ).toString('utf8');
    } else {
      throw new Error('Invalid file');
    }

    const rows = this.parseCSV(csvText);

    const statement = await BankStatementModel.create({
      organizationId,
      bankAccountId: payload.bankAccountId,
      filename: file.originalname,
      uploadedBy: userId,
      uploadedAt: new Date(),
      totalRows: rows.length,
      creditRows: 0,
      processed: false,
    });

    const transactions: any[] = [];

    for (const row of rows) {
      const amount = Number(row.credit || row.amount || 0);
      if (!amount || amount <= 0) continue;

      const date = new Date(row.date);
      if (isNaN(date.getTime())) continue;

      transactions.push({
        organizationId,
        bankAccountId: payload.bankAccountId,
        statementId: statement._id,
        date,
        amount,
        direction: 'CREDIT',
        reference: row.reference ?? '',
        description: row.description ?? '',
        reconciled: false,
        ignored: false,
      });
    }

    if (transactions.length) {
      await BankTransactionModel.insertMany(transactions);
    }

    statement.creditRows = transactions.length;
    statement.processed = true;
    await statement.save();

    return {
      statement,
      inserted: transactions.length,
    };
  }

  // ======================================================
  // 7.2 LIST TRANSACTIONS
  // ======================================================

  static async listBankTransactions(options: any) {
    const {
      organizationId,
      bankAccountId,
      statementId,
      reconciled,
      ignored,
      page = 1,
      limit = 20,
    } = options;

    const filter: any = { organizationId };

    if (bankAccountId) filter.bankAccountId = bankAccountId;
    if (statementId) filter.statementId = statementId;
    if (reconciled !== undefined) filter.reconciled = reconciled;
    if (ignored !== undefined) filter.ignored = ignored;

    const skip = (page - 1) * limit;

    const [docs, total] = await Promise.all([
      BankTransactionModel.find(filter)
        .sort({ date: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      BankTransactionModel.countDocuments(filter),
    ]);

    return {
      docs,
      total,
      page,
      limit,
    };
  }

  // ======================================================
  // 7.3 RECONCILIATION SUGGESTIONS ENGINE
  // ======================================================

 /* /////DEBUG CODE FOR TESTING SUGGESTION LOGIC — UNCOMMENT TO USE/////
 
 static async getReconciliationSuggestions(
  transactionId: string,
  organizationId: string
) {
  console.log("\n========== SUGGESTION DEBUG START ==========");

  // 🔎 STEP 1 — Find bank transaction
  const transaction = await BankTransactionModel.findOne({
    _id: transactionId,
    organizationId,
  }).lean();

  console.log("👉 INPUT transactionId:", transactionId);
  console.log("👉 INPUT organizationId:", organizationId);
  console.log("👉 FOUND TRANSACTION:", transaction);

  if (!transaction) {
    console.log("❌ No bank transaction found");
    return [];
  }

  // 🔎 STEP 2 — Date window
  const start = new Date(transaction.date);
  start.setDate(start.getDate() - 20);

  const end = new Date(transaction.date);
  end.setDate(end.getDate() + 20);

  console.log("👉 DATE WINDOW:", start, "→", end);

  // 🔎 STEP 3 — Fetch journal entries
  console.log(
  "👉 USING COLLECTION:",
  JournalEntryModel.collection.name
);

console.log(
  "👉 USING DB:",
  JournalEntryModel.db.name
);

  const journalEntriesRaw = await JournalEntryModel.find({
    organizationId,
    date: { $gte: start, $lte: end },
    status: "posted",
  }).lean();

  console.log("👉 JOURNAL COUNT:", journalEntriesRaw.length);

  const journalEntries =
    journalEntriesRaw as unknown as JournalEntryLean[];

  const suggestions: any[] = [];

  
  // 🔎 STEP 4 — Loop entries
  for (const entry of journalEntries) {
    console.log("👉 CHECKING ENTRY:", entry.name, entry.date);

    for (const tx of entry.transactions) {
      console.log("   ↳ TX:", tx.type, tx.amount);

      if (tx.type !== "debit") continue;

      const diff = Math.abs(tx.amount - transaction.amount);

      console.log(
        "      ✔ debit match candidate, diff =",
        diff,
        "bank amount:",
        transaction.amount,
        "journal amount:",
        tx.amount
      );

      if (diff <= 1) {
        suggestions.push({
          journalEntryId: entry._id,
          name: entry.name,
          amount: tx.amount,
          score: 100 - diff,
        });
      }
    }
  }

  console.log("✅ FINAL SUGGESTIONS:", suggestions);
  console.log("========== SUGGESTION DEBUG END ==========\n");

  return suggestions;
}*/

  // ORIGINAL CODE
  static async getReconciliationSuggestions(
    transactionId: string,
    organizationId: string
  ) {
    const transaction = await BankTransactionModel.findOne({
      _id: transactionId,
      organizationId,
    }).lean();

    if (!transaction) return [];

    const start = new Date(transaction.date);
    start.setDate(start.getDate() - 20);

    const end = new Date(transaction.date);
    end.setDate(end.getDate() + 20);

    const journalEntriesRaw = await JournalEntryModel.find({
  organizationId,
  date: { $gte: start, $lte: end },
  status: 'posted',
}).lean();

const journalEntries = journalEntriesRaw as unknown as JournalEntryLean[];


    const suggestions: any[] = [];

    for (const entry of journalEntries) {
      for (const tx of entry.transactions) {
        if (tx.type !== 'debit') continue;

        const diff = Math.abs(tx.amount - transaction.amount);

        if (diff <= 1) {
          suggestions.push({
            journalEntryId: entry._id,
            name: entry.name,
            amount: tx.amount,
            score: 100 - diff,
          });
        }
      }
    }

    return suggestions;
  }

  // ======================================================
  // MATCH TRANSACTION
  // ======================================================

  static async matchBankTransaction(
    transactionId: string,
    paymentId: string,
    organizationId: string,
    userId: string
  ) {
    const tx = await BankTransactionModel.findOneAndUpdate(
      {
        _id: transactionId,
        organizationId,
      },
      {
        reconciled: true,
        matchedPaymentId: paymentId,
        updatedBy: userId,
      },
      { new: true }
    );

    return tx;
  }

  // ======================================================
  // IGNORE / UNIGNORE
  // ======================================================

  static async ignoreBankTransaction(
    transactionId: string,
    ignore: boolean,
    organizationId: string,
    userId: string
  ) {
    const tx = await BankTransactionModel.findOneAndUpdate(
      {
        _id: transactionId,
        organizationId,
      },
      {
        ignored: ignore,
        updatedBy: userId,
      },
      { new: true }
    );

    return tx;
  }
}

export default BankReconciliationServices;
