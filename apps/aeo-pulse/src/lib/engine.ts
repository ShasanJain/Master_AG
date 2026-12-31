import { execFile } from 'child_process';
import fs from 'fs';
import path from 'path';
import { promisify } from 'util';

const execFileAsync = promisify(execFile);

export interface AuditReport {
  audit_id?: number;
  previous_score?: number | null;
  score_delta?: number | null;
  url: string;
  audited_at: string;
  overall_score: number;
  grade: string;
  layer_scores: {
    extractability: number;
    citation_worthiness: number;
    structured_data: number;
    ai_accessibility: number;
    technical_seo: number;
  };
  layer_weights: Record<string, number>;
  word_count: number;
  csr_shell_risk: boolean;
  script_to_body_ratio: number;
  extractability: {
    score: number;
    h2_h3_count: number;
    question_header_count: number;
    direct_answer_sections: number;
    tables_count: number;
    lists_count: number;
    atomic_stats_count: number;
    definitions_count: number;
  };
  citation_worthiness: {
    score: number;
    has_visible_date: boolean;
    has_author: boolean;
    external_citations_count: number;
    specific_stats_count: number;
  };
  structured_data: {
    score: number;
    block_count: number;
    entity_count: number;
    types: string[];
    restricted_types: string[];
    has_entity_schema: boolean;
    has_same_as: boolean;
    has_schema_dates: boolean;
    parse_errors: string[];
    entities: Array<{
      type: string;
      missing_required: string[];
      missing_recommended: string[];
      has_same_as: boolean;
    }>;
  };
  ai_accessibility: {
    robots: {
      url: string;
      present: boolean;
      status: number | null;
      bots: Array<{ bot: string; vendor: string; role: string; status: string }>;
      allowed_count: number;
      blocked_count: number;
    };
    llms_txt: {
      url: string;
      present: boolean;
      valid: boolean;
      status?: number | null;
      has_h1?: boolean;
      has_summary?: boolean;
      section_count?: number;
      link_count?: number;
      issues: string[];
    };
    llms_full_present: boolean;
  };
  technical: {
    score: number;
    https: boolean;
    redirect_chain: string[];
    title: string | null;
    title_length: number;
    meta_description: string | null;
    meta_description_length: number;
    canonical_url: string | null;
    meta_robots: string | null;
    is_noindex: boolean;
    hreflang_count: number;
    og_tags: Record<string, string>;
    twitter_tags: Record<string, string>;
    h1: string[];
    images: { total: number; missing_alt: number };
    links: {
      total: number;
      internal: number;
      external: number;
      sampled_broken_count: number;
      broken_links: Array<{ url: string; status: number }>;
    };
    sitemap: { present: boolean; url: string };
    security_headers: Record<string, boolean>;
    semantic_tags: Record<string, number>;
    cwv: {
      available: boolean;
      reason?: string;
      performance_score?: number | null;
      lcp?: string;
      cls?: string;
      inp?: string;
    };
  };
  remediation: {
    actions: Array<{
      priority: string;
      layer: string;
      title: string;
      impact: string;
      fix: string;
    }>;
    snippets: {
      llms_txt: string;
      robots_txt: string;
      json_ld: string;
      head_meta: string;
    };
  };
}

export interface CompareReport {
  primary_url: string;
  competitor_url: string;
  overall_delta: number;
  winner: string;
  layer_deltas: Record<string, number>;
  priority_gaps: Array<{
    layer: string;
    gap: number;
    primary: number;
    competitor: number;
  }>;
  primary: AuditReport;
  competitor: AuditReport;
}

export interface HistorySummary {
  id: number;
  url: string;
  audited_at: string;
  overall_score: number;
  grade: string;
  extractability: number;
  citation_worthiness: number;
  structured_data: number;
  ai_accessibility: number;
  technical_seo: number;
  llms_valid: number;
  csr_risk: number;
}

function getAppRoot(): string {
  if (fs.existsSync(path.join(process.cwd(), 'engine'))) {
    return process.cwd();
  }
  return path.resolve(/*turbopackIgnore: true*/ process.cwd(), 'apps', 'aeo-pulse');
}

function getPythonBin(): string {
  return process.env.PYTHON_BIN || 'python';
}

export async function callPythonApi<T>(
  apiPath: string,
  method: 'GET' | 'POST' | 'DELETE',
  body?: unknown
): Promise<T | null> {
  const baseUrl = process.env.AEO_PYTHON_API_URL?.trim();
  if (!baseUrl) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30000);
  try {
    const res = await fetch(`${baseUrl.replace(/\/$/, '')}${apiPath}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
      cache: 'no-store',
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.detail || `Python API HTTP ${res.status}`);
    }
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

export async function runEngineCli<T>(args: string[], timeoutMs = 45000): Promise<T> {
  const appRoot = getAppRoot();
  try {
    const { stdout } = await execFileAsync(
      getPythonBin(),
      ['-m', 'engine.cli', ...args],
      { cwd: appRoot, timeout: timeoutMs, maxBuffer: 8 * 1024 * 1024 }
    );
    const parsed = JSON.parse(stdout);
    if (parsed && parsed.error) {
      throw new Error(parsed.error);
    }
    return parsed as T;
  } catch (err: unknown) {
    const execErr = err as { stdout?: string; stderr?: string; message?: string };
    if (execErr.stdout) {
      try {
        const parsed = JSON.parse(execErr.stdout);
        if (parsed.error) throw new Error(parsed.error);
      } catch (inner) {
        if (inner instanceof Error && inner.message && !inner.message.includes('JSON')) {
          throw inner;
        }
      }
    }
    throw new Error(execErr.stderr || execErr.message || 'Engine execution failed');
  }
}
