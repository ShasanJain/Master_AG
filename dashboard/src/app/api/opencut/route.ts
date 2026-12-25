import { NextResponse } from 'next/server';
import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';

const OPENCUT_PORT = 3001;
const OPENCUT_URL = `http://127.0.0.1:${OPENCUT_PORT}`;

function getPaths() {
  const repoRoot = path.resolve(process.cwd(), '..');
  const appDir = path.join(repoRoot, '.apps', 'opencut-web');
  const scratchDir = path.join(repoRoot, 'scratch');
  const pidPath = path.join(scratchDir, 'opencut_pid.json');
  const logPath = path.join(scratchDir, 'opencut_live.log');
  return { repoRoot, appDir, scratchDir, pidPath, logPath };
}

async function isOpenCutAlive(): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    const res = await fetch(`${OPENCUT_URL}/api/health`, {
      method: 'GET',
      signal: controller.signal,
      cache: 'no-store',
    });
    clearTimeout(timer);
    return res.ok;
  } catch {
    return false;
  }
}

function readLogTail(logPath: string, maxLines = 40): string {
  if (!fs.existsSync(logPath)) return '';
  try {
    const lines = fs.readFileSync(logPath, 'utf8').split(/\r?\n/);
    return lines.slice(-maxLines).join('\n');
  } catch {
    return '';
  }
}

function readPid(pidPath: string): number | null {
  if (!fs.existsSync(pidPath)) return null;
  try {
    const data = JSON.parse(fs.readFileSync(pidPath, 'utf8'));
    return typeof data.pid === 'number' ? data.pid : null;
  } catch {
    return null;
  }
}

function loadEnvFile(filePath: string): Record<string, string> {
  const out: Record<string, string> = {};
  if (!fs.existsSync(filePath)) return out;
  for (const rawLine of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    out[key] = val;
  }
  return out;
}

export async function GET() {
  const { appDir, pidPath, logPath } = getPaths();
  const installed = fs.existsSync(path.join(appDir, 'node_modules'));
  const running = await isOpenCutAlive();
  const pid = readPid(pidPath);

  return NextResponse.json({
    success: true,
    installed,
    running,
    port: OPENCUT_PORT,
    url: `http://localhost:${OPENCUT_PORT}/projects`,
    pid,
    logs: readLogTail(logPath),
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const action = body?.action === 'stop' ? 'stop' : 'start';
    const { appDir, scratchDir, pidPath, logPath } = getPaths();

    if (!fs.existsSync(scratchDir)) {
      fs.mkdirSync(scratchDir, { recursive: true });
    }

    if (action === 'stop') {
      const pid = readPid(pidPath);
      if (pid) {
        try {
          process.kill(pid, 'SIGKILL');
        } catch {
          // Process already exited
        }
        try { fs.unlinkSync(pidPath); } catch {}
      }
      return NextResponse.json({ success: true, status: 'stopped' });
    }

    if (!fs.existsSync(path.join(appDir, 'node_modules'))) {
      return NextResponse.json(
        { success: false, error: 'OpenCut dependencies not installed in .apps/opencut-web' },
        { status: 400 }
      );
    }

    if (await isOpenCutAlive()) {
      return NextResponse.json({
        success: true,
        status: 'running',
        url: `http://localhost:${OPENCUT_PORT}/projects`,
      });
    }

    // Prefer prebuilt production bundle (`next start`) for <1s launch; fallback to `next dev`
    const outFd = fs.openSync(logPath, 'w');
    fs.writeSync(outFd, `[OpenCut] Starting Next.js sidecar on port ${OPENCUT_PORT}...\n`);

    const nextBin = path.join(appDir, 'node_modules', 'next', 'dist', 'bin', 'next');
    const hasBuild = fs.existsSync(path.join(appDir, '.next', 'BUILD_ID'));
    const nextArgs = hasBuild
      ? [nextBin, 'start', '-p', String(OPENCUT_PORT)]
      : [nextBin, 'dev', '-p', String(OPENCUT_PORT)];
    const fileEnv = {
      ...loadEnvFile(path.join(appDir, '.env')),
      ...loadEnvFile(path.join(appDir, '.env.local')),
    };
    const childEnv: Record<string, string | undefined> = {
      ...process.env,
      ...fileEnv,
      PORT: String(OPENCUT_PORT),
      NODE_ENV: hasBuild ? 'production' : 'development',
    };
    const child = spawn(process.execPath, nextArgs, {
      cwd: appDir,
      env: childEnv as NodeJS.ProcessEnv,
      detached: true,
      stdio: ['ignore', outFd, outFd],
    });
    fs.closeSync(outFd);

    if (child.pid) {
      fs.writeFileSync(pidPath, JSON.stringify({ pid: child.pid, startedAt: new Date().toISOString() }));
    }
    child.unref();

    return NextResponse.json({
      success: true,
      status: 'starting',
      pid: child.pid ?? null,
      url: `http://localhost:${OPENCUT_PORT}/projects`,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
