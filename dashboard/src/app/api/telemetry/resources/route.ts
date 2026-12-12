import { runPythonJson, telemetryError, telemetrySuccess } from '@/lib/python';

export const dynamic = 'force-dynamic';

export async function GET() {
  const source = 'execution/system_metrics.py (psutil + nvidia-smi + Ollama /api/tags)';
  try {
    const data = await runPythonJson<{
      gpu?: { available?: boolean };
      services?: { ollama?: { online?: boolean } };
    }>('system_metrics.py', [], { timeoutMs: 10000 });

    const availability = data.gpu?.available === false ? 'partial' : 'available';
    return telemetrySuccess(data, source, availability);
  } catch (error) {
    return telemetryError(source, error, 500, 'error');
  }
}
