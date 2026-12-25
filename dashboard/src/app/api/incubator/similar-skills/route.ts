import { NextResponse } from 'next/server';
import { getConfig } from '@/app/actions/config';
import { runPythonJson } from '@/lib/python';

const OLLAMA_URL = 'http://127.0.0.1:11434/api/generate';
const TIMEOUT_MS = 45000;

interface OverlapItem {
  name: string;
  root: string;
  category: string;
  path: string;
  description: string;
  similarity: number;
  match_type: string;
  action: 'SKIP' | 'MERGE' | 'IMPORT_NEW';
  shared_terms: string[];
  openmemory_score: number;
}

interface OverlapQueryResult {
  indexed_count: number;
  openmemory_hits: number;
  recommended_action: string;
  matches: OverlapItem[];
}

function mapAction(action: OverlapItem['action'], similarity: number): 'USE' | 'MODIFY' | 'CREATE_NEW' {
  if (action === 'SKIP' || similarity >= 80) return 'USE';
  if (action === 'MERGE' || similarity >= 45) return 'MODIFY';
  return 'CREATE_NEW';
}

export async function POST(req: Request) {
  const config = await getConfig(['OLLAMA_MODEL_SYNTHESIS']);
  const activeModel = config['OLLAMA_MODEL_SYNTHESIS'] || 'dolphin-llama3';

  try {
    const { title, desc, tags } = await req.json();
    if (!title || !desc) {
      return NextResponse.json({ error: 'Missing title or desc' }, { status: 400 });
    }

    const queryText = `${title} ${desc} ${(Array.isArray(tags) ? tags : []).join(' ')}`.trim();
    const indexResult = await runPythonJson<OverlapQueryResult>(
      'skill_overlap.py',
      ['--query', queryText.slice(0, 2000), '--name', String(title).slice(0, 80), '--top', '5', '--json'],
      { timeoutMs: 30000 }
    );

    const indexedMatches = indexResult?.matches || [];
    if (indexedMatches.length === 0) {
      return NextResponse.json({
        matches: [],
        indexedCount: indexResult?.indexed_count ?? 0,
        openmemoryHits: indexResult?.openmemory_hits ?? 0,
        source: 'openmemory+disk-index',
        ollamaAvailable: false,
      });
    }

    const realFallback = indexedMatches.slice(0, 3).map((m) => ({
      name: m.name,
      category: m.category || m.root.toUpperCase(),
      path: m.path,
      similarity: m.similarity,
      gap: m.shared_terms.length > 0
        ? `Matched ${m.similarity}% on shared concepts (${m.shared_terms.slice(0, 5).join(', ')}). ${m.description}`
        : m.description || 'Matched in local skill registry.',
      action: mapAction(m.action, m.similarity),
    }));

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);
    const vaultContext = indexedMatches
      .map((s) => `- ${s.name} (${s.category || s.root}, ${s.similarity}% lexical/vector match): ${s.description}`)
      .join('\n');

    const prompt = `You are a cognitive architecture analyst managing Jack's live skills vault (${indexResult.indexed_count} indexed skills).
Compare the user's new mission against these top real local matches from openmemory.db and disk:

New Mission: "${title}"
Description: "${desc}"
Tags: ${(Array.isArray(tags) ? tags : []).join(', ')}

Top Indexed Local Skills:
${vaultContext}

Return up to 3 matches in valid JSON:
{
  "matches": [
    {
      "name": "Exact Skill Name from list",
      "category": "Category",
      "similarity": 85,
      "gap": "One sentence: what overlaps and what net-new logic is missing.",
      "action": "USE | MODIFY | CREATE_NEW"
    }
  ]
}`;

    try {
      const res = await fetch(OLLAMA_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: activeModel, prompt, stream: false, format: 'json' }),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      if (!res.ok) throw new Error('Ollama error');
      const data = await res.json();

      let parsed;
      try {
        parsed = JSON.parse(data.response);
      } catch {
        const match = data.response.match(/\{[\s\S]*\}/);
        if (match) parsed = JSON.parse(match[0]);
        else throw new Error('JSON parse failed');
      }

      const pathByName = new Map(indexedMatches.map((m) => [m.name.toLowerCase(), m.path]));
      const enriched = (parsed.matches || realFallback).map((item: any) => ({
        ...item,
        path: pathByName.get(String(item.name || '').toLowerCase()) || undefined,
      }));

      return NextResponse.json({
        matches: enriched,
        indexedCount: indexResult.indexed_count,
        openmemoryHits: indexResult.openmemory_hits,
        source: 'openmemory+disk-index+ollama',
        ollamaAvailable: true,
      });
    } catch {
      clearTimeout(timeoutId);
      return NextResponse.json({
        matches: realFallback,
        indexedCount: indexResult.indexed_count,
        openmemoryHits: indexResult.openmemory_hits,
        source: 'openmemory+disk-index',
        ollamaAvailable: false,
      });
    }
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Overlap query failed' },
      { status: 500 }
    );
  }
}
