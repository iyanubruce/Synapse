import mongoose, { Schema, Document, Types } from 'mongoose';
import { OperationType } from '../../constants/financial-account-transactions';

export interface TransactionAttributes extends Document {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  type: 'credit' | 'debit' | 'refund';
  amount: number; // in dollars
  balanceAfter: number;
  operationType: OperationType;
  description: string;
  status: 'completed' | 'pending' | 'failed';
  metadata?: Record<string, any>;
  createdAt?: Date;
  updatedAt?: Date;
}

const transactionSchema = new Schema<TransactionAttributes>(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true },
    type: {
      type: String,
      enum: ['credit', 'debit', 'refund'],
      required: true
    },
    amount: { type: Number, required: true },
    balanceAfter: { type: Number, required: true },
    operationType: {
      type: String,
      enum: Object.values(OperationType),
      required: true
    },
    description: { type: String, required: true },
    status: {
      type: String,
      enum: ['completed', 'pending', 'failed'],
      default: 'completed'
    },
    metadata: { type: Schema.Types.Mixed, default: {} }
  },
  { timestamps: true }
);

// Indexes for efficient querying
transactionSchema.index({ workspaceId: 1, createdAt: -1 });
transactionSchema.index({ financialAccountId: 1, createdAt: -1 });

const Transaction = mongoose.model<TransactionAttributes>('Transaction', transactionSchema);

export default Transaction;
