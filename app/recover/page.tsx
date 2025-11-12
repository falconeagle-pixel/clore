"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { loadWordlist, validateMnemonic, restoreWallet } from "../utils/wallet-restore";

export default function RecoverWallet() {
  const [mnemonic, setMnemonic] = useState("");
  const [wordlist, setWordlist] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isLoadingWordlist, setIsLoadingWordlist] = useState(true);

  useEffect(() => {
    const loadWords = async () => {
      try {
        const words = await loadWordlist();
        setWordlist(words);
      } catch (err) {
        console.error("Failed to load wordlist:", err);
      } finally {
        setIsLoadingWordlist(false);
      }
    };
    loadWords();
  }, []);

  const handleNext = async () => {
    setError("");
    
    if (!mnemonic.trim()) {
      setError("Please enter your recovery phrase.");
      return;
    }

    // Validate mnemonic
    const validation = validateMnemonic(mnemonic, wordlist);
    if (!validation.isValid) {
      setError(validation.error);
      return;
    }

    setLoading(true);
    try {
      const words = mnemonic.trim().split(/\s+/);
      const result = await restoreWallet(words, { wordlist });
      
      if (result.success) {
        // Wallet restore successful - redirect happens in restoreWallet function
      }
    } catch (err: any) {
      setError(err.message || "An error occurred while restoring your wallet. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#0d0d0d] flex justify-center items-center px-6">
      <div className="bg-neutral-900/90 border border-neutral-700 rounded-xl p-8 w-full max-w-lg shadow-[0_0_20px_rgba(255,0,0,0.15)] backdrop-blur-md">
        {/* Step */}
        <p className="text-center text-neutral-400 text-sm mb-2">Step 1/3</p>

        {/* Title */}
        <h2 className="text-white text-2xl font-semibold text-center mb-6">
          Recover Existing Wallet
        </h2>

        {/* Input */}
        <textarea
          value={mnemonic}
          onChange={(e) => {
            setMnemonic(e.target.value);
            setError(""); // Clear error when user types
          }}
          placeholder="Enter your recovery phrase (12, 15, 24, or 27 words)"
          rows={4}
          disabled={isLoadingWordlist || loading}
          className="w-full p-3 rounded-lg bg-black text-neutral-200 border border-neutral-700 focus:border-red-600 focus:outline-none mb-4 disabled:opacity-50 disabled:cursor-not-allowed"
        />

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30">
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        {/* Warning */}
        <div className="text-center mb-6">
          <p className="text-red-500 font-medium text-sm">
            ⚠ DO NOT share your recovery phrase with ANYONE.
          </p>
          <p className="text-neutral-400 text-xs mt-1">
            Always be aware of phishing attempts.
          </p>
        </div>

        {/* Next Button */}
        <button
          onClick={handleNext}
          disabled={isLoadingWordlist || loading}
          className="w-full bg-red-600 hover:bg-red-700 text-white font-medium py-3 rounded-lg transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Restoring..." : isLoadingWordlist ? "Loading..." : "Restore Wallet"}
        </button>

        {/* Back */}
        <Link
          href="/"
          className="block mt-4 text-center text-neutral-500 text-sm hover:text-neutral-300 transition"
        >
          ← Back
        </Link>
      </div>
    </div>
  );
}
