"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";

export default function BulkUpload() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [radius, setRadius] = useState(20);
  const [loading, setLoading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const fetchJobs = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("/api/uploads", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        setJobs(data);
      }
    } catch (err) {}
  };

  useEffect(() => {
    fetchJobs();
    const interval = setInterval(fetchJobs, 5000); // Poll job statuses every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError("");
    setSuccessMsg("");

    if (!selectedFile) {
      setUploadError("Please select a file to upload.");
      return;
    }

    const fd = new FormData();
    fd.append("file", selectedFile);
    fd.append("radius_km", String(radius));

    setLoading(true);

    try {
      const token = localStorage.getItem("token");
      const res = await fetch("/api/uploads", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Upload failed");
      }

      setSuccessMsg("File uploaded and queued for processing successfully!");
      setSelectedFile(null);
      fetchJobs();
    } catch (err: any) {
      setUploadError(err.message || "Failed to upload file.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (jobId: string, filename: string) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/uploads/${jobId}/download`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.detail || "Download failed");
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename.replace(/\.[^/.]+$/, "") + "_with_results.xlsx";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      alert(err.message || "Download failed. File might not be ready.");
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8 text-[#0E2A32]">
        
        {/* Upload Form Block */}
        <div className="bg-white border border-[#DBE7E4] rounded-2xl p-6 shadow-sm">
          <h2 className="text-lg font-bold mb-4">Upload Bulk Pincodes File</h2>
          <p className="text-xs text-[#41626D] mb-6">
            Upload an Excel (.xlsx, .xls) or CSV file containing a list of customer addresses and pincodes. The network search matches every row to the nearest local laboratories and phlebotomists.
          </p>

          <form onSubmit={handleUploadSubmit} className="flex flex-wrap items-end gap-4">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-xs font-semibold text-[#41626D] mb-1">Select Excel / CSV File</label>
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                className="w-full text-sm bg-white text-[#0E2A32] border border-[#DBE7E4] rounded-lg px-3 py-2 cursor-pointer focus:outline-none"
              />
            </div>
            
            <div className="w-[180px]">
              <label className="block text-xs font-semibold text-[#41626D] mb-1">Default Search Radius</label>
              <select
                value={radius}
                onChange={(e) => setRadius(parseInt(e.target.value))}
                className="w-full px-3 py-2 border border-[#DBE7E4] rounded-[9px] text-[15px] focus:outline-[#0F766E] bg-white text-[#0E2A32]"
              >
                <option value="20">Within 20 km</option>
                <option value="30">Within 30 km</option>
                <option value="50">Within 50 km</option>
                <option value="100">Within 100 km</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn primary bg-[#0F766E] hover:bg-[#0B5D57] border border-[#0F766E] text-white font-bold px-6 py-2.5 rounded-[10px] text-sm cursor-pointer disabled:opacity-50"
            >
              {loading ? "Uploading..." : "Upload File"}
            </button>
          </form>

          {uploadError && (
            <div className="bg-red-50 text-red-600 border border-red-200 text-xs font-semibold p-3 rounded-lg mt-4">
              {uploadError}
            </div>
          )}

          {successMsg && (
            <div className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold p-3 rounded-lg mt-4">
              {successMsg}
            </div>
          )}
        </div>

        {/* Upload Jobs List Block */}
        <div className="bg-white border border-[#DBE7E4] rounded-2xl p-6 shadow-sm">
          <h3 className="font-bold text-base mb-4">Bulk geocoding queue</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#DBE7E4] text-[#41626D]">
                  <th className="pb-3 font-semibold">Filename</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold">Progress</th>
                  <th className="pb-3 font-semibold">Stats</th>
                  <th className="pb-3 font-semibold">Requested By</th>
                  <th className="pb-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DBE7E4]">
                {jobs.map((j) => (
                  <tr key={j.job_id}>
                    <td className="py-4 font-bold text-[#0E2A32] max-w-[200px] truncate">{j.filename}</td>
                    <td className="py-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        j.status === "done" ? "bg-emerald-50 text-emerald-700" :
                        j.status === "failed" ? "bg-red-50 text-red-600" : "bg-amber-50 text-amber-800"
                      }`}>
                        {j.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-4 min-w-[120px]">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-[#DBE7E4] rounded-full overflow-hidden">
                          <div className="h-full bg-[#0F766E]" style={{ width: `${j.progress_pct}%` }}></div>
                        </div>
                        <span className="font-bold text-[#0E2A32]">{j.progress_pct}%</span>
                      </div>
                    </td>
                    <td className="py-4 text-[#41626D]">
                      {j.status === "done" || j.status === "processing" ? (
                        <span>Processed: {j.processed_rows}/{j.total_rows} • Failures: {j.failed_rows}</span>
                      ) : j.status === "failed" ? (
                        <span className="text-red-600">{j.error}</span>
                      ) : (
                        <span>Queued...</span>
                      )}
                    </td>
                    <td className="py-4 text-[#41626D]">{j.user}</td>
                    <td className="py-4">
                      {j.status === "done" ? (
                        <button
                          onClick={() => handleDownload(j.job_id, j.filename)}
                          className="px-2.5 py-1 bg-[#E1F1EF] hover:bg-[#0F766E] hover:text-white text-[#0F766E] border-none font-bold rounded-lg transition-all-200 cursor-pointer"
                        >
                          Download Results
                        </button>
                      ) : (
                        <span className="text-[#41626D] italic">Processing...</span>
                      )}
                    </td>
                  </tr>
                ))}
                {jobs.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-[#41626D]">No bulk jobs found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}
