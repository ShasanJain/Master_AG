'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Box,
  CheckCircle2,
  ExternalLink,
  Layers,
  Monitor,
  Play,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  XCircle,
} from 'lucide-react';

interface WebSkill {
  id: string;
  name: string;
  layer: 'architecture_3d' | 'design_craft' | 'ux_psychology' | 'anti_slop_qa' | 'seo_content';
  root: string;
  path: string;
  description: string;
  defaultEnabled: boolean;
}

interface Archetype {
  id: string;
  name: string;
  mode: string;
  skill?: string;
  scroll_story: string;
  palette: {
    bg: string;
    surface: string;
    fg: string;
    muted: string;
    accent: string;
    accent_fg: string;
  };
}

interface BuiltSite {
  slug: string;
  brand: string;
  archetype: string;
  mode: string;
  model: string;
  skills: string[];
  hasSeoFiles: boolean;
  updatedAt: string;
  previewUrl: string;
  path: string;
  qaPassed?: boolean | null;
  juryScore?: number | null;
  juryGrade?: string | null;
}

interface JuryBenchmark {
  score: number;
  grade: string;
  deductions: string[];
  report?: {
    desktop?: { vitals?: { lcpMs?: number; cls?: number }; scrollFps?: { fps?: number } };
    mobile?: { vitals?: { lcpMs?: number; cls?: number }; scrollFps?: { fps?: number } };
    keyboard?: { invisibleFocus?: string[] };
    hover?: { covered?: string[]; colorOnly?: string[] };
    phoneCoverWait?: { seconds: number; outcome: string } | null;
    a11y?: { serious?: number; contrastNeedsReview?: number };
  };
  criticReview?: {
    designScore?: number;
    usabilityScore?: number;
    creativityScore?: number;
    contentScore?: number;
    impression?: string;
    rankedFixes?: string[];
    error?: string;
  } | null;
}

interface QAResult {
  anti_slop_passed?: boolean;
  reduced_motion_ok?: boolean;
  sloplint?: { exit_code: number; output: string } | null;
  awwwards_audit?: { exit_code: number; output: string } | null;
  impeccable_detect?: { exit_code: number; output: string } | null;
  viewports?: Record<
    string,
    {
      http_status?: number | null;
      errors?: string[];
      overflowX?: boolean;
      h1Visible?: boolean;
      jsonLdValid?: boolean;
    }
  >;
}

interface CatalogResponse {
  skills: WebSkill[];
  skillCount: number;
  archetypes: Archetype[];
  archetypeCount: number;
  sites: BuiltSite[];
  hasGeminiKey: boolean;
  models: { id: string; label: string }[];
}

const LAYER_LABELS: { id: WebSkill['layer']; title: string }[] = [
  { id: 'architecture_3d', title: 'Architecture, 3D & Motion' },
  { id: 'design_craft', title: 'Design Systems & UI Craft' },
  { id: 'ux_psychology', title: 'UX Psychology Laws' },
  { id: 'anti_slop_qa', title: 'Anti-Slop & Accessibility QA' },
  { id: 'seo_content', title: 'SEO / AEO / GEO' },
];

export default function WebStudioClient() {
  const [catalog, setCatalog] = useState<CatalogResponse | null>(null);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [error, setError] = useState('');

  // Form state
  const [brand, setBrand] = useState('Kōra Monolith');
  const [domain, setDomain] = useState('Acoustic basalt pavilion & spatial listening gallery');
  const [tagline, setTagline] = useState('Architecture tuned to stillness, shadow, and reverberation.');
  const [cta, setCta] = useState('Enter Listening Room');
  const [slug, setSlug] = useState('kora-monolith');
  const [archetype, setArchetype] = useState('auto');
  const [mode, setMode] = useState<'deterministic' | 'gemini'>('deterministic');
  const [geminiModel, setGeminiModel] = useState('gemini-3.5-flash');
  const [visualCriticLoop, setVisualCriticLoop] = useState(true);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);

  // Active preview & execution state
  const [activeSiteSlug, setActiveSiteSlug] = useState<string>('hydrogen-site');
  const [previewKey, setPreviewKey] = useState(1);
  const [viewportMode, setViewportMode] = useState<'desktop' | 'phone'>('desktop');
  const [busyAction, setBusyAction] = useState<'build' | 'qa' | 'jury' | null>(null);
  const [qaResult, setQaResult] = useState<QAResult | null>(null);
  const [juryResult, setJuryResult] = useState<JuryBenchmark | null>(null);
  const [buildBanner, setBuildBanner] = useState<string>('');

  const loadCatalog = useCallback(async (keepSelection = true) => {
    setLoadingCatalog(true);
    setError('');
    try {
      const res = await fetch('/api/web-studio', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load Web Studio catalog');
      setCatalog(data);
      if (!keepSelection || selectedSkills.length === 0) {
        setSelectedSkills(
          (data.skills as WebSkill[]).filter((s) => s.defaultEnabled).map((s) => s.id)
        );
      }
      if (data.sites?.length > 0 && !data.sites.some((s: BuiltSite) => s.slug === activeSiteSlug)) {
        setActiveSiteSlug(data.sites[0].slug);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to reach /api/web-studio');
    } finally {
      setLoadingCatalog(false);
    }
  }, [activeSiteSlug, selectedSkills.length]);

  useEffect(() => {
    void loadCatalog(false);
    // Initial mount load only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const skillsByLayer = useMemo(() => {
    const map: Record<string, WebSkill[]> = {};
    for (const layer of LAYER_LABELS) map[layer.id] = [];
    for (const s of catalog?.skills ?? []) {
      map[s.layer]?.push(s);
    }
    return map;
  }, [catalog]);

  const activeSite = useMemo(
    () => catalog?.sites.find((s) => s.slug === activeSiteSlug) ?? null,
    [catalog, activeSiteSlug]
  );

  const toggleSkill = (id: string) => {
    setSelectedSkills((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBuild = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyAction('build');
    setError('');
    setBuildBanner('');
    try {
      const res = await fetch('/api/web-studio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'generate',
          brand,
          domain,
          tagline,
          cta,
          slug,
          archetype,
          mode,
          geminiModel,
          visualCriticLoop: mode === 'gemini' && visualCriticLoop,
          skills: selectedSkills,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Build failed');
      setQaResult(data.qa || null);
      setActiveSiteSlug(data.slug);
      setPreviewKey((k) => k + 1);
      const loopTag = data.criticLoop?.pass2Score != null
        ? ` | Critic Loop: ${data.criticLoop.pass1Score} -> ${data.criticLoop.pass2Score}`
        : '';
      setBuildBanner(
        data.fallbackReason
          ? `Built via fallback (${data.archetype}): ${data.fallbackReason}`
          : `Built ${data.slug} (${data.archetype}, ${data.skillsApplied?.length ?? 0} skills) -> QA ${data.qa?.anti_slop_passed ? 'PASSED' : 'CHECK LOGS'}${loopTag}`
      );
      await loadCatalog(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Website generation error');
    } finally {
      setBusyAction(null);
    }
  };

  const handleRunQa = async () => {
    if (!activeSite) return;
    setBusyAction('qa');
    setError('');
    try {
      const res = await fetch('/api/web-studio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'qa', dir: activeSite.path }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'QA failed');
      setQaResult(data.qa || null);
      setBuildBanner(`Audited ${activeSite.slug}: ${data.qa?.anti_slop_passed ? '0 slop / PASSED' : 'Issues flagged'}`);
      await loadCatalog(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'QA execution error');
    } finally {
      setBusyAction(null);
    }
  };

  const handleRunJury = async () => {
    if (!activeSite) return;
    setBusyAction('jury');
    setError('');
    try {
      const res = await fetch('/api/web-studio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'jury', dir: activeSite.path }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Jury benchmark failed');
      setJuryResult(data);
      setBuildBanner(`Jury Benchmark (${activeSite.slug}): ${data.score}/100 · ${data.grade}`);
      await loadCatalog(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Jury execution error');
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div className="min-h-screen max-w-full overflow-x-hidden bg-[var(--background)] text-[var(--foreground)] p-4 sm:p-6 space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Box className="w-5 h-5 text-[var(--primary)]" />
            <h1 className="text-xl font-bold tracking-tight">Web Studio</h1>
            <span className="text-[11px] font-mono uppercase px-2 py-0.5 rounded bg-[var(--surface)] border border-[var(--border)] text-[var(--primary)]">
              {catalog ? `${catalog.skillCount} Skills · ${catalog.archetypeCount} Archetypes` : 'Loading'}
            </span>
          </div>
          <p className="text-xs text-[var(--muted)] mt-1">
            Compose 3D, scroll, UX laws, SEO, and Hallmark/Awwwards/Impeccable anti-slop gates into live builds.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => loadCatalog(true)}
            disabled={loadingCatalog}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--primary)] transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingCatalog ? 'animate-spin' : ''}`} />
            Refresh Catalog
          </button>
        </div>
      </header>

      {error && (
        <div className="p-3 rounded border border-rose-500/40 bg-rose-500/10 text-rose-300 text-xs font-mono">
          {error}
        </div>
      )}

      {buildBanner && (
        <div className="p-3 rounded border border-[var(--primary)]/40 bg-[var(--surface)] text-xs font-mono flex items-center justify-between gap-3">
          <span>{buildBanner}</span>
          {activeSite && (
            <a
              href={activeSite.previewUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[var(--primary)] hover:underline shrink-0"
            >
              Open Tab <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left column: Brief + Archetype + Multi-Skill Stack */}
        <form
          onSubmit={handleBuild}
          className="min-w-0 xl:col-span-5 space-y-5 bg-[var(--surface)] border border-[var(--border)] rounded-lg p-4 sm:p-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-mono uppercase text-[var(--muted)] mb-1">Brand / Place</label>
              <input
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                required
                className="w-full px-3 py-2 text-xs rounded bg-[var(--background)] border border-[var(--border)] focus:border-[var(--primary)] outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono uppercase text-[var(--muted)] mb-1">Folder Slug (`apps/...`)</label>
              <input
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                required
                className="w-full px-3 py-2 text-xs font-mono rounded bg-[var(--background)] border border-[var(--border)] focus:border-[var(--primary)] outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-[var(--muted)] mb-1">Domain / Concept</label>
            <input
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              required
              className="w-full px-3 py-2 text-xs rounded bg-[var(--background)] border border-[var(--border)] focus:border-[var(--primary)] outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-mono uppercase text-[var(--muted)] mb-1">Hero Tagline</label>
              <input
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded bg-[var(--background)] border border-[var(--border)] focus:border-[var(--primary)] outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono uppercase text-[var(--muted)] mb-1">Primary CTA</label>
              <input
                value={cta}
                onChange={(e) => setCta(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded bg-[var(--background)] border border-[var(--border)] focus:border-[var(--primary)] outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-mono uppercase text-[var(--muted)] mb-1">Archetype</label>
              <select
                value={archetype}
                onChange={(e) => setArchetype(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded bg-[var(--background)] border border-[var(--border)] focus:border-[var(--primary)] outline-none"
              >
                <option value="auto">Auto-match from domain</option>
                {(catalog?.archetypes ?? []).map((arch) => (
                  <option key={arch.id} value={arch.id}>
                    {arch.name} ({arch.skill === 'walk-in' ? 'walk-in' : arch.mode})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-mono uppercase text-[var(--muted)] mb-1">Generator Driver</label>
              <select
                value={mode === 'gemini' ? geminiModel : 'deterministic'}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === 'deterministic') {
                    setMode('deterministic');
                  } else {
                    setMode('gemini');
                    setGeminiModel(val);
                  }
                }}
                className="w-full px-3 py-2 text-xs rounded bg-[var(--background)] border border-[var(--border)] focus:border-[var(--primary)] outline-none"
              >
                <option value="deterministic">Deterministic Tandem (Instant)</option>
                <option value="gemini-3.1-pro-preview" disabled={!catalog?.hasGeminiKey}>
                  Gemini 3.1 Pro Preview {catalog?.hasGeminiKey ? '' : '(No API Key)'}
                </option>
                <option value="gemini-3.5-flash" disabled={!catalog?.hasGeminiKey}>
                  Gemini 3.5 Flash {catalog?.hasGeminiKey ? '' : '(No API Key)'}
                </option>
                <option value="gemini-3.5-flash-lite" disabled={!catalog?.hasGeminiKey}>
                  Gemini 3.5 Flash Lite {catalog?.hasGeminiKey ? '' : '(No API Key)'}
                </option>
              </select>
            </div>
          </div>

          {mode === 'gemini' && (
            <label className="flex items-center gap-2 text-xs text-[var(--muted)] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={visualCriticLoop}
                onChange={(e) => setVisualCriticLoop(e.target.checked)}
                className="accent-[var(--primary)]"
              />
              Auto-Refine with Gemini Vision Critic Loop (2 passes + score delta)
            </label>
          )}

          <div className="space-y-3 pt-2 border-t border-[var(--border)]">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase text-[var(--primary)] flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                Active Skill Stack ({selectedSkills.length}/{catalog?.skillCount ?? 0})
              </span>
              <div className="flex gap-2 text-[11px]">
                <button
                  type="button"
                  onClick={() =>
                    setSelectedSkills(
                      (catalog?.skills ?? []).filter((s) => s.defaultEnabled).map((s) => s.id)
                    )
                  }
                  className="text-[var(--muted)] hover:text-[var(--foreground)]"
                >
                  Defaults
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedSkills((catalog?.skills ?? []).map((s) => s.id))}
                  className="text-[var(--muted)] hover:text-[var(--foreground)]"
                >
                  All
                </button>
              </div>
            </div>

            <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
              {LAYER_LABELS.map((layer) => {
                const items = skillsByLayer[layer.id] ?? [];
                if (items.length === 0) return null;
                const handleRunJury = async () => {
    if (!activeSite) return;
    setBusyAction('jury');
    setError('');
    try {
      const res = await fetch('/api/web-studio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'jury', dir: activeSite.path }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Jury benchmark failed');
      setJuryResult(data);
      setBuildBanner(`Jury Benchmark (${activeSite.slug}): ${data.score}/100 · ${data.grade}`);
      await loadCatalog(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Jury execution error');
    } finally {
      setBusyAction(null);
    }
  };

  return (
                  <div key={layer.id} className="space-y-1.5">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--muted)]">
                      {layer.title}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {items.map((sk) => {
                        const active = selectedSkills.includes(sk.id);
                        const handleRunJury = async () => {
    if (!activeSite) return;
    setBusyAction('jury');
    setError('');
    try {
      const res = await fetch('/api/web-studio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'jury', dir: activeSite.path }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Jury benchmark failed');
      setJuryResult(data);
      setBuildBanner(`Jury Benchmark (${activeSite.slug}): ${data.score}/100 · ${data.grade}`);
      await loadCatalog(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Jury execution error');
    } finally {
      setBusyAction(null);
    }
  };

  return (
                          <button
                            key={sk.id}
                            type="button"
                            title={`${sk.description}\n(${sk.path})`}
                            onClick={() => toggleSkill(sk.id)}
                            className={`px-2 py-1 text-[11px] rounded border transition-colors ${
                              active
                                ? 'border-[var(--primary)] bg-[var(--primary)]/15 text-[var(--foreground)]'
                                : 'border-[var(--border)] bg-[var(--background)] text-[var(--muted)] hover:text-[var(--foreground)]'
                            }`}
                          >
                            {sk.id}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={busyAction !== null}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded font-semibold text-xs bg-[var(--primary)] text-slate-950 hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            {busyAction === 'build' ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Building & Running Anti-Slop QA...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Build Website + Run Anti-Slop QA
              </>
            )}
          </button>
        </form>

        {/* Right column: Built Sites + Live Sandbox Preview + QA Gates */}
        <div className="min-w-0 xl:col-span-7 space-y-4">
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap min-w-0 max-w-full">
                <span className="text-[11px] font-mono uppercase text-[var(--muted)]">Built Sites:</span>
                <select
                  aria-label="Select built website"
                  value={activeSiteSlug}
                  onChange={(e) => {
                    setActiveSiteSlug(e.target.value);
                    setPreviewKey((k) => k + 1);
                  }}
                  className="max-w-full px-2.5 py-1.5 text-xs font-mono rounded bg-[var(--background)] border border-[var(--border)]"
                >
                  {(catalog?.sites ?? []).map((s) => (
                    <option key={s.slug} value={s.slug}>
                      {s.slug} ({s.archetype})
                    </option>
                  ))}
                </select>
                {activeSite?.hasSeoFiles && (
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400">
                    SEO Ready
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setViewportMode('desktop')}
                  title="Desktop preview"
                  className={`p-1.5 rounded border ${
                    viewportMode === 'desktop'
                      ? 'border-[var(--primary)] text-[var(--primary)]'
                      : 'border-[var(--border)] text-[var(--muted)]'
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewportMode('phone')}
                  title="Mobile 390px preview"
                  className={`p-1.5 rounded border ${
                    viewportMode === 'phone'
                      ? 'border-[var(--primary)] text-[var(--primary)]'
                      : 'border-[var(--border)] text-[var(--muted)]'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleRunQa}
                  disabled={!activeSite || busyAction !== null}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded border border-[var(--border)] hover:border-[var(--primary)] disabled:opacity-50"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[var(--primary)]" />
                  {busyAction === 'qa' ? 'Auditing...' : 'Run QA'}
                </button>
                <button
                  type="button"
                  onClick={handleRunJury}
                  disabled={!activeSite || busyAction !== null}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded border border-[var(--border)] hover:border-[var(--primary)] disabled:opacity-50"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  {busyAction === 'jury' ? 'Benchmarking...' : 'Run Jury'}
                </button>
                {activeSite && (
                  <a
                    href={activeSite.previewUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded border border-[var(--border)] hover:border-[var(--primary)]"
                  >
                    <Play className="w-3 h-3" /> Open
                  </a>
                )}
              </div>
            </div>

            <div className="bg-[var(--background)] border border-[var(--border)] rounded overflow-hidden flex justify-center">
              {activeSite ? (
                <iframe
                  key={`${activeSite.slug}-${previewKey}`}
                  src={activeSite.previewUrl}
                  title={`Live preview of ${activeSite.brand}`}
                  className={`h-[480px] bg-black transition-all ${
                    viewportMode === 'phone' ? 'w-full max-w-[390px] border-x border-[var(--border)]' : 'w-full'
                  }`}
                />
              ) : (
                <div className="h-[300px] flex items-center justify-center text-xs text-[var(--muted)]">
                  No static site selected under `apps/`
                </div>
              )}
            </div>
          </div>

          {juryResult && (
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-mono uppercase text-[var(--muted)]">Jury Benchmark & Vision Critic</span>
                <div className="flex items-center gap-2 font-mono text-xs">
                  <span className="px-2 py-0.5 rounded bg-[var(--primary)]/15 text-[var(--primary)] font-bold">
                    {juryResult.score} / 100
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[var(--background)] border border-[var(--border)]">
                    {juryResult.grade}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono">
                <div className="p-2 rounded bg-[var(--background)] border border-[var(--border)]">
                  <div className="text-[var(--muted)]">Desktop FPS / LCP</div>
                  <div>{juryResult.report?.desktop?.scrollFps?.fps ?? '-'} FPS · {juryResult.report?.desktop?.vitals?.lcpMs ?? '-'}ms</div>
                </div>
                <div className="p-2 rounded bg-[var(--background)] border border-[var(--border)]">
                  <div className="text-[var(--muted)]">Phone FPS / LCP</div>
                  <div>{juryResult.report?.mobile?.scrollFps?.fps ?? '-'} FPS · {juryResult.report?.mobile?.vitals?.lcpMs ?? '-'}ms</div>
                </div>
                <div className="p-2 rounded bg-[var(--background)] border border-[var(--border)]">
                  <div className="text-[var(--muted)]">Focus / Hover Gaps</div>
                  <div>{juryResult.report?.keyboard?.invisibleFocus?.length ?? 0} focus · {juryResult.report?.hover?.covered?.length ?? 0} hover</div>
                </div>
                <div className="p-2 rounded bg-[var(--background)] border border-[var(--border)]">
                  <div className="text-[var(--muted)]">Contrast / Cover</div>
                  <div>{juryResult.report?.a11y?.contrastNeedsReview ?? 0} warn · {juryResult.report?.phoneCoverWait ? `${juryResult.report.phoneCoverWait.seconds}s` : '0s'}</div>
                </div>
              </div>

              {juryResult.deductions.length > 0 && (
                <div className="text-[11px] font-mono text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded p-2.5 space-y-1">
                  {juryResult.deductions.map((d) => (
                    <div key={d}>{d}</div>
                  ))}
                </div>
              )}

              {juryResult.criticReview && !juryResult.criticReview.error && (
                <div className="text-xs bg-[var(--background)] border border-[var(--border)] rounded p-3 space-y-1.5">
                  <div className="font-mono text-[11px] text-[var(--primary)]">
                    Gemini Vision Jury: Design {juryResult.criticReview.designScore}/10 · Usability {juryResult.criticReview.usabilityScore}/10 · Creativity {juryResult.criticReview.creativityScore}/10
                  </div>
                  {juryResult.criticReview.impression && (
                    <p className="text-[var(--foreground)]">{juryResult.criticReview.impression}</p>
                  )}
                  {(juryResult.criticReview.rankedFixes ?? []).length > 0 && (
                    <ul className="list-disc pl-4 text-[11px] text-[var(--muted)] space-y-0.5">
                      {juryResult.criticReview.rankedFixes!.map((fx) => (
                        <li key={fx}>{fx}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          )}

          {qaResult && (
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase text-[var(--muted)]">Anti-Slop & Layout Audit</span>
                <span
                  className={`inline-flex items-center gap-1 text-xs font-mono px-2 py-0.5 rounded ${
                    qaResult.anti_slop_passed
                      ? 'bg-emerald-500/15 text-emerald-400'
                      : 'bg-amber-500/15 text-amber-300'
                  }`}
                >
                  {qaResult.anti_slop_passed ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5" />
                  )}
                  {qaResult.anti_slop_passed ? 'ALL GATES PASSED' : 'REVIEW FLAGS'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-[11px] font-mono">
                <div className="p-2.5 rounded bg-[var(--background)] border border-[var(--border)]">
                  <div className="text-[var(--muted)] mb-1">Hallmark sloplint</div>
                  <div className="text-[var(--foreground)] whitespace-pre-wrap break-words">
                    {qaResult.sloplint?.output || 'Not run'}
                  </div>
                </div>
                <div className="p-2.5 rounded bg-[var(--background)] border border-[var(--border)]">
                  <div className="text-[var(--muted)] mb-1">Awwwards audit</div>
                  <div className="text-[var(--foreground)] whitespace-pre-wrap break-words">
                    {qaResult.awwwards_audit?.output || 'Not run'}
                  </div>
                </div>
                <div className="p-2.5 rounded bg-[var(--background)] border border-[var(--border)]">
                  <div className="text-[var(--muted)] mb-1">Impeccable detect</div>
                  <div className="text-[var(--foreground)] whitespace-pre-wrap break-words">
                    {qaResult.impeccable_detect?.output || 'Not run'}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
