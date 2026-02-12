import mongoose, { Schema } from 'mongoose';

const BankStatementSchema = new Schema(
  {
    organizationId: String,
    bankAccountId: Schema.Types.ObjectId,
    filename: String,
    uploadedBy: String,
    uploadedAt: Date,
    totalRows: Number,
    creditRows: Number,
    processed: Boolean,
  },
  { timestamps: true }
);

export default mongoose.model(
  'tbl_bank_statement',
  BankStatementSchema
);
