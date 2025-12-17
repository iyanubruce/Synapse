import mongoose, { Schema, Document, Types } from 'mongoose';

export interface TransactionAttributes extends Document {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  financialAccountId: Types.ObjectId;
  type: 'credit' | 'debit' | 'refund';
  amount: number; // in dollars
  balanceAfter: number;
  operationType: 'card_payment' | 'payout' | 'card_creation' | 'api_call' | 'subscription' | 'refund' | 'adjustment' | 'other';
  description: string;
  stripePaymentIntentId?: string;
  stripeChargeId?: string;
  status: 'completed' | 'pending' | 'failed';
  metadata?: Record<string, any>;
  createdAt?: Date;
  updatedAt?: Date;
}

const transactionSchema = new Schema<TransactionAttributes>(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true },
    financialAccountId: {
      type: Schema.Types.ObjectId,
      ref: 'FinancialAccount',
      required: true
    },
    type: {
      type: String,
      enum: ['credit', 'debit', 'refund'],
      required: true
    },
    amount: { type: Number, required: true },
    balanceAfter: { type: Number, required: true },
    operationType: {
      type: String,
      enum: ['card_payment', 'payout', 'card_creation', 'api_call', 'subscription', 'refund', 'adjustment', 'other'],
      required: true
    },
    description: { type: String, required: true },
    stripePaymentIntentId: { type: String },
    stripeChargeId: { type: String },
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
transactionSchema.index({ stripePaymentIntentId: 1 });
transactionSchema.index({ stripeChargeId: 1 });

const Transaction = mongoose.model<TransactionAttributes>('Transaction', transactionSchema);

export default Transaction;
