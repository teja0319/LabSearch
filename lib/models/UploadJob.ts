import mongoose, { Schema, Document, Model } from "mongoose";

export interface IUploadJob extends Document {
  filename: string;
  stored_path: string;
  output_path: string;
  user_email: string;
  status: string; // queued|processing|done|failed
  radius_km: number;
  used_radius_column: boolean;
  total_rows: number;
  processed_rows: number;
  failed_rows: number;
  error: string;
  created_at: Date;
  finished_at: Date | null;
}

const UploadJobSchema = new Schema<IUploadJob>(
  {
    filename: { type: String, required: true },
    stored_path: { type: String, required: true },
    output_path: { type: String, default: "" },
    user_email: { type: String, default: "" },
    status: { type: String, default: "queued", index: true },
    radius_km: { type: Number, default: 20 },
    used_radius_column: { type: Boolean, default: false },
    total_rows: { type: Number, default: 0 },
    processed_rows: { type: Number, default: 0 },
    failed_rows: { type: Number, default: 0 },
    error: { type: String, default: "" },
    created_at: { type: Date, default: Date.now },
    finished_at: { type: Date, default: null },
  },
  { collection: "upload_jobs" }
);

const UploadJob: Model<IUploadJob> =
  mongoose.models.UploadJob || mongoose.model<IUploadJob>("UploadJob", UploadJobSchema);
export default UploadJob;
