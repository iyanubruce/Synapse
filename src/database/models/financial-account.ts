import mongoose, { Schema, Document, Types } from 'mongoose';
export enum CurrencyEnum {
  USD = 'USD',
  EUR = 'EUR',
  GBP = 'GBP',
  NGN = 'NGN'
}

export interface FinancialAccountAttributes extends Document {
  _id: Types.ObjectId;
  providerId?: string;
  subAccountId?: Types.ObjectId;
  workspaceId: Types.ObjectId;
  accountName?: string;
  accountNumber?: string;
  bankName?: string;
  balance: number;
  currency: CurrencyEnum;
  status: 'active' | 'suspended' | 'closed' | 'pending' | 'failed';
  type: 'sub_account' | 'virtual_account';
  metadata?: Record<string, any>;
  createdAt?: Date;
  updatedAt?: Date;
}

const financialAccountSchema = new Schema<FinancialAccountAttributes>(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true },
    providerId: { type: String },
    accountName: { type: String },
    subAccountId: { type: Schema.Types.ObjectId, ref: 'FinancialAccount' },
    bankName: { type: String },
    accountNumber: { type: String, unique: true, sparse: true },
    balance: { type: Number, required: true, default: 0 },
    currency: { type: String, required: true, default: CurrencyEnum.USD },
    status: {
      type: String,
      enum: ['active', 'suspended', 'closed', 'pending', 'failed'],
      default: 'pending'
    },
    type: {
      type: String,
      enum: ['sub_account', 'virtual_account'],
      default: 'virtual_account',
      required: true
    },
    metadata: { type: Schema.Types.Mixed, default: {} }
  },
  { timestamps: true }
);

// Index for quick lookups
// financialAccountSchema.index({ workspaceId: 1, currency: 1, status: 1, type: 1 }, { unique: true });

const FinancialAccount = mongoose.model<FinancialAccountAttributes>('FinancialAccount', financialAccountSchema);

export default FinancialAccount;
