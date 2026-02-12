import mongoose, { Schema } from 'mongoose';

const JournalEntrySchema = new Schema(
  {
    organizationId: String,
    name: String,
    description: String,
    date: Date,
    reference: String,
    status: String,
    createdBy: String,
    updatedBy: String,
    transactions: [
      {
        amount: Number,
        type: String,
        accountId: String,
        description: String,
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model(
  'tbl_journal_entry',
  JournalEntrySchema
);
