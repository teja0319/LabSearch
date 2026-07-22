import mongoose, { Schema, Document, Model } from "mongoose";

export interface IPincode extends Document {
  pincode: string;
  lat: number;
  lng: number;
  district: string;
  state: string;
  source: string;
  fetched_at: Date;
}

const PincodeSchema = new Schema<IPincode>(
  {
    pincode: { type: String, required: true, unique: true, index: true },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    district: { type: String, default: "" },
    state: { type: String, default: "" },
    source: { type: String, default: "" },
    fetched_at: { type: Date, default: Date.now },
  },
  { collection: "pincodes" }
);

const Pincode: Model<IPincode> =
  mongoose.models.Pincode || mongoose.model<IPincode>("Pincode", PincodeSchema);
export default Pincode;
