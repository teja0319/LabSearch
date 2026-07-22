import mongoose, { Schema, Document, Model } from "mongoose";

/* ---- Embedded sub-documents ---- */

export interface IPhlebCommercials {
  charge_home_collection: number | null;
  charge_per_km: number | null;
  min_daily_guarantee: number | null;
  camp_day_rate: number | null;
  half_day_rate: number | null;
  full_day_rate: number | null;
  transport_charge: number | null;
  negotiated_rate: number | null;
  payment_preference: string;
  bank_details_enc: string;
  upi_id_enc: string;
  updated_at: Date;
}

const CommercialsSchema = new Schema<IPhlebCommercials>(
  {
    charge_home_collection: { type: Number, default: null },
    charge_per_km: { type: Number, default: null },
    min_daily_guarantee: { type: Number, default: null },
    camp_day_rate: { type: Number, default: null },
    half_day_rate: { type: Number, default: null },
    full_day_rate: { type: Number, default: null },
    transport_charge: { type: Number, default: null },
    negotiated_rate: { type: Number, default: null },
    payment_preference: { type: String, default: "" },
    bank_details_enc: { type: String, default: "" },
    upi_id_enc: { type: String, default: "" },
    updated_at: { type: Date, default: Date.now },
  },
  { _id: false }
);

export interface IPhlebVerification {
  mobile_verified: boolean;
  email_verified: boolean;
  identity_verified: boolean;
  qualification_verified: boolean;
  certificate_verified: boolean;
  address_verified: boolean;
  police_verification: string;
  background_verification: string;
  training_completed: boolean;
  skill_assessment_completed: boolean;
  consent_received: boolean;
  consent_at: Date | null;
  consent_text_version: string;
  terms_accepted: boolean;
  terms_at: Date | null;
  verified_by: string;
  verified_at: Date | null;
  remarks: string;
  updated_at: Date;
}

const VerificationSchema = new Schema<IPhlebVerification>(
  {
    mobile_verified: { type: Boolean, default: false },
    email_verified: { type: Boolean, default: false },
    identity_verified: { type: Boolean, default: false },
    qualification_verified: { type: Boolean, default: false },
    certificate_verified: { type: Boolean, default: false },
    address_verified: { type: Boolean, default: false },
    police_verification: { type: String, default: "not_applicable" },
    background_verification: { type: String, default: "pending" },
    training_completed: { type: Boolean, default: false },
    skill_assessment_completed: { type: Boolean, default: false },
    consent_received: { type: Boolean, default: false },
    consent_at: { type: Date, default: null },
    consent_text_version: { type: String, default: "" },
    terms_accepted: { type: Boolean, default: false },
    terms_at: { type: Date, default: null },
    verified_by: { type: String, default: "" },
    verified_at: { type: Date, default: null },
    remarks: { type: String, default: "" },
    updated_at: { type: Date, default: Date.now },
  },
  { _id: false }
);

export interface IPhlebPerformance {
  total_assignments: number;
  completed_assignments: number;
  cancelled_assignments: number;
  rejected_assignments: number;
  late_arrivals: number;
  successful_collections: number;
  failed_collections: number;
  patient_complaints: number;
  lab_complaints: number;
  average_rating: number | null;
  reliability_score: number;
  last_assignment_at: Date | null;
  updated_at: Date;
}

const PerformanceSchema = new Schema<IPhlebPerformance>(
  {
    total_assignments: { type: Number, default: 0 },
    completed_assignments: { type: Number, default: 0 },
    cancelled_assignments: { type: Number, default: 0 },
    rejected_assignments: { type: Number, default: 0 },
    late_arrivals: { type: Number, default: 0 },
    successful_collections: { type: Number, default: 0 },
    failed_collections: { type: Number, default: 0 },
    patient_complaints: { type: Number, default: 0 },
    lab_complaints: { type: Number, default: 0 },
    average_rating: { type: Number, default: null },
    reliability_score: { type: Number, default: 50 },
    last_assignment_at: { type: Date, default: null },
    updated_at: { type: Date, default: Date.now },
  },
  { _id: false }
);

/* ---- Main Phlebotomist document ---- */

export interface IPhlebotomist extends Document {
  full_name: string;
  gender: string;
  date_of_birth: string;
  photo_doc_id: string | null;
  mobile: string;
  whatsapp: string;
  email: string;
  address: string;
  city: string;
  district: string;
  state: string;
  pincode: string;
  lat: number | null;
  lng: number | null;
  emergency_contact: string;
  occupation: string;
  qualification: string;
  institution: string;
  year_of_completion: number | null;
  student_status: string;
  phlebotomy_certified: boolean;
  total_experience_years: number;
  blood_collection_experience_years: number;
  paediatric_experience: boolean;
  geriatric_experience: boolean;
  difficult_vein_experience: boolean;
  home_collection_experience: boolean;
  corporate_camp_experience: boolean;
  hospital_experience: boolean;
  lab_experience: boolean;
  successful_collections: number;
  current_employer: string;
  languages: string;
  availability_status: string;
  availability_updated_at: Date | null;
  availability_expires_at: Date | null;
  last_active_at: Date | null;
  employment_type: string;
  weekday_available: boolean;
  weekend_available: boolean;
  morning_available: boolean;
  afternoon_available: boolean;
  evening_available: boolean;
  night_available: boolean;
  preferred_hours: string;
  max_travel_radius_km: number;
  willing_bike_travel: boolean;
  own_vehicle: boolean;
  two_wheeler: boolean;
  driving_licence: boolean;
  can_carry_samples: boolean;
  can_submit_samples: boolean;
  can_collect_payment: boolean;
  one_time_ok: boolean;
  recurring_ok: boolean;
  camps_ok: boolean;
  emergency_ok: boolean;
  status: string;
  source: string;
  internal_remarks: string;
  do_not_contact: boolean;
  deletion_requested_at: Date | null;
  created_at: Date;
  updated_at: Date;
  commercials: IPhlebCommercials;
  verification: IPhlebVerification;
  performance: IPhlebPerformance;
}

const PhlebotomistSchema = new Schema<IPhlebotomist>(
  {
    full_name: { type: String, required: true, index: true },
    gender: { type: String, default: "" },
    date_of_birth: { type: String, default: "" },
    photo_doc_id: { type: String, default: null },
    mobile: { type: String, required: true, index: true },
    whatsapp: { type: String, default: "" },
    email: { type: String, default: "" },
    address: { type: String, default: "" },
    city: { type: String, default: "" },
    district: { type: String, default: "" },
    state: { type: String, default: "" },
    pincode: { type: String, default: "", index: true },
    lat: { type: Number, default: null, index: true },
    lng: { type: Number, default: null, index: true },
    emergency_contact: { type: String, default: "" },
    occupation: { type: String, default: "" },
    qualification: { type: String, default: "", index: true },
    institution: { type: String, default: "" },
    year_of_completion: { type: Number, default: null },
    student_status: { type: String, default: "graduate" },
    phlebotomy_certified: { type: Boolean, default: false },
    total_experience_years: { type: Number, default: 0 },
    blood_collection_experience_years: { type: Number, default: 0 },
    paediatric_experience: { type: Boolean, default: false },
    geriatric_experience: { type: Boolean, default: false },
    difficult_vein_experience: { type: Boolean, default: false },
    home_collection_experience: { type: Boolean, default: false },
    corporate_camp_experience: { type: Boolean, default: false },
    hospital_experience: { type: Boolean, default: false },
    lab_experience: { type: Boolean, default: false },
    successful_collections: { type: Number, default: 0 },
    current_employer: { type: String, default: "" },
    languages: { type: String, default: "" },
    availability_status: { type: String, default: "Available This Week", index: true },
    availability_updated_at: { type: Date, default: null },
    availability_expires_at: { type: Date, default: null },
    last_active_at: { type: Date, default: null },
    employment_type: { type: String, default: "freelance" },
    weekday_available: { type: Boolean, default: true },
    weekend_available: { type: Boolean, default: false },
    morning_available: { type: Boolean, default: true },
    afternoon_available: { type: Boolean, default: false },
    evening_available: { type: Boolean, default: false },
    night_available: { type: Boolean, default: false },
    preferred_hours: { type: String, default: "" },
    max_travel_radius_km: { type: Number, default: 20 },
    willing_bike_travel: { type: Boolean, default: false },
    own_vehicle: { type: Boolean, default: false },
    two_wheeler: { type: Boolean, default: false },
    driving_licence: { type: Boolean, default: false },
    can_carry_samples: { type: Boolean, default: true },
    can_submit_samples: { type: Boolean, default: true },
    can_collect_payment: { type: Boolean, default: false },
    one_time_ok: { type: Boolean, default: true },
    recurring_ok: { type: Boolean, default: true },
    camps_ok: { type: Boolean, default: false },
    emergency_ok: { type: Boolean, default: false },
    status: { type: String, default: "Registration Completed", index: true },
    source: { type: String, default: "internal" },
    internal_remarks: { type: String, default: "" },
    do_not_contact: { type: Boolean, default: false },
    deletion_requested_at: { type: Date, default: null },
    commercials: { type: CommercialsSchema, default: () => ({}) },
    verification: { type: VerificationSchema, default: () => ({}) },
    performance: { type: PerformanceSchema, default: () => ({}) },
  },
  { collection: "phlebotomists", timestamps: { createdAt: "created_at", updatedAt: "updated_at" } }
);

const Phlebotomist: Model<IPhlebotomist> =
  mongoose.models.Phlebotomist || mongoose.model<IPhlebotomist>("Phlebotomist", PhlebotomistSchema);
export default Phlebotomist;

export const PHLEB_STATUSES = [
  "Registration Completed", "Documents Pending", "Verification Pending",
  "Skill Assessment Pending", "Approved", "Active",
  "Temporarily Inactive", "Rejected", "Blacklisted", "Deactivated",
];

export const AVAILABILITY_STATUSES = [
  "Available Now", "Available Today", "Available Tomorrow",
  "Available This Week", "Busy", "On Assignment",
  "Temporarily Unavailable", "Not Accepting Assignments",
];

export const QUALIFICATIONS = [
  "DMLT", "BMLT", "GNM", "ANM", "B.Sc. Nursing", "M.Sc. Nursing",
  "MLT Student", "Nursing Student", "Certified Phlebotomist",
  "Lab Technician", "Other Healthcare Qualification",
];

export const DOC_TYPES = [
  "profile_photo", "govt_id", "qualification_certificate",
  "phlebotomy_certificate", "course_certificate", "student_id",
  "experience_letter", "driving_licence", "cancelled_cheque", "other",
];

export const AVAILABLE_STATES = ["Available Now", "Available Today", "Available Tomorrow", "Available This Week"];
