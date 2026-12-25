import { getOrSetTelemetryCache, runPythonJson, telemetryError, telemetrySuccess } from '@/lib/python';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const source = 'execution/system_metrics.py (psutil + nvidia-smi + Ollama /api/tags)';
  const { searchParams } = new URL(request.url);
  const bypass = searchParams.get('refresh') === '1';

  try {
    const data = await getOrSetTelemetryCache(
      'telemetry:resources',
      5000,
      () =>
        runPythonJson<{
          gpu?: { available?: boolean };
          services?: { ollama?: { online?: boolean } };
        }>('system_metrics.py', [], { timeoutMs: 12000 }),
      bypass
    );

    const availability = data.gpu?.available === false ? 'partial' : 'available';
    return telemetrySuccess(data, source, availability);
  } catch (error) {
    return telemetryError(source, error, 500, 'error');
  }
}
