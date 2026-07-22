import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISearchCache extends Document {
  pincode: string;
  radius_km: number;
  lab_ids: string[];
  created_at: Date;
}

const SearchCacheSchema = new Schema<ISearchCache>(
  {
    pincode: { type: String, required: true, index: true },
    radius_km: { type: Number, required: true },
    lab_ids: { type: [String], default: [] },
    created_at: { type: Date, default: Date.now },
  },
  { collection: "search_caches" }
);

// Create compound index to match the unique constraint
SearchCacheSchema.index({ pincode: 1, radius_km: 1 }, { unique: true });

const SearchCache: Model<ISearchCache> =
  mongoose.models.SearchCache || mongoose.model<ISearchCache>("SearchCache", SearchCacheSchema);
export default SearchCache;
