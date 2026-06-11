"use client";

import { useState } from "react";
import SearchForm, { SearchParams } from "@/components/SearchForm";
import ResultsGrid from "@/components/ResultsGrid";
import { PartListing } from "@/types/listing";

export default function Home() {
  const [results, setResults] = useState<PartListing[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);
  const [lastQuery, setLastQuery] = useState<SearchParams | null>(null);

  async function handleSearch(params: SearchParams) {
    setLoading(true);
    setError(null);
    setResults([]);
    setSearched(true);
    setLastQuery(params);

    try {
      const qs = new URLSearchParams({
        make: params.make,
        model: params.model,
        year: params.year,
        part: params.part,
        location: params.location || "",
      });
      const res = await fetch(`/api/search?${qs}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Search failed");
      setResults(data.results);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 py-5 px-6">
        <div className="max-w-6xl mx-auto flex items-center gap-3">
          <div className="text-3xl">🔧</div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">UsedParts Finder</h1>
            <p className="text-sm text-slate-400">Search Craigslist, Facebook Marketplace & more</p>
          </div>
        </div>
      </header>

      {/* Search */}
      <main className="max-w-6xl mx-auto px-6 py-10">
        <SearchForm onSearch={handleSearch} loading={loading} />

        {/* Status */}
        {loading && (
          <div className="mt-10 text-center">
            <div className="inline-flex items-center gap-3 bg-slate-800 rounded-xl px-6 py-4 text-slate-300">
              <svg className="animate-spin w-5 h-5 text-blue-400" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Scouring marketplaces for your part…
            </div>
          </div>
        )}

        {error && (
          <div className="mt-8 bg-red-950/60 border border-red-700 rounded-xl px-6 py-4 text-red-300">
            ⚠️ {error}
          </div>
        )}

        {!loading && searched && results.length === 0 && !error && (
          <div className="mt-12 text-center text-slate-400">
            <div className="text-5xl mb-4">🔍</div>
            <p className="text-lg">No listings found for that search.</p>
            <p className="text-sm mt-1">Try a broader part name or different location.</p>
          </div>
        )}

        {results.length > 0 && (
          <div className="mt-8">
            <p className="text-slate-400 text-sm mb-4">
              Found <span className="text-white font-semibold">{results.length}</span> listings
              {lastQuery && (
                <> for <span className="text-blue-400">{lastQuery.year} {lastQuery.make} {lastQuery.model} — {lastQuery.part}</span></>
              )}
            </p>
            <ResultsGrid results={results} />
          </div>
        )}
      </main>

      <footer className="mt-20 border-t border-slate-800 py-6 text-center text-slate-600 text-xs">
        UsedParts Finder aggregates public listings. Verify parts before purchasing.
      </footer>
    </div>
  );
}
