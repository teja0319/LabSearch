import fs from "fs";
import path from "path";
import * as XLSX from "xlsx";
import dbConnect from "@/lib/mongodb";
import UploadJob from "@/lib/models/UploadJob";
import { validPincode, maskMobile, RadiusKm, ALLOWED_RADII_KM } from "./phone";
import { combinedSearch } from "./matching";
import { isStale } from "./search-engine";

const UPLOAD_DIR = process.env.UPLOAD_DIR || "./data/uploads";
const OUTPUT_DIR = process.env.OUTPUT_DIR || "./data/outputs";

const PINCODE_COL_HINTS = ["pincode", "pin code", "pin", "postal", "zipcode", "zip"];
const RADIUS_COL_HINTS = ["search radius", "radius", "radius_km", "radius km"];

const OUTPUT_COLUMNS = [
  "Input Pincode", "Selected Radius (km)",
  "Nearest Lab Name", "Nearest Lab Contact", "Nearest Lab Address",
  "Nearest Lab Distance (km)", "Nearest Lab Home Collection",
  "Nearest Lab Rating", "Nearest Lab Source", "Nearest Lab Confidence",
  "Second Lab Name", "Second Lab Contact",
  "Third Lab Name", "Third Lab Contact",
  "Nearest Available Phlebotomist", "Phlebotomist Qualification",
  "Phlebotomist Contact", "Phlebotomist Distance (km)",
  "Phlebotomist Availability", "Phlebotomist Expected Charge",
  "Phlebotomist Verification Status",
  "Second Phlebotomist Name", "Second Phlebotomist Contact",
  "Third Phlebotomist Name", "Third Phlebotomist Contact",
  "Recommended Lab", "Recommended Phlebotomist",
  "Combined Feasibility Score",
  "Number of Labs Found", "Number of Phlebotomists Found",
  "Search Completed Date", "Search Status", "Search Remarks",
];

function detectColumn(headers: string[], hints: string[]): string | null {
  for (const header of headers) {
    const cleanHeader = header.toLowerCase().trim();
    if (hints.includes(cleanHeader)) return header;
  }
  for (const header of headers) {
    const cleanHeader = header.toLowerCase();
    if (hints.some((hint) => cleanHeader.includes(hint))) return header;
  }
  return null;
}

function detectPincodeColumn(headers: string[], rows: any[]): string | null {
  const col = detectColumn(headers, PINCODE_COL_HINTS);
  if (col) return col;

  // fallback: any column where > 70% values look like pincodes
  for (const header of headers) {
    if (rows.length === 0) continue;
    let matchCount = 0;
    for (const row of rows) {
      const val = String(row[header] ?? "").trim().replace(/\.0$/, "");
      if (validPincode(val)) matchCount++;
    }
    if (matchCount / rows.length > 0.7) return header;
  }
  return null;
}

function parseRowRadius(raw: any, defaultRadius: number): { radius: number | null; error: string } {
  const s = String(raw ?? "").trim();
  if (s === "" || s === "nan" || s === "none" || s === "null" || s === "NaN" || s === "None") {
    return { radius: defaultRadius, error: "" };
  }
  const r = parseInt(s);
  if (isNaN(r) || String(r) !== s) {
    return { radius: null, error: `Invalid Search Radius '${s}' — allowed: ${ALLOWED_RADII_KM.join(", ")}` };
  }
  if (!ALLOWED_RADII_KM.includes(r as RadiusKm)) {
    return {
      radius: null,
      error: `Search Radius ${r} km not allowed — allowed: ${ALLOWED_RADII_KM.join(", ")} (maximum 100 km)`
    };
  }
  return { radius: r, error: "" };
}

function createEmptyRow(pincode: string, radius: number | null, status: string, remarks: string): Record<string, any> {
  const row: Record<string, any> = {};
  for (const col of OUTPUT_COLUMNS) {
    row[col] = "";
  }
  row["Input Pincode"] = pincode;
  row["Selected Radius (km)"] = radius != null ? radius : "";
  row["Number of Labs Found"] = 0;
  row["Number of Phlebotomists Found"] = 0;
  row["Search Completed Date"] = new Date().toISOString().split("T")[0];
  row["Search Status"] = status;
  row["Search Remarks"] = remarks;
  return row;
}

function createResultRow(pincode: string, radius: number, res: any): Record<string, any> {
  const row = createEmptyRow(pincode, radius, "OK", "");
  const labs = res.labs || []; // Array of [lab, dist]
  const phlebs = res.phlebotomists || []; // Array of [p, dist, score]
  const combos = res.combinations || [];

  row["Number of Labs Found"] = labs.length;
  row["Number of Phlebotomists Found"] = phlebs.length;

  if (labs.length > 0) {
    const [lab, dist] = labs[0];
    row["Nearest Lab Name"] = lab.name;
    row["Nearest Lab Contact"] = lab.phone || "";
    row["Nearest Lab Address"] = lab.address || "";
    row["Nearest Lab Distance (km)"] = dist;
    row["Nearest Lab Home Collection"] = lab.home_collection === true ? "Yes" : lab.home_collection === false ? "No" : "Unknown";
    row["Nearest Lab Rating"] = lab.rating != null ? lab.rating : "";
    row["Nearest Lab Source"] = lab.primary_source || "";
    row["Nearest Lab Confidence"] = lab.confidence || 0;

    if (isStale(lab)) {
      row["Search Remarks"] = "Nearest lab data is stale — refresh before contacting";
    }
  }

  if (labs.length > 1) {
    row["Second Lab Name"] = labs[1][0].name;
    row["Second Lab Contact"] = labs[1][0].phone || "";
  }
  if (labs.length > 2) {
    row["Third Lab Name"] = labs[2][0].name;
    row["Third Lab Contact"] = labs[2][0].phone || "";
  }

  if (phlebs.length > 0) {
    const [p, d] = phlebs[0];
    const v = p.verification || {};
    row["Nearest Available Phlebotomist"] = p.full_name;
    row["Phlebotomist Qualification"] = p.qualification || "";
    row["Phlebotomist Contact"] = maskMobile(p.mobile || "");
    row["Phlebotomist Distance (km)"] = d;
    row["Phlebotomist Availability"] = p.availability_status || "";
    row["Phlebotomist Expected Charge"] = p.commercials?.charge_home_collection != null ? p.commercials.charge_home_collection : "";
    row["Phlebotomist Verification Status"] = v.fully_verified ? "Fully Verified" : v.mobile_verified ? "Mobile Verified" : "Unverified";
  }

  if (phlebs.length > 1) {
    row["Second Phlebotomist Name"] = phlebs[1][0].full_name;
    row["Second Phlebotomist Contact"] = maskMobile(phlebs[1][0].mobile || "");
  }
  if (phlebs.length > 2) {
    row["Third Phlebotomist Name"] = phlebs[2][0].full_name;
    row["Third Phlebotomist Contact"] = maskMobile(phlebs[2][0].mobile || "");
  }

  if (combos.length > 0) {
    const best = combos[0];
    row["Recommended Lab"] = best.lab_name;
    row["Recommended Phlebotomist"] = best.phlebotomist_name;
    row["Combined Feasibility Score"] = best.feasibility_score;
  }

  return row;
}

export async function processUploadJob(jobId: string): Promise<void> {
  await dbConnect();
  const job = await UploadJob.findById(jobId);
  if (!job) {
    console.error("Upload job not found:", jobId);
    return;
  }

  job.status = "processing";
  await job.save();

  try {
    const filePath = path.resolve(job.stored_path);
    if (!fs.existsSync(filePath)) {
      throw new Error(`File not found: ${job.stored_path}`);
    }

    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(worksheet) as Record<string, any>[];

    if (rows.length === 0) {
      throw new Error("Excel file is empty");
    }

    // Get all column headers
    const headers = Object.keys(rows[0]);
    const pinCol = detectPincodeColumn(headers, rows);
    if (!pinCol) {
      throw new Error(
        `Could not detect pincode column. Expected one of: ${PINCODE_COL_HINTS.join(", ")}`
      );
    }

    const radCol = detectColumn(headers, RADIUS_COL_HINTS);
    job.used_radius_column = !!radCol;
    job.total_rows = rows.length;
    await job.save();

    const outputRows: Record<string, any>[] = [];
    let processed = 0;
    let failed = 0;

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const pinRaw = String(row[pinCol] ?? "").trim().replace(/\.0$/, "");
      
      const { radius, error: radError } = radCol
        ? parseRowRadius(row[radCol], job.radius_km)
        : { radius: job.radius_km, error: "" };

      if (radError) {
        outputRows.push(createEmptyRow(pinRaw, null, "FAILED", radError));
        failed++;
      } else if (!validPincode(pinRaw)) {
        outputRows.push(
          createEmptyRow(
            pinRaw,
            radius,
            "FAILED",
            "Invalid Indian pincode — must be 6 digits and not start with 0"
          )
        );
        failed++;
      } else {
        try {
          // Combined search checks cache & geocodes if necessary
          const res = await combinedSearch(null, pinRaw, radius || job.radius_km, job.user_email, 5);
          outputRows.push(createResultRow(pinRaw, radius || job.radius_km, res));
          processed++;
        } catch (err: any) {
          outputRows.push(createEmptyRow(pinRaw, radius, "FAILED", err.message || "Search failed"));
          failed++;
        }
      }

      // Periodically update progress
      if ((i + 1) % 10 === 0 || i === rows.length - 1) {
        job.processed_rows = processed;
        job.failed_rows = failed;
        await job.save();
      }
    }

    // Write output Excel file
    fs.mkdirSync(path.resolve(OUTPUT_DIR), { recursive: true });
    const outputFileName = `output_${jobId}.xlsx`;
    const outputPath = path.join(path.resolve(OUTPUT_DIR), outputFileName);

    const outSheet = XLSX.utils.json_to_sheet(outputRows, { header: OUTPUT_COLUMNS });
    const outBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(outBook, outSheet, "MediReach Network Search");
    XLSX.writeFile(outBook, outputPath);

    job.status = "done";
    job.output_path = path.relative(process.cwd(), outputPath);
    job.finished_at = new Date();
    await job.save();
  } catch (err: any) {
    console.error("Bulk process job failed:", jobId, err);
    job.status = "failed";
    job.error = err.message || "Internal processing error";
    job.finished_at = new Date();
    await job.save();
  }
}
