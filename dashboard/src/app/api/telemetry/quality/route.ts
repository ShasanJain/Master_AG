import { runPythonJson, telemetryError, telemetrySuccess } from '@/lib/python';

export const dynamic = 'force-dynamic';

export async function GET() {
  const source = 'pieces/*/ (piece.json, renders/final.mp4, review/)';
  try {
    const data = await runPythonJson<{
      summary?: { total_pieces?: number; structured_reports?: number; rendered_videos?: number };
    }>('telemetry_engine.py', ['--endpoint', 'quality'], { timeoutMs: 10000 });

    const totalPieces = data.summary?.total_pieces ?? 0;
    const structured = data.summary?.structured_reports ?? 0;
    const availability =
      totalPieces === 0 ? 'empty' : structured > 0 ? 'available' : 'partial';

    return telemetrySuccess(data, source, availability);
  } catch (error) {
    return telemetryError(source, error, 500, 'error');
  }
}
