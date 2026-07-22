import mongoose, { Schema, Document, Model } from "mongoose";

export interface IAuditLog extends Document {
  user_email: string;
  action: string;
  entity: string;
  entity_id: string;
  detail: Record<string, unknown>;
  created_at: Date;
}

const AuditLogSchema = new Schema<IAuditLog>(
  {
    user_email: { type: String, default: "" },
    action: { type: String, required: true },
    entity: { type: String, default: "" },
    entity_id: { type: String, default: "" },
    detail: { type: Schema.Types.Mixed, default: {} },
    created_at: { type: Date, default: Date.now },
  },
  { collection: "audit_logs" }
);

const AuditLog: Model<IAuditLog> =
  mongoose.models.AuditLog || mongoose.model<IAuditLog>("AuditLog", AuditLogSchema);
export default AuditLog;
