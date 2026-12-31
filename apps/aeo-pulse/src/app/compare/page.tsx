"use client";

import { useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import type { CompareReport } from "@/lib/engine";

export default function ComparePage() {
  const [primaryUrl, setPrimaryUrl] = useState("https://example.com");
  const [competitorUrl, setCompetitorUrl] = useState("https://llmstxt.org");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [comparison, setComparison] = useState<CompareReport | null>(null);

  async function handleCompare(e: React.FormEvent) {
    e.preventDefault();
    if (!primaryUrl.trim() || !competitorUrl.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          primaryUrl: primaryUrl.trim(),
          competitorUrl: competitorUrl.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      setComparison(data.comparison);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Comparison failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="wrap space-y-6">
      <section className="panel p-6 space-y-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold">Competitor AEO/GEO benchmark</h1>
          <p className="text-sm" style={{ color: "var(--muted)" }}>
            Compare your target URL head-to-head against a competitor across all five AI search readiness layers.
          </p>
        </div>

        <form onSubmit={handleCompare} className="grid md:grid-cols-[1fr_1fr_auto] gap-3">
          <input
            type="text"
            aria-label="Primary URL"
            value={primaryUrl}
            onChange={(e) => setPrimaryUrl(e.target.value)}
            placeholder="Your URL"
            className="px-3.5 py-2.5 rounded-lg border text-sm mono"
            style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
          />
          <input
            type="text"
            aria-label="Competitor URL"
            value={competitorUrl}
            onChange={(e) => setCompetitorUrl(e.target.value)}
            placeholder="Competitor URL"
            className="px-3.5 py-2.5 rounded-lg border text-sm mono"
            style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
          />
          <button
            type="submit"
            disabled={loading}
            className="btn-primary px-5 py-2.5 text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <ArrowLeftRight className="w-4 h-4" />
            <span>{loading ? "Comparing..." : "Run diff"}</span>
          </button>
        </form>

        {error && (
          <div
            role="alert"
            className="p-3 rounded text-sm border"
            style={{ backgroundColor: "var(--fail-bg)", color: "var(--fail)", borderColor: "var(--fail)" }}
          >
            {error}
          </div>
        )}
      </section>

      {comparison && (
        <section className="panel p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">
                Overall delta: {comparison.overall_delta >= 0 ? `+${comparison.overall_delta}` : comparison.overall_delta} pts
              </h2>
              <p className="text-xs mono" style={{ color: "var(--muted)" }}>
                Leader: {comparison.winner}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b text-xs" style={{ borderColor: "var(--border)", color: "var(--muted)" }}>
                  <th className="py-2 pr-4 font-medium">Layer</th>
                  <th className="py-2 pr-4 font-medium">Primary</th>
                  <th className="py-2 pr-4 font-medium">Competitor</th>
                  <th className="py-2 font-medium">Delta</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(comparison.layer_deltas).map(([layer, delta]) => {
                  const pScore = comparison.primary.layer_scores[layer as keyof CompareReport["primary"]["layer_scores"]];
                  const cScore = comparison.competitor.layer_scores[layer as keyof CompareReport["competitor"]["layer_scores"]];
                  return (
                    <tr key={layer} className="border-b" style={{ borderColor: "var(--border)" }}>
                      <td className="py-2.5 pr-4 font-medium">{layer.replace("_", " ")}</td>
                      <td className="py-2.5 pr-4 mono">{pScore}</td>
                      <td className="py-2.5 pr-4 mono">{cScore}</td>
                      <td
                        className="py-2.5 mono font-semibold"
                        style={{ color: delta >= 0 ? "var(--ok)" : "var(--fail)" }}
                      >
                        {delta >= 0 ? `+${delta}` : delta}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
