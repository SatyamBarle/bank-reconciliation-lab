import mongoose, { Schema } from 'mongoose';

const BankTransactionSchema = new Schema(
  {
    organizationId: String,
    bankAccountId: Schema.Types.ObjectId,
    statementId: Schema.Types.ObjectId,
    date: Date,
    amount: Number,
    direction: String,
    reference: String,
    description: String,
    reconciled: Boolean,
    ignored: Boolean,
    matchedPaymentId: Schema.Types.ObjectId,
  },
  { timestamps: true }
);

export default mongoose.model(
  'tbl_bank_transaction',
  BankTransactionSchema
);
