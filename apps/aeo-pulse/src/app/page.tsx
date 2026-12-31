"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  Download,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Search,
} from "lucide-react";
import type { AuditReport } from "@/lib/engine";

const LAYER_LABELS: Record<keyof AuditReport["layer_scores"], string> = {
  extractability: "Extractability (25%)",
  citation_worthiness: "Citation worthiness (20%)",
  structured_data: "Structured data (20%)",
  ai_accessibility: "AI accessibility (20%)",
  technical_seo: "Technical SEO (15%)",
};

function badgeStyle(score: number) {
  if (score >= 80) return { color: "var(--ok)", backgroundColor: "var(--ok-bg)" };
  if (score >= 55) return { color: "var(--warn)", backgroundColor: "var(--warn-bg)" };
  return { color: "var(--fail)", backgroundColor: "var(--fail-bg)" };
}

type DetailTab = "layers" | "crawlers" | "schema" | "technical" | "fixes";

export default function HomePage() {
  const [url, setUrl] = useState("https://example.com");
  const [checkCwv, setCheckCwv] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<AuditReport | null>(null);
  const [tab, setTab] = useState<DetailTab>("layers");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  async function handleAudit(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim()) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim(), checkCwv }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `HTTP ${res.status}`);
      }
      setReport(data.report);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to run audit");
    } finally {
      setLoading(false);
    }
  }

  async function copyText(key: string, text: string) {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  }

  function downloadMarkdown() {
    if (!report) return;
    const lines = [
      `# AEO-Pulse Report: ${report.url}`,
      `Score: ${report.overall_score}/100 (Grade ${report.grade})`,
      `Audited: ${report.audited_at}`,
      "",
      "## 5-Layer Scores",
      ...Object.entries(report.layer_scores).map(([k, v]) => `- ${k}: ${v}/100`),
      "",
      "## Priority Actions",
      ...report.remediation.actions.map((a) => `- [${a.priority}] ${a.title}: ${a.fix}`),
      "",
      "## Suggested llms.txt",
      "```markdown",
      report.remediation.snippets.llms_txt,
      "```",
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
    const href = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = href;
    a.download = "aeo-pulse-report.md";
    a.click();
    URL.revokeObjectURL(href);
  }

  return (
    <div className="wrap space-y-6">
      <section className="panel p-6 md:p-8 space-y-5">
        <div className="space-y-2 max-w-3xl">
          <h1
            className="text-2xl md:text-3xl font-bold tracking-tight"
            style={{ overflowWrap: "break-word", minWidth: 0 }}
          >
            Audit any page for AI search citations and technical SEO
          </h1>
          <p className="text-sm md:text-base" style={{ color: "var(--muted)" }}>
            Scores extractable structure, citation signals, JSON-LD entities, llms.txt, AI bot rules, and crawl hygiene.
          </p>
        </div>

        <form onSubmit={handleAudit} className="flex flex-col sm:flex-row gap-3">
          <label htmlFor="audit-url" className="sr-only">
            Target URL
          </label>
          <input
            id="audit-url"
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com"
            className="flex-1 px-3.5 py-2.5 rounded-lg border text-sm mono"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
              color: "var(--ink)",
            }}
          />
          <button
            type="submit"
            disabled={loading}
            className="btn-primary px-5 py-2.5 text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Search className="w-4 h-4" />
            <span>{loading ? "Auditing..." : "Run AEO audit"}</span>
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-4 text-xs" style={{ color: "var(--muted)" }}>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={checkCwv}
              onChange={(e) => setCheckCwv(e.target.checked)}
            />
            <span>Include Google PageSpeed mobile Web Vitals (adds ~5s)</span>
          </label>
        </div>

        {error && (
          <div
            role="alert"
            className="p-3.5 rounded-lg text-sm border"
            style={{
              backgroundColor: "var(--fail-bg)",
              color: "var(--fail)",
              borderColor: "var(--fail)",
            }}
          >
            {error}
          </div>
        )}
      </section>

      {report && (
        <div className="space-y-6">
          <section className="panel p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className="px-2.5 py-1 rounded-md text-sm font-bold mono"
                  style={badgeStyle(report.overall_score)}
                >
                  {report.overall_score}/100 (Grade {report.grade})
                </span>
                {report.score_delta !== null && report.score_delta !== undefined && (
                  <span className="text-xs mono" style={{ color: "var(--muted)" }}>
                    Delta vs last run: {report.score_delta >= 0 ? `+${report.score_delta}` : report.score_delta}
                  </span>
                )}
                {report.csr_shell_risk && (
                  <span
                    className="px-2 py-0.5 rounded text-xs font-medium"
                    style={{ backgroundColor: "var(--fail-bg)", color: "var(--fail)" }}
                  >
                    CSR shell risk
                  </span>
                )}
              </div>
              <p className="text-sm mono break-all" style={{ color: "var(--muted)" }}>
                {report.url}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={downloadMarkdown}
                className="btn-secondary px-3.5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Markdown</span>
              </button>
            </div>
          </section>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {(Object.keys(LAYER_LABELS) as Array<keyof AuditReport["layer_scores"]>).map((k) => {
              const score = report.layer_scores[k];
              return (
                <div key={k} className="panel p-4 space-y-1.5">
                  <div className="text-xs" style={{ color: "var(--muted)" }}>
                    {LAYER_LABELS[k]}
                  </div>
                  <div className="text-2xl font-bold mono" style={{ color: badgeStyle(score).color }}>
                    {score}
                  </div>
                </div>
              );
            })}
          </div>

          <section className="panel overflow-hidden">
            <div
              className="flex flex-wrap border-b px-4 gap-1"
              style={{ borderColor: "var(--border)", backgroundColor: "var(--surface-alt)" }}
              role="tablist"
            >
              {(
                [
                  ["layers", "5-Layer Evidence"],
                  ["crawlers", "AI Bots & llms.txt"],
                  ["schema", "JSON-LD Validator"],
                  ["technical", "Technical SEO"],
                  ["fixes", `Fix Pack (${report.remediation.actions.length})`],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={tab === key}
                  onClick={() => setTab(key)}
                  className="px-3.5 py-3 text-xs sm:text-sm font-medium border-b-2 cursor-pointer transition-colors"
                  style={{
                    borderColor: tab === key ? "var(--accent)" : "transparent",
                    color: tab === key ? "var(--ink)" : "var(--muted)",
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="p-6">
              {tab === "layers" && (
                <div className="grid md:grid-cols-2 gap-6 text-sm">
                  <div className="space-y-3">
                    <h2 className="font-semibold text-base">Layer 1: Extractability & Structure</h2>
                    <dl className="grid grid-cols-2 gap-2 text-xs">
                      <dt style={{ color: "var(--muted)" }}>Visible words</dt>
                      <dd className="mono">{report.word_count}</dd>
                      <dt style={{ color: "var(--muted)" }}>H2/H3 sections</dt>
                      <dd className="mono">{report.extractability.h2_h3_count}</dd>
                      <dt style={{ color: "var(--muted)" }}>Question headers</dt>
                      <dd className="mono">{report.extractability.question_header_count}</dd>
                      <dt style={{ color: "var(--muted)" }}>Direct answer leads</dt>
                      <dd className="mono">{report.extractability.direct_answer_sections}</dd>
                      <dt style={{ color: "var(--muted)" }}>Tables / Lists</dt>
                      <dd className="mono">
                        {report.extractability.tables_count} / {report.extractability.lists_count}
                      </dd>
                      <dt style={{ color: "var(--muted)" }}>Script/body ratio</dt>
                      <dd className="mono">{report.script_to_body_ratio}</dd>
                    </dl>
                  </div>

                  <div className="space-y-3">
                    <h2 className="font-semibold text-base">Layer 2: Citation Worthiness</h2>
                    <dl className="grid grid-cols-2 gap-2 text-xs">
                      <dt style={{ color: "var(--muted)" }}>Specific stats/numbers</dt>
                      <dd className="mono">{report.citation_worthiness.specific_stats_count}</dd>
                      <dt style={{ color: "var(--muted)" }}>Visible date stamp</dt>
                      <dd className="mono">{report.citation_worthiness.has_visible_date ? "Yes" : "No"}</dd>
                      <dt style={{ color: "var(--muted)" }}>Author attribution</dt>
                      <dd className="mono">{report.citation_worthiness.has_author ? "Yes" : "No"}</dd>
                      <dt style={{ color: "var(--muted)" }}>External citations</dt>
                      <dd className="mono">{report.citation_worthiness.external_citations_count}</dd>
                    </dl>
                  </div>
                </div>
              )}

              {tab === "crawlers" && (
                <div className="space-y-6 text-sm">
                  <div className="space-y-2">
                    <h2 className="font-semibold text-base">/llms.txt Validation</h2>
                    <p className="text-xs mono" style={{ color: "var(--muted)" }}>
                      {report.ai_accessibility.llms_txt.url} —{" "}
                      {report.ai_accessibility.llms_txt.valid ? "Valid" : "Missing or invalid"} (llms-full.txt:{" "}
                      {report.ai_accessibility.llms_full_present ? "Present" : "Absent"})
                    </p>
                    {report.ai_accessibility.llms_txt.issues.length > 0 && (
                      <ul className="list-disc pl-5 text-xs space-y-1" style={{ color: "var(--warn)" }}>
                        {report.ai_accessibility.llms_txt.issues.map((iss, i) => (
                          <li key={i}>{iss}</li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="space-y-2">
                    <h2 className="font-semibold text-base">AI Crawler Policy (/robots.txt)</h2>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b" style={{ borderColor: "var(--border)", color: "var(--muted)" }}>
                            <th className="py-2 pr-4 font-medium">Crawler</th>
                            <th className="py-2 pr-4 font-medium">Vendor</th>
                            <th className="py-2 pr-4 font-medium">Purpose</th>
                            <th className="py-2 font-medium">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {report.ai_accessibility.robots.bots.map((b) => (
                            <tr key={b.bot} className="border-b" style={{ borderColor: "var(--border)" }}>
                              <td className="py-2 pr-4 mono">{b.bot}</td>
                              <td className="py-2 pr-4">{b.vendor}</td>
                              <td className="py-2 pr-4" style={{ color: "var(--muted)" }}>
                                {b.role}
                              </td>
                              <td className="py-2 mono">
                                <span
                                  className="px-2 py-0.5 rounded"
                                  style={
                                    b.status === "allowed"
                                      ? { backgroundColor: "var(--ok-bg)", color: "var(--ok)" }
                                      : { backgroundColor: "var(--fail-bg)", color: "var(--fail)" }
                                  }
                                >
                                  {b.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {tab === "schema" && (
                <div className="space-y-4 text-sm">
                  <div className="flex flex-wrap gap-3 text-xs mono" style={{ color: "var(--muted)" }}>
                    <span>Blocks: {report.structured_data.block_count}</span>
                    <span>Entities: {report.structured_data.entity_count}</span>
                    <span>Entity schema: {report.structured_data.has_entity_schema ? "Yes" : "No"}</span>
                    <span>sameAs links: {report.structured_data.has_same_as ? "Yes" : "No"}</span>
                  </div>

                  {report.structured_data.parse_errors.length > 0 && (
                    <div className="p-3 rounded text-xs" style={{ backgroundColor: "var(--fail-bg)", color: "var(--fail)" }}>
                      {report.structured_data.parse_errors.join("; ")}
                    </div>
                  )}

                  {report.structured_data.entities.length === 0 ? (
                    <p className="text-xs" style={{ color: "var(--muted)" }}>
                      No JSON-LD entities found. See the Fix Pack tab for a starter Organization block.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {report.structured_data.entities.map((ent, idx) => (
                        <div key={idx} className="p-3 rounded border text-xs space-y-1" style={{ borderColor: "var(--border)" }}>
                          <div className="font-semibold mono">{ent.type}</div>
                          <div>
                            Missing required:{" "}
                            <span className="mono">
                              {ent.missing_required.length ? ent.missing_required.join(", ") : "None"}
                            </span>
                          </div>
                          <div style={{ color: "var(--muted)" }}>
                            Missing recommended:{" "}
                            <span className="mono">
                              {ent.missing_recommended.length ? ent.missing_recommended.join(", ") : "None"}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {tab === "technical" && (
                <div className="grid md:grid-cols-2 gap-6 text-xs">
                  <div className="space-y-2">
                    <h2 className="font-semibold text-sm">Crawl & Metadata</h2>
                    <dl className="grid grid-cols-2 gap-2">
                      <dt style={{ color: "var(--muted)" }}>HTTPS</dt>
                      <dd className="mono">{report.technical.https ? "Yes" : "No"}</dd>
                      <dt style={{ color: "var(--muted)" }}>Noindex flag</dt>
                      <dd className="mono">{report.technical.is_noindex ? "Blocked (noindex)" : "Indexable"}</dd>
                      <dt style={{ color: "var(--muted)" }}>Canonical tag</dt>
                      <dd className="mono break-all">{report.technical.canonical_url || "Missing"}</dd>
                      <dt style={{ color: "var(--muted)" }}>Title ({report.technical.title_length} chars)</dt>
                      <dd>{report.technical.title || "Missing"}</dd>
                      <dt style={{ color: "var(--muted)" }}>Meta desc ({report.technical.meta_description_length} chars)</dt>
                      <dd>{report.technical.meta_description || "Missing"}</dd>
                      <dt style={{ color: "var(--muted)" }}>H1 count</dt>
                      <dd className="mono">{report.technical.h1.length}</dd>
                      <dt style={{ color: "var(--muted)" }}>Missing img alt</dt>
                      <dd className="mono">
                        {report.technical.images.missing_alt} / {report.technical.images.total}
                      </dd>
                      <dt style={{ color: "var(--muted)" }}>Sitemap.xml</dt>
                      <dd className="mono">{report.technical.sitemap.present ? "Valid" : "Missing"}</dd>
                    </dl>
                  </div>

                  <div className="space-y-2">
                    <h2 className="font-semibold text-sm">Security, Semantics & CWV</h2>
                    <div className="space-y-1">
                      {Object.entries(report.technical.security_headers).map(([hdr, ok]) => (
                        <div key={hdr} className="flex items-center justify-between">
                          <span className="mono">{hdr}</span>
                          {ok ? (
                            <CheckCircle2 className="w-3.5 h-3.5" style={{ color: "var(--ok)" }} />
                          ) : (
                            <XCircle className="w-3.5 h-3.5" style={{ color: "var(--fail)" }} />
                          )}
                        </div>
                      ))}
                    </div>
                    <div className="pt-3 border-t" style={{ borderColor: "var(--border)" }}>
                      <div className="font-medium mb-1">PageSpeed Mobile CWV</div>
                      {report.technical.cwv.available ? (
                        <div className="mono">
                          Perf {report.technical.cwv.performance_score} | LCP {report.technical.cwv.lcp} | CLS{" "}
                          {report.technical.cwv.cls}
                        </div>
                      ) : (
                        <div style={{ color: "var(--muted)" }}>{report.technical.cwv.reason}</div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {tab === "fixes" && (
                <div className="space-y-6 text-sm">
                  <div className="space-y-2">
                    <h2 className="font-semibold text-base">Prioritized Action Plan</h2>
                    {report.remediation.actions.length === 0 ? (
                      <p className="text-xs" style={{ color: "var(--ok)" }}>
                        No priority remediation issues triggered on this URL.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {report.remediation.actions.map((act, i) => (
                          <div
                            key={i}
                            className="p-3.5 rounded border space-y-1"
                            style={{ borderColor: "var(--border)" }}
                          >
                            <div className="flex items-center gap-2 text-xs font-semibold">
                              <AlertTriangle className="w-3.5 h-3.5" style={{ color: "var(--warn)" }} />
                              <span className="mono">[{act.priority}]</span>
                              <span>{act.title}</span>
                              <span style={{ color: "var(--muted)" }}>({act.layer})</span>
                            </div>
                            <p className="text-xs" style={{ color: "var(--muted)" }}>
                              {act.impact}
                            </p>
                            <p className="text-xs">{act.fix}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    {(
                      [
                        ["llms_txt", "Ready-to-deploy /llms.txt", report.remediation.snippets.llms_txt],
                        ["robots_txt", "AI Crawler /robots.txt", report.remediation.snippets.robots_txt],
                        ["json_ld", "Entity JSON-LD", report.remediation.snippets.json_ld],
                        ["head_meta", "Canonical & Social Meta Tags", report.remediation.snippets.head_meta],
                      ] as const
                    ).map(([key, title, code]) => (
                      <div key={key} className="panel p-3.5 space-y-2" style={{ backgroundColor: "var(--surface-alt)" }}>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold">{title}</span>
                          <button
                            type="button"
                            onClick={() => copyText(key, code)}
                            className="btn-secondary px-2.5 py-1 text-xs inline-flex items-center gap-1 cursor-pointer"
                          >
                            {copiedKey === key ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                            <span>{copiedKey === key ? "Copied" : "Copy"}</span>
                          </button>
                        </div>
                        <pre className="text-xs mono overflow-x-auto whitespace-pre-wrap">{code}</pre>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
