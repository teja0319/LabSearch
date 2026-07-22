import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import Lab from "@/lib/models/Lab";
import Phlebotomist from "@/lib/models/Phlebotomist";
import { hashPassword } from "@/lib/services/auth";

export async function seedDatabase(force = false): Promise<string[]> {
  await dbConnect();
  const logs: string[] = [];

  if (force) {
    await User.deleteMany({});
    logs.push("Cleared existing users collection");
  }

  // Seed admin user
  const existingAdmin = await User.findOne({});
  if (!existingAdmin) {
    const email = process.env.ADMIN_EMAIL || "admin@example.com";
    const password = process.env.ADMIN_PASSWORD || "admin12345";
    await User.create({
      email: email.toLowerCase(),
      full_name: "Admin",
      role: "admin",
      hashed_password: hashPassword(password),
    });
    logs.push(`Created admin user: ${email}`);
  }

  // Seed sample labs
  const existingLab = await Lab.findOne({});
  if (!existingLab) {
    await Lab.insertMany([
      {
        name: "Sample Diagnostics Khammam",
        normalized_name: "sample diagnostics khammam",
        address: "Main Road, Khammam, Telangana",
        pincode: "507001",
        lat: 17.2473, lng: 80.1514,
        phone: "+918712345678",
        category: "Diagnostic Lab",
        home_collection: true,
        rating: 4.3, reviews_count: 120,
        primary_source: "sample_seed",
        source_url: "https://example.com",
        remarks: "Seed record — replace with real searches",
        confidence: 65,
        crm: { status: "New Lead" },
      },
      {
        name: "Sample Pathology Centre Hyderabad",
        normalized_name: "sample pathology centre hyderabad",
        address: "Ameerpet, Hyderabad",
        pincode: "500016",
        lat: 17.4375, lng: 78.4483,
        phone: "+914023456789",
        category: "Independent Pathology Lab",
        home_collection: null,
        rating: 4.0, reviews_count: 45,
        primary_source: "sample_seed",
        source_url: "https://example.com",
        remarks: "Seed record — replace with real searches",
        confidence: 55,
        crm: { status: "New Lead" },
      },
    ]);
    logs.push("Seeded 2 sample labs");
  }

  // Seed sample phlebotomists
  const existingPhleb = await Phlebotomist.findOne({});
  if (!existingPhleb) {
    const now = new Date();
    await Phlebotomist.insertMany([
      {
        full_name: "Sample Phlebotomist (Khammam)",
        mobile: "+919876500001",
        city: "Khammam", state: "Telangana", pincode: "507001",
        lat: 17.2510, lng: 80.1470,
        qualification: "DMLT",
        phlebotomy_certified: true,
        total_experience_years: 4,
        blood_collection_experience_years: 3.5,
        home_collection_experience: true, lab_experience: true,
        languages: "Telugu, Hindi, English",
        availability_status: "Available This Week",
        last_active_at: now, max_travel_radius_km: 30,
        two_wheeler: true,
        status: "Active", source: "internal",
        internal_remarks: "Seed record — replace with real registrations",
        verification: {
          mobile_verified: true, identity_verified: true,
          qualification_verified: true, consent_received: true,
          consent_at: now, consent_text_version: "seed",
          terms_accepted: true, terms_at: now,
        },
        performance: { reliability_score: 70, average_rating: 4.4,
                       total_assignments: 12, completed_assignments: 11 },
        commercials: { charge_home_collection: 150, charge_per_km: 8 },
      },
      {
        full_name: "Sample Nursing Graduate (Hyderabad)",
        mobile: "+919876500002",
        city: "Hyderabad", state: "Telangana", pincode: "500016",
        lat: 17.4340, lng: 78.4520,
        qualification: "B.Sc. Nursing",
        total_experience_years: 1,
        blood_collection_experience_years: 0.5,
        languages: "Telugu, English",
        availability_status: "Available Today",
        last_active_at: now, max_travel_radius_km: 20,
        own_vehicle: false, two_wheeler: true,
        status: "Approved", source: "internal",
        internal_remarks: "Seed record — replace with real registrations",
        verification: {
          mobile_verified: true, identity_verified: true,
          qualification_verified: true, consent_received: true,
          consent_at: now, consent_text_version: "seed",
          terms_accepted: true, terms_at: now,
        },
        performance: { reliability_score: 55 },
        commercials: { charge_home_collection: 120 },
      },
    ]);
    logs.push("Seeded 2 sample phlebotomists");
  }

  if (logs.length === 0) logs.push("Database already seeded — no changes made");
  return logs;
}
