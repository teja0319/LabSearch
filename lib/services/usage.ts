import dbConnect from "@/lib/mongodb";
import ApiUsage from "@/lib/models/ApiUsage";

export async function bumpUsage(provider: string, n: number = 1): Promise<void> {
  await dbConnect();
  const day = new Date().toISOString().split("T")[0];
  await ApiUsage.findOneAndUpdate(
    { day, provider },
    { $inc: { requests: n } },
    { upsert: true, new: true }
  );
}

export async function getUsageToday(provider: string): Promise<number> {
  await dbConnect();
  const day = new Date().toISOString().split("T")[0];
  const row = await ApiUsage.findOne({ day, provider }).lean();
  return row ? row.requests : 0;
}
