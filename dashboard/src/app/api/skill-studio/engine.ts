// Shared utility: resolves Python cleanly and invokes skill_studio_engine.py without shell interpolation
import { execFile } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { resolveExecutionScript, resolvePythonBin, resolveWorkspaceRoot } from '@/lib/python';

export function runEngine(
  subcommand: string,
  inputData: Record<string, unknown>,
  timeoutMs = 90000
): Promise<unknown> {
  const pythonBin = resolvePythonBin();
  const scriptPath = resolveExecutionScript('skill_studio_engine.py');
  const cwd = resolveWorkspaceRoot();

  return new Promise((resolve, reject) => {
    const tmpFile = path.join(os.tmpdir(), `ss_${subcommand}_${Date.now()}.json`);
    try {
      fs.writeFileSync(tmpFile, JSON.stringify(inputData), 'utf-8');
    } catch (e) {
      return reject(new Error(`Failed to write temp file: ${e}`));
    }

    execFile(
      pythonBin,
      [scriptPath, subcommand, '--input-file', tmpFile],
      { cwd, maxBuffer: 1024 * 1024 * 20, timeout: timeoutMs, windowsHide: true },
      (err, stdout, stderr) => {
        try { fs.unlinkSync(tmpFile); } catch {}

        if (err) {
          const detail = stderr?.slice(0, 500) || err.message;
          return reject(new Error(`Engine error (${subcommand}): ${detail}`));
        }

        try {
          resolve(JSON.parse(stdout));
        } catch {
          reject(new Error(`Parse error: ${stdout.slice(0, 300)}`));
        }
      }
    );
  });
}
