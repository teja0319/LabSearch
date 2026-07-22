import mongoose, { Schema, Document, Model } from "mongoose";

export interface IAssignment extends Document {
  reference_id: string;
  pincode: string;
  address: string;
  lat: number | null;
  lng: number | null;
  requested_date: string;
  requested_slot: string;
  lab_id: mongoose.Types.ObjectId | null;
  phlebotomist_id: mongoose.Types.ObjectId | null;
  distance_to_customer_km: number | null;
  distance_to_lab_km: number | null;
  patients_count: number;
  samples_count: number;
  tests_package: string;
  fasting_status: string;
  collection_charge: number | null;
  transport_charge: number | null;
  total_payable: number | null;
  status: string;
  collection_status: string;
  submission_status: string;
  notes: string;
  created_by: string;
  created_at: Date;
  updated_at: Date;
}

const AssignmentSchema = new Schema<IAssignment>(
  {
    reference_id: { type: String, default: "", index: true },
    pincode: { type: String, required: true, index: true },
    address: { type: String, default: "" },
    lat: { type: Number, default: null },
    lng: { type: Number, default: null },
    requested_date: { type: String, default: "" },
    requested_slot: { type: String, default: "" },
    lab_id: { type: Schema.Types.ObjectId, ref: "Lab", default: null, index: true },
    phlebotomist_id: { type: Schema.Types.ObjectId, ref: "Phlebotomist", default: null, index: true },
    distance_to_customer_km: { type: Number, default: null },
    distance_to_lab_km: { type: Number, default: null },
    patients_count: { type: Number, default: 1 },
    samples_count: { type: Number, default: 1 },
    tests_package: { type: String, default: "" },
    fasting_status: { type: String, default: "unknown" },
    collection_charge: { type: Number, default: null },
    transport_charge: { type: Number, default: null },
    total_payable: { type: Number, default: null },
    status: { type: String, default: "New Request", index: true },
    collection_status: { type: String, default: "pending" },
    submission_status: { type: String, default: "pending" },
    notes: { type: String, default: "" },
    created_by: { type: String, default: "" },
  },
  { collection: "assignments", timestamps: { createdAt: "created_at", updatedAt: "updated_at" } }
);

const Assignment: Model<IAssignment> =
  mongoose.models.Assignment || mongoose.model<IAssignment>("Assignment", AssignmentSchema);
export default Assignment;

export const ASSIGNMENT_STATUSES = [
  "New Request", "Finding Phlebotomist", "Offered", "Accepted", "Rejected",
  "Assigned", "En Route", "Reached Location", "Sample Collected",
  "Sample Submitted to Lab", "Completed", "Cancelled",
  "Failed Collection", "Rescheduled",
];
