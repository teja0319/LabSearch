import mongoose, { Schema, Document, Model } from "mongoose";

export interface IPhlebInteraction extends Document {
  phlebotomist_id: mongoose.Types.ObjectId | null;
  lead_id: mongoose.Types.ObjectId | null;
  user_email: string;
  channel: string; // call|whatsapp|email|visit
  outcome: string;
  notes: string;
  followup_date: Date | null;
  consent_obtained: boolean;
  registration_link_sent: boolean;
  whatsapp_status: string;
  email_status: string;
  next_action: string;
  created_at: Date;
}

const PhlebInteractionSchema = new Schema<IPhlebInteraction>(
  {
    phlebotomist_id: { type: Schema.Types.ObjectId, ref: "Phlebotomist", default: null, index: true },
    lead_id: { type: Schema.Types.ObjectId, ref: "CandidateLead", default: null, index: true },
    user_email: { type: String, default: "" },
    channel: { type: String, default: "call", enum: ["call", "whatsapp", "email", "visit"] },
    outcome: { type: String, default: "" },
    notes: { type: String, default: "" },
    followup_date: { type: Date, default: null },
    consent_obtained: { type: Boolean, default: false },
    registration_link_sent: { type: Boolean, default: false },
    whatsapp_status: { type: String, default: "" },
    email_status: { type: String, default: "" },
    next_action: { type: String, default: "" },
    created_at: { type: Date, default: Date.now },
  },
  { collection: "phleb_interactions" }
);

const PhlebInteraction: Model<IPhlebInteraction> =
  mongoose.models.PhlebInteraction || mongoose.model<IPhlebInteraction>("PhlebInteraction", PhlebInteractionSchema);
export default PhlebInteraction;
