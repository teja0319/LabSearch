import mongoose, { Schema, Document, Model } from "mongoose";

export interface IPhlebDocument extends Document {
  phlebotomist_id: mongoose.Types.ObjectId;
  doc_type: string;
  original_filename: string;
  stored_path: string;
  content_type: string;
  size_bytes: number;
  uploaded_by: string;
  uploaded_at: Date;
}

const PhlebDocumentSchema = new Schema<IPhlebDocument>(
  {
    phlebotomist_id: { type: Schema.Types.ObjectId, ref: "Phlebotomist", required: true, index: true },
    doc_type: { type: String, required: true },
    original_filename: { type: String, default: "" },
    stored_path: { type: String, required: true },
    content_type: { type: String, default: "" },
    size_bytes: { type: Number, default: 0 },
    uploaded_by: { type: String, default: "" },
    uploaded_at: { type: Date, default: Date.now },
  },
  { collection: "phleb_documents" }
);

const PhlebDocument: Model<IPhlebDocument> =
  mongoose.models.PhlebDocument || mongoose.model<IPhlebDocument>("PhlebDocument", PhlebDocumentSchema);
export default PhlebDocument;
