import { runPythonJson, telemetryError, telemetrySuccess } from '@/lib/python';

export const dynamic = 'force-dynamic';

export async function GET() {
  const source = 'execution/telemetry_engine.py (SQLite integrity + dependencies + skills-lock + Ollama)';
  try {
    const data = await runPythonJson<{
      databases?: {
        openmemory?: { status?: string };
        tokens?: { status?: string };
      };
      skills_lock?: { status?: string };
    }>('telemetry_engine.py', ['--endpoint', 'health'], { timeoutMs: 30000 });

    const degraded =
      data.databases?.openmemory?.status !== 'ok' ||
      data.databases?.tokens?.status !== 'ok' ||
      data.skills_lock?.status === 'fail' ||
      data.skills_lock?.status === 'error';

    return telemetrySuccess(data, source, degraded ? 'partial' : 'available');
  } catch (error) {
    return telemetryError(source, error, 500, 'error');
  }
}
