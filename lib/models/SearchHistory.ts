import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISearchHistory extends Document {
  pincode: string;
  user_email: string;
  radius_used_km: number;
  results_count: number;
  from_cache: boolean;
  status: string;
  search_type: string;
  created_at: Date;
}

const SearchHistorySchema = new Schema<ISearchHistory>(
  {
    pincode: { type: String, index: true },
    user_email: { type: String, default: "" },
    radius_used_km: { type: Number, default: 0 },
    results_count: { type: Number, default: 0 },
    from_cache: { type: Boolean, default: false },
    status: { type: String, default: "ok" },
    search_type: { type: String, default: "labs" },
    created_at: { type: Date, default: Date.now },
  },
  { collection: "search_histories" }
);

const SearchHistory: Model<ISearchHistory> =
  mongoose.models.SearchHistory || mongoose.model<ISearchHistory>("SearchHistory", SearchHistorySchema);
export default SearchHistory;
