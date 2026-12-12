import { NextResponse } from 'next/server';
import { resolveWorkspacePath, runPythonText } from '@/lib/python';

const ALLOWED_PROFILES = new Set(['FastViral', 'HighQuality', 'Cinematic', 'Shorts', 'Portrait']);

export async function POST(request: Request) {
  try {
    const { profile, enableAvatar, avatarImagePath } = await request.json();

    const safeProfile =
      typeof profile === 'string' && ALLOWED_PROFILES.has(profile) ? profile : 'FastViral';
    const logs: string[] = [];

    if (enableAvatar && typeof avatarImagePath === 'string' && avatarImagePath.trim()) {
      let safeAvatarPath: string;
      try {
        safeAvatarPath = resolveWorkspacePath(avatarImagePath, [
          'scratch',
          'output',
          'pieces',
          'dashboard/public',
        ]);
      } catch (e) {
        return NextResponse.json(
          { error: e instanceof Error ? e.message : 'Invalid avatar image path' },
          { status: 400 }
        );
      }

      const avatarRes = await runPythonText(
        'execution/generate_avatar_ai.py',
        ['--image', safeAvatarPath, '--audio', './scratch/narration.mp3', '--outdir', './scratch', '--stem', 'avatar_output'],
        { timeoutMs: 180000 }
      );
      logs.push(avatarRes.stdout);

      const renderRes = await runPythonText(
        'execution/moviepy_renderer.py',
        ['--profile', safeProfile, '--avatar', './scratch/avatar_output.mp4'],
        { timeoutMs: 180000 }
      );
      logs.push(renderRes.stdout);
    } else {
      const renderRes = await runPythonText(
        'execution/moviepy_renderer.py',
        ['--profile', safeProfile],
        { timeoutMs: 180000 }
      );
      logs.push(renderRes.stdout);
    }

    return NextResponse.json({ success: true, logs: logs.join('\n') });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Render invocation failed' },
      { status: 500 }
    );
  }
}
