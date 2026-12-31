"use client";

import { useEffect, useState } from "react";
import { Trash2, RefreshCw } from "lucide-react";
import type { HistorySummary } from "@/lib/engine";

export default function HistoryPage() {
  const [items, setItems] = useState<HistorySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/history?limit=40");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      setItems(data.items || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load history");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetch("/api/history?limit=40")
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
        if (active) setItems(data.items || []);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Failed to load history");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function removeItem(id: number) {
    const res = await fetch(`/api/history?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((item) => item.id !== id));
    }
  }

  return (
    <div className="wrap space-y-6">
      <section className="panel p-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Audit history</h1>
          <p className="text-sm" style={{ color: "var(--muted)" }}>
            Persisted SQLite runs from data/aeo_pulse.db for longitudinal score deltas.
          </p>
        </div>
        <button
          type="button"
          onClick={refreshHistory}
          className="btn-secondary px-3.5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </button>
      </section>

      {error && (
        <div
          role="alert"
          className="p-3 rounded text-sm border"
          style={{ backgroundColor: "var(--fail-bg)", color: "var(--fail)", borderColor: "var(--fail)" }}
        >
          {error}
        </div>
      )}

      <section className="panel overflow-hidden">
        {loading ? (
          <div className="p-6 text-sm" style={{ color: "var(--muted)" }}>
            Loading saved audits…
          </div>
        ) : items.length === 0 ? (
          <div className="p-6 text-sm" style={{ color: "var(--muted)" }}>
            No audits persisted yet. Run an audit from the home page to populate SQLite history.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b" style={{ borderColor: "var(--border)", color: "var(--muted)" }}>
                  <th className="p-3 font-medium">URL</th>
                  <th className="p-3 font-medium">Overall</th>
                  <th className="p-3 font-medium">Extract</th>
                  <th className="p-3 font-medium">Cite</th>
                  <th className="p-3 font-medium">Schema</th>
                  <th className="p-3 font-medium">AI Acc</th>
                  <th className="p-3 font-medium">Tech</th>
                  <th className="p-3 font-medium">llms.txt</th>
                  <th className="p-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((row) => (
                  <tr key={row.id} className="border-b" style={{ borderColor: "var(--border)" }}>
                    <td className="p-3 mono max-w-xs truncate">{row.url}</td>
                    <td className="p-3 mono font-bold">
                      {row.overall_score} ({row.grade})
                    </td>
                    <td className="p-3 mono">{row.extractability}</td>
                    <td className="p-3 mono">{row.citation_worthiness}</td>
                    <td className="p-3 mono">{row.structured_data}</td>
                    <td className="p-3 mono">{row.ai_accessibility}</td>
                    <td className="p-3 mono">{row.technical_seo}</td>
                    <td className="p-3 mono">{row.llms_valid ? "Valid" : "No"}</td>
                    <td className="p-3 text-right">
                      <button
                        type="button"
                        aria-label={`Delete audit ${row.id}`}
                        onClick={() => removeItem(row.id)}
                        className="btn-secondary p-1.5 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
