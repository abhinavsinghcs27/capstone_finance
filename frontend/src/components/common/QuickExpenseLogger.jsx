import { useState, useEffect, useRef } from "react";
import {
  Mic,
  MicOff,
  Sparkles,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowRight,
  Calendar,
  Tag,
  DollarSign,
  FileText,
} from "lucide-react";
import api from "../../services/api";

const CATEGORY_KEYWORDS = {
  Salary: ["salary", "stipend", "paycheck", "wages", "bonus"],
  Income: ["received", "credited", "cashback", "refund", "dividend", "freelance"],
  Housing: ["rent", "maintenance", "landlord", "flat", "apartment", "society"],
  Food: ["groceries", "grocery", "blinkit", "zepto", "instamart", "vegetables", "milk", "supermarket"],
  Dining: ["dinner", "lunch", "breakfast", "coffee", "starbucks", "cafe", "zomato", "swiggy", "pizza", "burger", "restaurant", "mcdonalds", "kfc", "dominos"],
  Transport: ["uber", "ola", "auto", "metro", "cab", "petrol", "diesel", "fuel", "flight", "train", "toll", "rapido"],
  Utilities: ["electricity", "wifi", "broadband", "airtel", "jio", "water bill", "gas", "cylinder", "recharge"],
  Shopping: ["amazon", "flipkart", "myntra", "clothes", "shoes", "shopping", "mall", "electronics"],
  Investment: ["sip", "invested", "mutual fund", "stocks", "groww", "zerodha", "gold", "etf", "fd", "deposit"],
  Entertainment: ["movie", "cinema", "pvr", "netflix", "spotify", "prime", "concert", "game", "gaming"],
};

export default function QuickExpenseLogger({ isOpen, onClose, onTransactionAdded }) {
  const [inputText, setInputText] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [parsedData, setParsedData] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const recognitionRef = useRef(null);

  // Initialize Web Speech API
  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (SpeechRecognition) {
      setSpeechSupported(true);
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = "en-IN";

      recognition.onstart = () => {
        setIsListening(true);
        setErrorMsg("");
      };

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInputText(transcript);
        parseNaturalLanguage(transcript);
        setIsListening(false);
      };

      recognition.onerror = (event) => {
        console.warn("Speech recognition error:", event.error);
        setIsListening(false);
        if (event.error === "not-allowed") {
          setErrorMsg("Microphone permission was denied.");
        } else if (event.error !== "no-speech") {
          setErrorMsg(`Voice input error: ${event.error}`);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  // Parse natural language query into transaction details
  const parseNaturalLanguage = (text) => {
    if (!text || !text.trim()) {
      setParsedData(null);
      return;
    }

    const lower = text.toLowerCase();

    // 1. Extract Amount
    let amount = 0;
    // Look for patterns like "450", "₹500", "1.5k", "25,000", "5000 rs", "rs 500"
    const amountMatch = lower.match(/(?:rs\.?|inr|₹)?\s*(\d+(?:,\d+)*(?:\.\d+)?)\s*(?:k\b|thousand\b)?/i);
    if (amountMatch) {
      let rawNum = amountMatch[1].replace(/,/g, "");
      let val = parseFloat(rawNum);
      if (lower.includes(`${amountMatch[1]}k`) || lower.includes(`${amountMatch[1]} k`)) {
        val *= 1000;
      }
      amount = isNaN(val) ? 0 : val;
    }

    // 2. Extract Type
    let type = "expense";
    if (
      lower.includes("salary") ||
      lower.includes("received") ||
      lower.includes("credited") ||
      lower.includes("earned") ||
      lower.includes("cashback")
    ) {
      type = "income";
    } else if (
      lower.includes("sip") ||
      lower.includes("invested") ||
      lower.includes("mutual fund") ||
      lower.includes("stock") ||
      lower.includes("etf") ||
      lower.includes("gold")
    ) {
      type = "investment";
    }

    // 3. Extract Category
    let category = type === "income" ? "Salary" : type === "investment" ? "Investment" : "Other";
    for (const [catName, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
      if (keywords.some((k) => lower.includes(k))) {
        category = catName;
        break;
      }
    }

    // 4. Extract Date
    const today = new Date();
    let dateStr = today.toISOString().slice(0, 10);
    if (lower.includes("yesterday")) {
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      dateStr = yesterday.toISOString().slice(0, 10);
    }

    // 5. Clean Description
    let desc = text
      .replace(/(?:spent|paid|bought|ordered|transferred|invested|received|credited|for|on|rs\.?|inr|₹|\d+(?:,\d+)*(?:\.\d+)?|yesterday|today|to)/gi, "")
      .replace(/\s+/g, " ")
      .trim();

    if (!desc || desc.length < 2) {
      desc = category;
    }
    // Capitalize first letter
    desc = desc.charAt(0).toUpperCase() + desc.slice(1);

    setParsedData({
      description: desc,
      amount: amount > 0 ? amount : "",
      category,
      type,
      date: dateStr,
    });
  };

  const toggleListening = () => {
    if (!speechSupported) {
      setErrorMsg("Speech recognition is not supported in this browser. Please type your expense.");
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      setErrorMsg("");
      try {
        recognitionRef.current?.start();
      } catch (err) {
        console.error("Speech start error:", err);
      }
    }
  };

  const handleInputChange = (e) => {
    const val = e.target.value;
    setInputText(val);
    parseNaturalLanguage(val);
  };

  const handleFieldChange = (field, val) => {
    setParsedData((prev) => ({
      ...prev,
      [field]: val,
    }));
  };

  const handleSaveTransaction = async () => {
    if (!parsedData || !parsedData.description || !parsedData.amount || Number(parsedData.amount) <= 0) {
      setErrorMsg("Please ensure description and a positive amount are specified.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");

    try {
      const savedUser = JSON.parse(localStorage.getItem("user") || "{}");
      const email = savedUser.email || "";

      const payload = {
        email,
        description: parsedData.description.trim(),
        amount: Number(parsedData.amount),
        type: parsedData.type,
        category: parsedData.category,
        date: parsedData.date,
        source: "Voice / Natural Language",
      };

      const res = await api.post("/user-data/transactions/new", payload);
      if (res.data?.success && res.data.transaction) {
        setFeedbackMsg("Transaction recorded successfully!");
        onTransactionAdded?.(res.data.transaction);
        setTimeout(() => {
          setFeedbackMsg("");
          setInputText("");
          setParsedData(null);
          onClose();
        }, 1200);
      } else {
        throw new Error(res.data?.message || "Failed to save transaction.");
      }
    } catch (err) {
      console.error("Error saving quick transaction:", err);
      setErrorMsg(err.response?.data?.message || err.message || "Failed to record transaction.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl transition-all dark:border-slate-800 dark:bg-[#0c1626]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400">
              <Sparkles size={18} />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#07111f] dark:text-white">Quick Expense & Income</h3>
              <p className="text-xs text-slate-400">Speak or type naturally in plain English</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X size={16} />
          </button>
        </div>

        {/* Voice & Input Controls */}
        <div className="mt-5 space-y-4">
          <div className="relative">
            <input
              type="text"
              value={inputText}
              onChange={handleInputChange}
              placeholder='e.g. "Spent 450 on Uber to office today" or "Paid 1200 for groceries"'
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3.5 pl-4 pr-14 text-xs font-medium text-[#07111f] outline-none transition focus:border-emerald-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:focus:border-emerald-500"
            />
            <button
              type="button"
              onClick={toggleListening}
              title={isListening ? "Stop listening" : "Click to speak"}
              className={`absolute right-2.5 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-xl transition ${
                isListening
                  ? "animate-pulse bg-rose-500 text-white shadow-lg shadow-rose-500/30"
                  : "bg-emerald-600 text-white hover:bg-emerald-700 shadow-md shadow-emerald-600/20"
              }`}
            >
              {isListening ? <MicOff size={16} /> : <Mic size={16} />}
            </button>
          </div>

          {isListening && (
            <div className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
              <span>Listening... Speak clearly (e.g. "Paid 650 for dinner at Starbucks")</span>
            </div>
          )}

          {errorMsg && (
            <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300">
              <AlertCircle size={15} className="shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {feedbackMsg && (
            <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
              <CheckCircle2 size={16} className="text-emerald-600 dark:text-emerald-400" />
              <span>{feedbackMsg}</span>
            </div>
          )}

          {/* Parsed Structure Preview */}
          {parsedData && (
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3 dark:border-slate-800 dark:bg-slate-900/50">
              <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider">
                <span>AI Parsed Entry</span>
                <span className="text-emerald-600 dark:text-emerald-400">Ready to Confirm</span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Description</label>
                  <input
                    type="text"
                    value={parsedData.description}
                    onChange={(e) => handleFieldChange("description", e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2 text-xs font-bold text-[#07111f] dark:border-slate-800 dark:bg-[#0c1626] dark:text-white"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Amount (₹)</label>
                  <input
                    type="number"
                    value={parsedData.amount}
                    onChange={(e) => handleFieldChange("amount", e.target.value)}
                    placeholder="0"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2 text-xs font-bold text-[#07111f] dark:border-slate-800 dark:bg-[#0c1626] dark:text-white"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Type</label>
                  <select
                    value={parsedData.type}
                    onChange={(e) => handleFieldChange("type", e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2 text-xs font-semibold text-[#07111f] dark:border-slate-800 dark:bg-[#0c1626] dark:text-white"
                  >
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                    <option value="investment">Investment</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Category</label>
                  <input
                    type="text"
                    value={parsedData.category}
                    onChange={(e) => handleFieldChange("category", e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2 text-xs font-semibold text-[#07111f] dark:border-slate-800 dark:bg-[#0c1626] dark:text-white"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setParsedData(null)}
                  className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={handleSaveTransaction}
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50 transition"
                >
                  {isSubmitting ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <CheckCircle2 size={14} />
                  )}
                  Save to Ledger
                </button>
              </div>
            </div>
          )}

          {/* Quick Example Suggestions */}
          {!parsedData && (
            <div className="space-y-1.5 pt-2">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Try saying or typing:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  "Spent 450 on Uber today",
                  "1200 for groceries at Blinkit",
                  "Received 85000 monthly salary",
                  "5000 SIP in Nifty Index Fund",
                  "Paid 22000 rent to landlord",
                ].map((sample, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setInputText(sample);
                      parseNaturalLanguage(sample);
                    }}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-emerald-500/50"
                  >
                    "{sample}"
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
