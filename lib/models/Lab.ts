import mongoose, { Schema, Document, Model } from "mongoose";

/* ---- Embedded sub-documents ---- */

export interface ICrmNote {
  author: string;
  note: string;
  created_at: Date;
}

const CrmNoteSchema = new Schema<ICrmNote>(
  {
    author: { type: String, default: "" },
    note: { type: String, required: true },
    created_at: { type: Date, default: Date.now },
  },
  { _id: true }
);

export interface ILabSource {
  source: string;
  source_url: string;
  raw: Record<string, unknown>;
  fetched_at: Date;
}

const LabSourceSchema = new Schema<ILabSource>(
  {
    source: { type: String, required: true },
    source_url: { type: String, default: "" },
    raw: { type: Schema.Types.Mixed, default: {} },
    fetched_at: { type: Date, default: Date.now },
  },
  { _id: true }
);

export interface ILabCRM {
  status: string;
  contact_person: string;
  designation: string;
  contact_mobile: string;
  contact_email: string;
  date_contacted: Date | null;
  followup_date: Date | null;
  home_collection_charge: number | null;
  pickup_charge: number | null;
  commercial_notes: string;
  serviceable_pincodes: string;
  collection_timings: string;
  phlebotomists_available: number | null;
  processing_capability: string;
  tat: string;
  agreement_status: string;
  updated_at: Date;
}

const LabCRMSchema = new Schema<ILabCRM>(
  {
    status: { type: String, default: "New Lead", index: true },
    contact_person: { type: String, default: "" },
    designation: { type: String, default: "" },
    contact_mobile: { type: String, default: "" },
    contact_email: { type: String, default: "" },
    date_contacted: { type: Date, default: null },
    followup_date: { type: Date, default: null },
    home_collection_charge: { type: Number, default: null },
    pickup_charge: { type: Number, default: null },
    commercial_notes: { type: String, default: "" },
    serviceable_pincodes: { type: String, default: "" },
    collection_timings: { type: String, default: "" },
    phlebotomists_available: { type: Number, default: null },
    processing_capability: { type: String, default: "" },
    tat: { type: String, default: "" },
    agreement_status: { type: String, default: "" },
    updated_at: { type: Date, default: Date.now },
  },
  { _id: false }
);

/* ---- Main Lab document ---- */

export interface ILab extends Document {
  name: string;
  normalized_name: string;
  address: string;
  pincode: string;
  lat: number | null;
  lng: number | null;
  phone: string;
  alt_phone: string;
  whatsapp: string;
  email: string;
  website: string;
  maps_url: string;
  google_place_id: string;
  osm_id: string;
  category: string;
  home_collection: boolean | null;
  working_hours: string;
  rating: number | null;
  reviews_count: number | null;
  primary_source: string;
  source_url: string;
  fetched_at: Date;
  confidence: number;
  verified: boolean;
  verified_by: string;
  verified_at: Date | null;
  remarks: string;
  created_at: Date;
  updated_at: Date;
  crm: ILabCRM;
  notes: ICrmNote[];
  sources: ILabSource[];
}

const LabSchema = new Schema<ILab>(
  {
    name: { type: String, required: true, index: true },
    normalized_name: { type: String, index: true, default: "" },
    address: { type: String, default: "" },
    pincode: { type: String, default: "", index: true },
    lat: { type: Number, default: null, index: true },
    lng: { type: Number, default: null, index: true },
    phone: { type: String, default: "", index: true },
    alt_phone: { type: String, default: "" },
    whatsapp: { type: String, default: "" },
    email: { type: String, default: "" },
    website: { type: String, default: "" },
    maps_url: { type: String, default: "" },
    google_place_id: { type: String, default: "", index: true },
    osm_id: { type: String, default: "", index: true },
    category: { type: String, default: "Diagnostic Lab" },
    home_collection: { type: Boolean, default: null },
    working_hours: { type: String, default: "" },
    rating: { type: Number, default: null },
    reviews_count: { type: Number, default: null },
    primary_source: { type: String, default: "" },
    source_url: { type: String, default: "" },
    fetched_at: { type: Date, default: Date.now },
    confidence: { type: Number, default: 0 },
    verified: { type: Boolean, default: false },
    verified_by: { type: String, default: "" },
    verified_at: { type: Date, default: null },
    remarks: { type: String, default: "" },
    crm: { type: LabCRMSchema, default: () => ({}) },
    notes: { type: [CrmNoteSchema], default: [] },
    sources: { type: [LabSourceSchema], default: [] },
  },
  { collection: "labs", timestamps: { createdAt: "created_at", updatedAt: "updated_at" } }
);

const Lab: Model<ILab> = mongoose.models.Lab || mongoose.model<ILab>("Lab", LabSchema);
export default Lab;

export const CRM_STATUSES = [
  "New Lead", "Contact Details Available", "Contacted", "Interested",
  "Negotiation in Progress", "Commercials Shared", "Agreement Pending",
  "Active Partner", "Not Interested", "Contact Invalid",
  "Temporarily Unavailable", "Blacklisted",
];
