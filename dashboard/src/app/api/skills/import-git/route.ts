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

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { url, name } = body;

    if (!url || typeof url !== 'string' || !isAllowedGitRepoUrl(url)) {
      return NextResponse.json(
        { error: 'A valid https://github.com/ or https://gitlab.com/ URL is required' },
        { status: 400 }
      );
    }

    const args = [url];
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

    let parsedResult: unknown;
    try {
      parsedResult = JSON.parse(stdout.trim());
    } catch {
      parsedResult = { status: 'output', raw: stdout, stderr };
    }

    try {
      await runPythonText('execution/embed_local_skills.py', [], { timeoutMs: 60000 });
    } catch (embErr) {
      console.warn('[GIT-IMPORT] Vector sync warning:', embErr);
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
