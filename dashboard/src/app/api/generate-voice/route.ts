import { NextResponse } from 'next/server';
import { runPythonText } from '@/lib/python';

const ALLOWED_ENGINES = new Set(['edge', 'kokoro', 'elevenlabs', 'pyttsx3', 'coqui', 'sapi5']);

export async function POST(request: Request) {
  try {
    const { engine, mode, topic, viralTopic, script, voice, speed } = await request.json();

    const safeEngine =
      typeof engine === 'string' && ALLOWED_ENGINES.has(engine.toLowerCase())
        ? engine.toLowerCase()
        : 'edge';
    const safeVoice =
      typeof voice === 'string' && /^[a-zA-Z0-9._\-\s()]{1,80}$/.test(voice) ? voice : 'Jasper';
    const numericSpeed = Number(speed ?? 1.0);
    if (!Number.isFinite(numericSpeed) || numericSpeed < 0.25 || numericSpeed > 3.0) {
      return NextResponse.json({ error: 'Speed must be between 0.25 and 3.0' }, { status: 400 });
    }

    const scriptArgs: string[] = [];
    let brollTopic = 'technology';

    if (mode === 'script' && typeof script === 'string' && script.trim()) {
      scriptArgs.push('--script', script);
      brollTopic = script.trim().slice(0, 50);
    } else if (mode === 'topic' && typeof topic === 'string' && topic.trim()) {
      scriptArgs.push('--topic', topic);
      brollTopic = topic.trim();
    } else if (mode === 'auto' && typeof viralTopic === 'string' && viralTopic.trim()) {
      scriptArgs.push('--viral-topic', viralTopic);
      brollTopic = viralTopic.trim().split(/\s+/).slice(0, 3).join(' ');
    }

    const logs: string[] = [];

    const s1 = await runPythonText('execution/script_generator.py', scriptArgs, { timeoutMs: 90000 });
    logs.push(s1.stdout);

    const s2 = await runPythonText('ops/broll_fetcher.py', ['--topic', brollTopic], { timeoutMs: 90000 });
    logs.push(s2.stdout);

    const s3 = await runPythonText(
      'execution/video_brain_tts.py',
      [
        '--file',
        './scratch/viral_script.txt',
        '--engine',
        safeEngine,
        '--voice',
        safeVoice,
        '--speed',
        String(numericSpeed),
      ],
      { timeoutMs: 120000 }
    );
    logs.push(s3.stdout);

    const s4 = await runPythonText(
      'execution/video_brain_semantic.py',
      ['--timings', './scratch/timings.json', '--outdir', './scratch'],
      { timeoutMs: 90000 }
    );
    logs.push(s4.stdout);

    return NextResponse.json({ success: true, logs: logs.join('\n') });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Voice generation failed' },
      { status: 500 }
    );
  }
}
