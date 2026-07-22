import mongoose, { Schema, Document, Model } from "mongoose";

export interface ICandidateLead extends Document {
  name: string;
  professional_category: string;
  listed_location: string;
  pincode: string;
  listed_contact: string;
  contact_publicly_provided: boolean;
  source_platform: string;
  source_url: string;
  date_found: Date;
  status: string;
  consent_status: string;
  contact_status: string;
  conversion_status: string;
  verification_status: string;
  converted_phlebotomist_id: mongoose.Types.ObjectId | null;
  remarks: string;
  added_by: string;
  created_at: Date;
  updated_at: Date;
}

const CandidateLeadSchema = new Schema<ICandidateLead>(
  {
    name: { type: String, required: true, index: true },
    professional_category: { type: String, default: "" },
    listed_location: { type: String, default: "" },
    pincode: { type: String, default: "", index: true },
    listed_contact: { type: String, default: "" },
    contact_publicly_provided: { type: Boolean, default: false },
    source_platform: { type: String, default: "" },
    source_url: { type: String, default: "" },
    date_found: { type: Date, default: Date.now },
    status: { type: String, default: "New Lead", index: true },
    consent_status: { type: String, default: "not_contacted" },
    contact_status: { type: String, default: "not_contacted" },
    conversion_status: { type: String, default: "not_converted" },
    verification_status: { type: String, default: "unverified" },
    converted_phlebotomist_id: { type: Schema.Types.ObjectId, ref: "Phlebotomist", default: null },
    remarks: { type: String, default: "" },
    added_by: { type: String, default: "" },
  },
  { collection: "candidate_leads", timestamps: { createdAt: "created_at", updatedAt: "updated_at" } }
);

const CandidateLead: Model<ICandidateLead> =
  mongoose.models.CandidateLead || mongoose.model<ICandidateLead>("CandidateLead", CandidateLeadSchema);
export default CandidateLead;

export const LEAD_STATUSES = [
  "New Lead", "Public Professional Lead", "Contact Details Available",
  "Contacted", "Interested", "Registration Link Shared",
  "Registration Completed", "Documents Pending", "Verification Pending",
  "Skill Assessment Pending", "Approved", "Active",
  "Temporarily Inactive", "Rejected", "Not Interested",
  "Invalid Contact", "Do Not Contact", "Blacklisted",
];

export const LEAD_CONSENT = ["unknown", "not_contacted", "consent_requested", "consented", "declined"];
