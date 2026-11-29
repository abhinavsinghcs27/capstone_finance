import { useState, useRef } from "react";
import {
  Upload,
  FileSpreadsheet,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  TrendingUp,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
  Building2,
  PieChart,
} from "lucide-react";
import api from "../../services/api";

function formatCurrency(val) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(val || 0);
}

export default function PortfolioUploadModal({ isOpen, onClose, userEmail, onSyncSuccess }) {
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [error, setError] = useState("");
  const [parsedData, setParsedData] = useState(null);
  const [replaceExisting, setReplaceExisting] = useState(true);
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0];
    if (selected) {
      validateAndSetFile(selected);
    }
  };

  const validateAndSetFile = (f) => {
    setError("");
    const ext = f.name.split(".").pop()?.toLowerCase();
    if (!["csv", "xlsx", "xls"].includes(ext)) {
      setError("Please select a CSV or Excel (.xlsx, .xls) holdings file.");
      return;
    }
    setFile(f);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleUploadAndParse = async () => {
    if (!file) {
      setError("Please select a broker holdings file first.");
      return;
    }

    setIsUploading(true);
    setError("");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await api.post("/user-data/portfolio/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.data?.success && res.data.holdings) {
        setParsedData(res.data);
      } else {
        throw new Error(res.data?.message || "Failed to parse portfolio statement.");
      }
    } catch (err) {
      console.error("Upload error:", err);
      setError(err.response?.data?.message || err.message || "Failed to parse portfolio statement.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleConfirmSync = async () => {
    if (!parsedData?.holdings || !userEmail) {
      setError("Missing user email or parsed holdings.");
      return;
    }

    setIsSyncing(true);
    setError("");

    try {
      const res = await api.post("/user-data/portfolio/sync", {
        email: userEmail,
        holdings: parsedData.holdings,
        broker: parsedData.broker || "Groww",
        replace: replaceExisting,
      });

      if (res.data?.success) {
        onSyncSuccess?.(res.data);
        handleClose();
      } else {
        throw new Error(res.data?.message || "Failed to sync portfolio to profile.");
      }
    } catch (err) {
      console.error("Sync error:", err);
      setError(err.response?.data?.message || err.message || "Failed to commit holdings.");
    } finally {
      setIsSyncing(false);
    }
  };

  const handleClose = () => {
    setFile(null);
    setParsedData(null);
    setError("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0b1727] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/50 px-6 py-5 dark:border-slate-800 dark:bg-[#07111f]/60">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <FileSpreadsheet size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#07111f] dark:text-white flex items-center gap-2">
                Import Broker Portfolio
                {parsedData?.broker && (
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                    {parsedData.broker} Detected
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Upload your holdings statement from Groww, Upstox, or Zerodha (.csv, .xlsx)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {error && (
            <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-semibold text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
              <AlertCircle size={16} className="shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
              <span>{error}</span>
            </div>
          )}

          {!parsedData ? (
            /* ================= STEP 1: UPLOAD ================= */
            <div className="space-y-6">
              {/* Drag and Drop Box */}
              <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onClick={() => fileInputRef.current?.click()}
                className="group flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-slate-200 bg-slate-50/50 p-10 text-center transition hover:border-emerald-500 hover:bg-emerald-50/20 dark:border-slate-800 dark:bg-[#07111f]/40 dark:hover:border-emerald-500/60 cursor-pointer"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  onChange={handleFileChange}
                  className="hidden"
                />

                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-emerald-600 shadow-sm transition group-hover:scale-105 dark:bg-slate-800 dark:text-emerald-400">
                  <Upload size={28} />
                </div>

                <h3 className="mt-4 text-sm font-bold text-[#07111f] dark:text-white">
                  {file ? file.name : "Click to select or drag and drop your holdings file"}
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  {file
                    ? `${(file.size / 1024).toFixed(1)} KB ready to parse`
                    : "Supports Groww (.xlsx, .csv), Upstox (.csv, .xlsx), Zerodha Console (.xlsx, .csv)"}
                </p>

                {file && (
                  <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 size={13} />
                    File Selected
                  </span>
                )}
              </div>

              {/* Supported Brokers Guide */}
              <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-[#07111f]/40">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                  How to export from your broker:
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
                  <div className="rounded-xl border border-slate-200/60 bg-white p-3 dark:border-slate-800 dark:bg-[#0b1727]">
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">Groww</span>
                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                      Profile &rarr; Reports &rarr; <strong>Holdings Report</strong> (.xlsx or .csv)
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200/60 bg-white p-3 dark:border-slate-800 dark:bg-[#0b1727]">
                    <span className="font-bold text-blue-600 dark:text-blue-400">Upstox</span>
                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                      Account &rarr; Reports &rarr; <strong>Holdings</strong> &rarr; Export to CSV
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200/60 bg-white p-3 dark:border-slate-800 dark:bg-[#0b1727]">
                    <span className="font-bold text-indigo-600 dark:text-indigo-400">Zerodha</span>
                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                      Console &rarr; Portfolio &rarr; <strong>Holdings</strong> &rarr; Download XLSX
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* ================= STEP 2: PREVIEW & SYNC ================= */
            <div className="space-y-6">
              {/* Summary Metrics Banner */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-[#07111f]">
                  <p className="text-[11px] font-semibold text-slate-400 uppercase">Holdings Found</p>
                  <p className="mt-1 text-xl font-black text-[#07111f] dark:text-white">
                    {parsedData.holdings_count}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-[#07111f]">
                  <p className="text-[11px] font-semibold text-slate-400 uppercase">Total Invested</p>
                  <p className="mt-1 text-xl font-black text-[#07111f] dark:text-white">
                    {formatCurrency(parsedData.summary.total_invested)}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-[#07111f]">
                  <p className="text-[11px] font-semibold text-slate-400 uppercase">Current Value</p>
                  <p className="mt-1 text-xl font-black text-emerald-600 dark:text-emerald-400">
                    {formatCurrency(parsedData.summary.total_current_value)}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-[#07111f]">
                  <p className="text-[11px] font-semibold text-slate-400 uppercase">Unrealized P&L</p>
                  <p
                    className={`mt-1 text-xl font-black ${
                      parsedData.summary.total_pnl >= 0
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-rose-600 dark:text-rose-400"
                    }`}
                  >
                    {parsedData.summary.total_pnl >= 0 ? "+" : ""}
                    {formatCurrency(parsedData.summary.total_pnl)} ({parsedData.summary.total_pnl_pct}%)
                  </p>
                </div>
              </div>

              {/* Parsed Holdings Table */}
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#07111f]">
                <div className="border-b border-slate-100 bg-slate-50/60 px-5 py-3 dark:border-slate-800 dark:bg-[#07111f]/60">
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Parsed Assets Preview ({parsedData.holdings.length} items)
                  </h4>
                </div>

                <div className="max-h-[300px] overflow-y-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="sticky top-0 bg-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:bg-slate-900">
                      <tr>
                        <th className="px-4 py-2.5">Instrument / Stock</th>
                        <th className="px-3 py-2.5">Type</th>
                        <th className="px-3 py-2.5 text-right">Quantity</th>
                        <th className="px-3 py-2.5 text-right">Avg Buy Price</th>
                        <th className="px-3 py-2.5 text-right">Invested</th>
                        <th className="px-4 py-2.5 text-right">Current Value</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {parsedData.holdings.map((h, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                          <td className="px-4 py-2.5">
                            <span className="font-bold text-[#07111f] dark:text-white block truncate max-w-[200px]">
                              {h.name}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono">{h.symbol}</span>
                          </td>
                          <td className="px-3 py-2.5">
                            <span className="inline-block rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                              {h.asset_type}
                            </span>
                          </td>
                          <td className="px-3 py-2.5 text-right font-medium text-slate-700 dark:text-slate-300">
                            {h.quantity}
                          </td>
                          <td className="px-3 py-2.5 text-right font-medium text-slate-700 dark:text-slate-300">
                            ₹{h.avg_buy_price.toLocaleString("en-IN")}
                          </td>
                          <td className="px-3 py-2.5 text-right font-medium text-slate-700 dark:text-slate-300">
                            {formatCurrency(h.invested)}
                          </td>
                          <td className="px-4 py-2.5 text-right font-bold text-emerald-600 dark:text-emerald-400">
                            {formatCurrency(h.current_value)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Options */}
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="replaceExisting"
                  checked={replaceExisting}
                  onChange={(e) => setReplaceExisting(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                <label htmlFor="replaceExisting" className="text-xs text-slate-600 dark:text-slate-300">
                  Replace existing holdings with this imported statement (recommended for full sync)
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/50 px-6 py-4 dark:border-slate-800 dark:bg-[#07111f]/60">
          {parsedData ? (
            <button
              type="button"
              onClick={() => setParsedData(null)}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Back to Upload
            </button>
          ) : (
            <button
              type="button"
              onClick={handleClose}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
          )}

          {parsedData ? (
            <button
              type="button"
              onClick={handleConfirmSync}
              disabled={isSyncing}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-bold text-[#07111f] shadow-md shadow-emerald-500/20 transition hover:bg-emerald-400 disabled:opacity-50"
            >
              {isSyncing ? <Loader2 size={15} className="animate-spin" /> : <ShieldCheck size={15} />}
              {isSyncing ? "Syncing Portfolio..." : "Confirm & Sync to FinArtha"}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleUploadAndParse}
              disabled={!file || isUploading}
              className="inline-flex items-center gap-2 rounded-xl bg-[#07111f] px-5 py-2.5 text-xs font-bold text-white shadow-md transition hover:bg-slate-800 dark:bg-emerald-500 dark:text-[#07111f] dark:hover:bg-emerald-400 disabled:opacity-50"
            >
              {isUploading ? <Loader2 size={15} className="animate-spin" /> : <ArrowRight size={15} />}
              {isUploading ? "Parsing Statement..." : "Upload & Parse Statement"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
