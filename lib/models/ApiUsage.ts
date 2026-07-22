import mongoose, { Schema, Document, Model } from "mongoose";

export interface IApiUsage extends Document {
  day: string; // YYYY-MM-DD
  provider: string;
  requests: number;
}

const ApiUsageSchema = new Schema<IApiUsage>(
  {
    day: { type: String, required: true, index: true },
    provider: { type: String, required: true, index: true },
    requests: { type: Number, default: 0 },
  },
  { collection: "api_usages" }
);

ApiUsageSchema.index({ day: 1, provider: 1 }, { unique: true });

const ApiUsage: Model<IApiUsage> =
  mongoose.models.ApiUsage || mongoose.model<IApiUsage>("ApiUsage", ApiUsageSchema);
export default ApiUsage;
