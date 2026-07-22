import mongoose, { Schema, Document, Model } from "mongoose";

export interface IUser extends Document {
  email: string;
  full_name: string;
  hashed_password: string;
  role: "admin" | "ops" | "viewer";
  is_active: boolean;
  created_at: Date;
}

const UserSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    full_name: { type: String, default: "" },
    hashed_password: { type: String, required: true },
    role: { type: String, enum: ["admin", "ops", "viewer"], default: "viewer" },
    is_active: { type: Boolean, default: true },
    created_at: { type: Date, default: Date.now },
  },
  { collection: "users" }
);

const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
export default User;
