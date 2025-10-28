// models/KYBDocument.js
import mongoose, { Schema, Document, Types } from 'mongoose';

interface complianceDocumentAttributes extends Document {
  WorkspaceId: Types.ObjectId;
  complianceProfileID: Types.ObjectId;
  uploadedBy: Types.ObjectId;
  docType: string;
  originalName: string;
  storageProvider: string;
  fileId: string;
  isValid: boolean | null;
  expiresAt?: Date;
  rejectionReason?: string;
  uploadedAt: Date;
}
const complianceDocumentSchema = new Schema<complianceDocumentAttributes>({
  WorkspaceId: {
    type: Schema.Types.ObjectId,
    ref: 'workspace',
    required: true
  },
  complianceProfileID: {
    type: Schema.Types.ObjectId,
    ref: 'ComplianceProfile',
    required: true
  },
  uploadedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  docType: {
    type: String,
    enum: ['cac_certificate', 'memorandum', 'utility_bill', 'tax_clearance', 'id_proof', 'other'],
    required: true
  },
  originalName: { type: String, required: true },

  // Storage reference
  storageProvider: { type: String, default: 'cloudinary' }, // or 'local', 's3', etc.
  fileId: { type: String, required: true }, // e.g., Cloudinary public_id or file path

  // Validity tracking
  isValid: {
    type: Boolean,
    default: null, // null = pending, true = valid, false = rejected
    index: true
  },
  expiresAt: { type: Date }, // for time-bound docs (e.g., tax clearance)
  rejectionReason: { type: String },

  uploadedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('ComplianceDocument', complianceDocumentSchema);
