import mongoose, { Schema, Document, Model } from "mongoose";

export interface IOtpCode extends Document {
  mobile: string;
  code_hash: string;
  purpose: string;
  attempts: number;
  verified: boolean;
  expires_at: Date;
  created_at: Date;
}

const OtpCodeSchema = new Schema<IOtpCode>(
  {
    mobile: { type: String, required: true, index: true },
    code_hash: { type: String, required: true },
    purpose: { type: String, default: "registration" },
    attempts: { type: Number, default: 0 },
    verified: { type: Boolean, default: false },
    expires_at: { type: Date, required: true },
    created_at: { type: Date, default: Date.now },
  },
  { collection: "otp_codes" }
);

const OtpCode: Model<IOtpCode> =
  mongoose.models.OtpCode || mongoose.model<IOtpCode>("OtpCode", OtpCodeSchema);
export default OtpCode;
