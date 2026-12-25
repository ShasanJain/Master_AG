import { execFile, spawn, type ChildProcessWithoutNullStreams } from 'child_process';
import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';

export type DataAvailability =
  | 'available'
  | 'empty'
  | 'partial'
  | 'unavailable'
  | 'error';

export interface TelemetryEnvelope<T> {
  data: T | null;
  source: string | string[];
  lastUpdated: string;
  availability: DataAvailability;
  error?: string;
}

let cachedWorkspaceRoot: string | null = null;
let cachedPythonBin: string | null = null;

/**
 * Resolve the Master_AG workspace root portably regardless of whether cwd is
 * `Master_AG` or `Master_AG/dashboard`.
 */
export function resolveWorkspaceRoot(): string {
  if (cachedWorkspaceRoot && fs.existsSync(path.join(cachedWorkspaceRoot, 'execution'))) {
    return cachedWorkspaceRoot;
  }

  const envRoot = process.env.JACK_WORKSPACE_ROOT;
  const candidates = [
    envRoot ? path.resolve(envRoot) : '',
    process.cwd(),
    path.resolve(/*turbopackIgnore: true*/ process.cwd(), '..'),
    path.resolve(/*turbopackIgnore: true*/ process.cwd(), '../..'),
  ].filter(Boolean);

  for (const dir of candidates) {
    if (fs.existsSync(path.join(/*turbopackIgnore: true*/ dir, 'execution')) && fs.existsSync(path.join(/*turbopackIgnore: true*/ dir, 'skills'))) {
      cachedWorkspaceRoot = dir;
      return dir;
    }
  }

  throw new Error(`Unable to locate Master_AG workspace root from cwd=${process.cwd()}`);
}

export function resolveExecutionScript(scriptName: string): string {
  const safeName = path.basename(scriptName);
  if (!safeName.endsWith('.py')) {
    throw new Error(`Invalid Python script name: ${scriptName}`);
  }
  const scriptPath = path.join(resolveWorkspaceRoot(), 'execution', safeName);
  if (!fs.existsSync(scriptPath)) {
    throw new Error(`Execution script not found: execution/${safeName}`);
  }
  return scriptPath;
}

/**
 * Resolve Python executable cleanly across platforms without hardcoded user paths.
 * Priority: JACK_PYTHON_BIN / PYTHON_BIN -> repo .venv -> py launcher / python / python3 on PATH.
 */
export function resolvePythonBin(): string {
  if (cachedPythonBin) {
    return cachedPythonBin;
  }

  const envBin = process.env.JACK_PYTHON_BIN || process.env.PYTHON_BIN;
  if (envBin) {
    if (path.isAbsolute(envBin) && !fs.existsSync(envBin)) {
      throw new Error(`Configured Python executable does not exist: ${envBin}`);
    }
    cachedPythonBin = envBin;
    return envBin;
  }

  try {
    const root = resolveWorkspaceRoot();
    const venvCandidates = process.platform === 'win32'
      ? [
          path.join(root, '.venv', 'Scripts', 'python.exe'),
          path.join(root, 'venv', 'Scripts', 'python.exe'),
        ]
      : [
          path.join(root, '.venv', 'bin', 'python'),
          path.join(root, 'venv', 'bin', 'python'),
        ];

    for (const candidate of venvCandidates) {
      if (fs.existsSync(candidate)) {
        cachedPythonBin = candidate;
        return candidate;
      }
    }
  } catch {
    // Fall back to PATH lookup below if workspace root lookup fails
  }

  const pathEntries = (process.env.PATH || '').split(path.delimiter).filter(Boolean);
  const exeNames = process.platform === 'win32' ? ['python.exe', 'python3.exe'] : ['python3', 'python'];
  for (const dir of pathEntries) {
    for (const exe of exeNames) {
      const full = path.join(dir, exe);
      // Skip Windows Store alias stubs that redirect instead of executing Python
      if (full.toLowerCase().includes('windowsapps')) continue;
      if (fs.existsSync(full)) {
        cachedPythonBin = full;
        return full;
      }
    }
  }

  cachedPythonBin = process.platform === 'win32' ? 'python' : 'python3';
  return cachedPythonBin;
}

export interface RunPythonOptions {
  timeoutMs?: number;
  maxBufferBytes?: number;
  env?: Record<string, string | undefined>;
}

/**
 * Argument-safe Python invocation using execFile (never invokes a shell).
 */
export function runPythonJson<T = unknown>(
  scriptName: string,
  args: string[] = [],
  options: RunPythonOptions = {}
): Promise<T> {
  const pythonBin = resolvePythonBin();
  const scriptPath = resolveExecutionScript(scriptName);
  const cwd = resolveWorkspaceRoot();
  const timeout = options.timeoutMs ?? 20000;
  const maxBuffer = options.maxBufferBytes ?? 1024 * 1024 * 10;

  return new Promise<T>((resolve, reject) => {
    execFile(
      pythonBin,
      [scriptPath, ...args],
      {
        cwd,
        timeout,
        maxBuffer,
        env: options.env ? { ...process.env, ...options.env } : process.env,
        windowsHide: true,
      },
      (err, stdout, stderr) => {
        if (err) {
          const detail = stderr?.trim() || err.message;
          return reject(new Error(`Python execution failed (${scriptName}): ${detail.slice(0, 600)}`));
        }
        try {
          resolve(JSON.parse(stdout) as T);
        } catch {
          reject(new Error(`Invalid JSON from ${scriptName}: ${stdout.slice(0, 300)}`));
        }
      }
    );
  });
}

/**
 * Resolve a script under workspace root (e.g. execution/foo.py or ops/bar.py) safely.
 */
export function resolveWorkspaceScript(relScriptPath: string): string {
  if (!relScriptPath || relScriptPath.includes('\0') || path.isAbsolute(relScriptPath)) {
    throw new Error(`Invalid relative script path: ${relScriptPath}`);
  }
  const root = resolveWorkspaceRoot();
  const normalized = path.normalize(relScriptPath);
  const full = path.resolve(/*turbopackIgnore: true*/ root, normalized);
  const rel = path.relative(root, full);
  if (rel.startsWith('..') || path.isAbsolute(rel) || !full.endsWith('.py')) {
    throw new Error(`Script path escapes workspace or is not .py: ${relScriptPath}`);
  }
  const topDir = rel.split(path.sep)[0];
  if (topDir !== 'execution' && topDir !== 'ops') {
    throw new Error(`Script must live in execution/ or ops/: ${relScriptPath}`);
  }
  if (!fs.existsSync(full)) {
    throw new Error(`Script not found: ${relScriptPath}`);
  }
  return full;
}

/**
 * Argument-safe Python invocation returning stdout/stderr without spawning a shell.
 */
export function runPythonText(
  relScriptPath: string,
  args: string[] = [],
  options: RunPythonOptions = {}
): Promise<{ stdout: string; stderr: string }> {
  const pythonBin = resolvePythonBin();
  const scriptPath = resolveWorkspaceScript(relScriptPath);
  const cwd = resolveWorkspaceRoot();
  const timeout = options.timeoutMs ?? 60000;
  const maxBuffer = options.maxBufferBytes ?? 1024 * 1024 * 10;

  return new Promise((resolve, reject) => {
    execFile(
      pythonBin,
      [scriptPath, ...args],
      {
        cwd,
        timeout,
        maxBuffer,
        env: options.env ? { ...process.env, ...options.env } : process.env,
        windowsHide: true,
      },
      (err, stdout, stderr) => {
        if (err) {
          const detail = stderr?.trim() || stdout?.trim() || err.message;
          return reject(new Error(detail.slice(0, 800)));
        }
        resolve({ stdout, stderr });
      }
    );
  });
}

/**
 * Jail a user-provided relative or absolute path strictly inside the workspace root
 * (and optional allowed subdirectories such as ['scratch', 'pieces', 'output']).
 */
export function resolveWorkspacePath(userPath: string, allowedSubdirs?: string[]): string {
  if (!userPath || typeof userPath !== 'string' || userPath.includes('\0')) {
    throw new Error('Invalid file path');
  }
  const root = path.resolve(resolveWorkspaceRoot());
  const candidate = path.isAbsolute(userPath)
    ? path.resolve(/*turbopackIgnore: true*/ userPath)
    : path.resolve(/*turbopackIgnore: true*/ root, userPath);

  const relFromRoot = path.relative(root, candidate);
  if (relFromRoot === '' || relFromRoot.startsWith('..') || path.isAbsolute(relFromRoot)) {
    throw new Error('Path must reside inside the workspace root');
  }

  if (allowedSubdirs && allowedSubdirs.length > 0) {
    const insideAllowed = allowedSubdirs.some((sub) => {
      const subRoot = path.resolve(root, sub);
      const rel = path.relative(subRoot, candidate);
      return rel !== '' && !rel.startsWith('..') && !path.isAbsolute(rel);
    });
    if (!insideAllowed) {
      throw new Error(`Path must reside inside allowed directories: ${allowedSubdirs.join(', ')}`);
    }
  }

  return candidate;
}

export function assertSafeId(rawId: unknown): string {
  if (typeof rawId !== 'string' || !/^[a-zA-Z0-9._-]{1,128}$/.test(rawId) || rawId === '.' || rawId === '..') {
    throw new Error('Invalid identifier');
  }
  return rawId;
}

export function isSafeExternalHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host === '0.0.0.0' ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('169.254.') ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
      host.startsWith('fc') ||
      host.startsWith('fd') ||
      host.startsWith('fe80:')
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function spawnPython(scriptName: string, args: string[] = []): ChildProcessWithoutNullStreams {
  const pythonBin = resolvePythonBin();
  const scriptPath = resolveExecutionScript(scriptName);
  const cwd = resolveWorkspaceRoot();
  return spawn(pythonBin, [scriptPath, ...args], {
    cwd,
    windowsHide: true,
    stdio: 'pipe',
  });
}

export function telemetrySuccess<T>(
  data: T,
  source: string | string[],
  availability: DataAvailability = 'available',
  status = 200
): NextResponse<TelemetryEnvelope<T>> {
  return NextResponse.json(
    {
      data,
      source,
      lastUpdated: new Date().toISOString(),
      availability,
    },
    { status }
  );
}

const telemetryMemoryCache = new Map<string, { expiresAt: number; value: unknown }>();

/**
 * Deduplicate rapid identical Python telemetry spawns with short-lived in-memory TTL cache.
 */
export async function getOrSetTelemetryCache<T>(
  key: string,
  ttlMs: number,
  loader: () => Promise<T>,
  bypass = false
): Promise<T> {
  const now = Date.now();
  if (!bypass && ttlMs > 0) {
    const hit = telemetryMemoryCache.get(key);
    if (hit && hit.expiresAt > now) {
      return hit.value as T;
    }
  }
  const value = await loader();
  telemetryMemoryCache.set(key, { expiresAt: now + ttlMs, value });
  return value;
}

export function telemetryError(
  source: string | string[],
  error: unknown,
  status = 500,
  availability: DataAvailability = 'error'
): NextResponse<TelemetryEnvelope<null>> {
  const message = error instanceof Error ? error.message : String(error);
  return NextResponse.json(
    {
      data: null,
      source,
      lastUpdated: new Date().toISOString(),
      availability,
      error: message,
    },
    { status }
  );
}
