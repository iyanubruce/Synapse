import mongoose, { Schema, Document, Types } from 'mongoose';
export enum CurrencyEnum {
  USD = 'USD',
  EUR = 'EUR',
  GBP = 'GBP',
  NGN = 'NGN'
}
export interface FinancialAccountAttributes extends Document {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  stripeCustomerId: string;
  balance: number; // in dollars
  currency: CurrencyEnum;
  status: 'active' | 'suspended' | 'closed';
  metadata?: Record<string, any>;
  createdAt?: Date;
  updatedAt?: Date;
}

const financialAccountSchema = new Schema<FinancialAccountAttributes>(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true },
    stripeCustomerId: { type: String, required: true },
    balance: { type: Number, required: true, default: 0 },
    currency: { type: String, required: true, default: CurrencyEnum.USD },
    status: {
      type: String,
      enum: ['active', 'suspended', 'closed'],
      default: 'active'
    },
    metadata: { type: Schema.Types.Mixed, default: {} }
  },
  { timestamps: true }
);

// Index for quick lookups
financialAccountSchema.index({ workspaceId: 1, currency: 1 }, { unique: true });

const FinancialAccount = mongoose.model<FinancialAccountAttributes>('FinancialAccount', financialAccountSchema);

export default FinancialAccount;
