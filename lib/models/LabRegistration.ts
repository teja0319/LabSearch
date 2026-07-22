import mongoose, { Schema, Document, Model } from "mongoose";

export interface ILabRegistration extends Document {
  lab_name: string;
  contact_person: string;
  phone: string;
  email: string;
  address: string;
  pincode: string;
  serviceable_radius_km: number;
  home_collection: boolean;
  tests_processed: string;
  accreditations: string;
  operating_hours: string;
  commercial_interest: string;
  consent_accepted: boolean;
  terms_accepted: boolean;
  status: string;
  reviewed_by: string;
  converted_lab_id: mongoose.Types.ObjectId | null;
  created_at: Date;
}

const LabRegistrationSchema = new Schema<ILabRegistration>(
  {
    lab_name: { type: String, required: true },
    contact_person: { type: String, default: "" },
    phone: { type: String, required: true },
    email: { type: String, default: "" },
    address: { type: String, default: "" },
    pincode: { type: String, required: true, index: true },
    serviceable_radius_km: { type: Number, default: 20 },
    home_collection: { type: Boolean, default: false },
    tests_processed: { type: String, default: "" },
    accreditations: { type: String, default: "" },
    operating_hours: { type: String, default: "" },
    commercial_interest: { type: String, default: "" },
    consent_accepted: { type: Boolean, default: false },
    terms_accepted: { type: Boolean, default: false },
    status: { type: String, default: "new", index: true },
    reviewed_by: { type: String, default: "" },
    converted_lab_id: { type: Schema.Types.ObjectId, ref: "Lab", default: null },
    created_at: { type: Date, default: Date.now },
  },
  { collection: "lab_registrations" }
);

const LabRegistration: Model<ILabRegistration> =
  mongoose.models.LabRegistration || mongoose.model<ILabRegistration>("LabRegistration", LabRegistrationSchema);
export default LabRegistration;
