import { NextRequest, NextResponse } from 'next/server';
import { runPythonText } from '@/lib/python';

function isAllowedGitRepoUrl(rawUrl: string): boolean {
  try {
    const u = new URL(rawUrl);
    return u.protocol === 'https:' && (u.hostname === 'github.com' || u.hostname === 'gitlab.com');
  } catch {
    return false;
  }
}

const VALID_MODES = new Set(['import_new', 'merge', 'skip']);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      url,
      name,
      action = 'direct',
      stagingId,
      mode = 'import_new',
      mergeTarget,
    } = body as {
      url?: string;
      name?: string;
      action?: 'analyze' | 'apply' | 'direct';
      stagingId?: string;
      mode?: string;
      mergeTarget?: string;
    };

    if (!VALID_MODES.has(mode)) {
      return NextResponse.json({ error: 'Invalid integration mode' }, { status: 400 });
    }

    const args: string[] = [];

    if (action === 'apply') {
      if (!stagingId || !/^[a-zA-Z0-9_-]{1,80}$/.test(stagingId)) {
        return NextResponse.json({ error: 'Valid stagingId is required to apply staged import' }, { status: 400 });
      }
      args.push('--apply', '--staging-id', stagingId, '--mode', mode);
      if (mergeTarget && String(mergeTarget).trim()) {
        const cleanTarget = String(mergeTarget).trim();
        if (!/^[a-zA-Z0-9_-]{1,80}$/.test(cleanTarget)) {
          return NextResponse.json({ error: 'Invalid mergeTarget format' }, { status: 400 });
        }
        args.push('--merge-target', cleanTarget);
      }
    } else {
      if (!url || typeof url !== 'string' || !isAllowedGitRepoUrl(url)) {
        return NextResponse.json(
          { error: 'A valid https://github.com/ or https://gitlab.com/ URL is required' },
          { status: 400 }
        );
      }
      args.push(url);
      if (action === 'analyze') {
        args.push('--analyze');
      } else if (mode !== 'import_new') {
        args.push('--mode', mode);
      }
    }

    if (name !== undefined && name !== null && String(name).trim() !== '') {
      const cleanName = String(name).trim();
      if (!/^[a-zA-Z0-9_-]{1,64}$/.test(cleanName)) {
        return NextResponse.json({ error: 'Invalid skill name format' }, { status: 400 });
      }
      args.push('--name', cleanName);
    }

    const { stdout, stderr } = await runPythonText('execution/import_git_skill.py', args, {
      timeoutMs: 60000,
    });

    let parsedResult: Record<string, unknown>;
    try {
      parsedResult = JSON.parse(stdout.trim());
    } catch {
      parsedResult = { status: 'output', raw: stdout, stderr };
    }

    // Only sync vector memory when skills were actually installed or merged
    if (action !== 'analyze' && parsedResult?.status === 'success') {
      try {
        await runPythonText('execution/embed_local_skills.py', [], { timeoutMs: 60000 });
      } catch (embErr) {
        console.warn('[GIT-IMPORT] Vector sync warning:', embErr);
      }
    }

    return NextResponse.json(parsedResult);
  } catch (err) {
    console.error('[GIT-IMPORT-ERROR]', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to import skill from git' },
      { status: 500 }
    );
  }
}
