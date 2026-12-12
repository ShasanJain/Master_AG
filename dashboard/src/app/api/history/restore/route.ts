import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { assertSafeId, resolveWorkspaceRoot } from '@/lib/python';

export async function POST(request: Request) {
  try {
    const { id } = await request.json();
    let safeId: string;
    try {
      safeId = assertSafeId(id);
    } catch {
      return NextResponse.json({ error: 'Valid Version ID is required' }, { status: 400 });
    }

    const scratchDir = path.join(resolveWorkspaceRoot(), 'scratch');
    const versionDir = path.join(scratchDir, 'history', safeId);

    if (!fs.existsSync(versionDir)) {
      return NextResponse.json({ error: 'Version not found' }, { status: 404 });
    }

    const filesToCopy = ['semantic_timeline.json', 'timings.json', 'narration.mp3'];
    for (const file of filesToCopy) {
      const src = path.join(versionDir, file);
      if (fs.existsSync(src)) {
        fs.copyFileSync(src, path.join(scratchDir, file));
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('History restore error:', error);
    return NextResponse.json({ error: 'Failed to restore history' }, { status: 500 });
  }
}
