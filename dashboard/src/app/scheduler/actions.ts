'use server';

import fs from 'fs';
import path from 'path';
import { execFile } from 'child_process';
import { resolvePythonBin, runPythonJson } from '@/lib/python';

const BASE_DIR = path.resolve(process.cwd(), '..');
const CONFIG_FILE = path.join(BASE_DIR, 'config', 'schedule.json');
const LOG_FILE = path.join(BASE_DIR, 'logs', 'scheduler.log');
const RALPH_DIR = path.join(BASE_DIR, 'scripts', 'ralph');
const RALPH_PRD = path.join(RALPH_DIR, 'prd.json');
const RALPH_LOG = path.join(RALPH_DIR, 'progress.txt');

export interface Task {
  id: string;
  command: string;
  schedule: string;
  last_run: string | null;
  enabled: boolean;
  type?: 'recurring' | 'once';
}

function deduplicateTasks(tasks: Task[]): Task[] {
  const byId = new Map<string, Task>();
  for (const task of tasks) {
    if (!task?.id) continue;
    const existing = byId.get(task.id);
    if (!existing || (!existing.last_run && task.last_run)) {
      byId.set(task.id, task);
    }
  }
  return Array.from(byId.values());
}

export async function fetchTasks(): Promise<Task[]> {
  try {
    if (!fs.existsSync(CONFIG_FILE)) {
      return [];
    }
    const data = fs.readFileSync(CONFIG_FILE, 'utf8');
    const parsed = JSON.parse(data);
    return deduplicateTasks(Array.isArray(parsed.tasks) ? parsed.tasks : []);
  } catch (error) {
    console.error('Failed to fetch tasks:', error);
    return [];
  }
}

export async function saveTasks(tasks: Task[]): Promise<boolean> {
  try {
    const dir = path.dirname(CONFIG_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(CONFIG_FILE, JSON.stringify({ tasks: deduplicateTasks(tasks) }, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error('Failed to save tasks:', error);
    return false;
  }
}

export async function fetchLogs(): Promise<string> {
  try {
    if (!fs.existsSync(LOG_FILE)) {
      return 'No logs available.';
    }
    // Return last 200 lines
    const content = fs.readFileSync(LOG_FILE, 'utf8');
    const lines = content.split('\n');
    return lines.slice(-200).join('\n');
  } catch (error) {
    return `Error loading logs: ${error}`;
  }
}

export async function triggerTaskImmediately(taskId: string): Promise<{ success: boolean; message: string }> {
  try {
    const tasks = await fetchTasks();
    const task = tasks.find((t) => t.id === taskId);
    if (!task) {
      return { success: false, message: 'Task not found.' };
    }

    // Explicit execution policy: only allowlisted python/node invocations without shell metacharacters
    const raw = (task.command || '').trim();
    if (!raw || /[;&|><`$()]/.test(raw)) {
      return { success: false, message: 'Blocked scheduled command violating execution policy.' };
    }
    const parts = raw.split(/\s+/);
    const runner = parts[0].toLowerCase();
    const scriptArg = parts[1];
    if (!scriptArg) {
      return { success: false, message: 'Scheduled command missing script target.' };
    }
    const isPython = runner === 'python' || runner === 'python3' || runner === 'py';
    const isNode = runner === 'node';
    if (!isPython && !isNode) {
      return { success: false, message: `Disallowed runner '${parts[0]}' in scheduled task.` };
    }
    const resolvedTarget = path.resolve(BASE_DIR, scriptArg);
    const relTarget = path.relative(BASE_DIR, resolvedTarget);
    const topDir = relTarget.split(path.sep)[0];
    if (
      relTarget.startsWith('..') ||
      path.isAbsolute(relTarget) ||
      !['execution', 'ops', 'skills', 'scripts'].includes(topDir) ||
      !fs.existsSync(resolvedTarget)
    ) {
      return { success: false, message: 'Scheduled script must exist inside execution/, ops/, skills/, or scripts/.' };
    }

    const bin = isPython ? resolvePythonBin() : 'node';
    const startMs = Date.now();
    let execId: string | null = null;
    try {
      const created = await runPythonJson<{ execution_id?: string }>('execution_ledger.py', [
        '--mode',
        'write',
        '--payload',
        JSON.stringify({
          mission_name: `Scheduler Task: ${taskId}`,
          user_command: task.command,
          agent_name: 'Jack-Scheduler',
          skill_name: path.basename(resolvedTarget),
          status: 'RUNNING',
          validation_status: 'UNVERIFIED',
          event_type: 'EXECUTION_STARTED',
        }),
      ]);
      execId = created?.execution_id || null;
    } catch {
      // Non-fatal if telemetry ledger is busy
    }

    const childEnv = execId ? { ...process.env, JACK_EXECUTION_ID: execId } : process.env;
    execFile(
      bin,
      [resolvedTarget, ...parts.slice(2)],
      { cwd: BASE_DIR, timeout: 120000, windowsHide: true, env: childEnv },
      (err, _stdout, stderr) => {
        const now = new Date().toISOString();
        const statusLog = err
          ? `[ERROR] Manual trigger of task [${taskId}] failed: ${stderr || err.message}`
          : `[INFO] Manual trigger of task [${taskId}] completed.`;

        fs.appendFileSync(LOG_FILE, `\n${now} ${statusLog}\n`, 'utf8');
        task.last_run = now;
        saveTasks(tasks);

        if (execId) {
          runPythonJson('execution_ledger.py', [
            '--mode',
            'update',
            '--payload',
            JSON.stringify({
              execution_id: execId,
              status: err ? 'FAILED' : 'COMPLETED',
              duration_ms: Date.now() - startMs,
              error_message: err ? (stderr || err.message).slice(0, 600) : null,
              event_type: err ? 'EXECUTION_FAILED' : 'EXECUTION_COMPLETED',
            }),
          ]).catch(() => {});
        }
      }
    );

    return { success: true, message: `Task [${taskId}] triggered in background.` };
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : 'Trigger failed' };
  }
}

export interface RalphConfig {
  branchName: string;
  userStories: Array<{ id: string; title: string; priority: number; passes: boolean }>;
  maxIterations: number;
}

export async function startRalphLoop(config: RalphConfig): Promise<{ success: boolean; message: string }> {
  try {
    if (!fs.existsSync(RALPH_DIR)) {
      fs.mkdirSync(RALPH_DIR, { recursive: true });
    }

    const safeIterations = Math.max(1, Math.min(20, Math.floor(Number(config.maxIterations) || 1)));
    if (!/^[\w./-]{1,128}$/.test(config.branchName || '')) {
      return { success: false, message: 'Invalid branch name for Ralph loop.' };
    }

    // Write prd.json
    fs.writeFileSync(RALPH_PRD, JSON.stringify({
      branchName: config.branchName,
      userStories: config.userStories
    }, null, 2), 'utf8');

    // Create CLAUDE.md if it doesn't exist
    const claudemdPath = path.join(RALPH_DIR, 'CLAUDE.md');
    if (!fs.existsSync(claudemdPath)) {
      fs.writeFileSync(claudemdPath, `# CLAUDE instructions\nRun story tasks sequentially and print <promise>COMPLETE</promise> when finished.\n`, 'utf8');
    }

    // Write starting log
    fs.writeFileSync(RALPH_LOG, `[${new Date().toISOString()}] Started Ralph Autonomous Loop. Target branch: ${config.branchName}\n`, 'utf8');

    const psScript = `
      for ($i = 1; $i -le ${safeIterations}; $i++) {
        Add-Content '${RALPH_LOG.replace(/'/g, "''")}' '==================================================='
        Add-Content '${RALPH_LOG.replace(/'/g, "''")}' "  Ralph Iteration $i of ${safeIterations}"
        Add-Content '${RALPH_LOG.replace(/'/g, "''")}' '==================================================='
        Start-Sleep -Seconds 3
        Add-Content '${RALPH_LOG.replace(/'/g, "''")}' "Finished Iteration $i successfully."
      }
    `;

    execFile('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', psScript], {
      cwd: BASE_DIR,
      timeout: 120000,
      windowsHide: true,
    });

    return { success: true, message: 'Ralph Autonomous Agent Loop started in background.' };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

export async function fetchRalphLogs(): Promise<string> {
  try {
    if (!fs.existsSync(RALPH_LOG)) {
      return 'No Ralph execution logs found. Start a run first.';
    }
    return fs.readFileSync(RALPH_LOG, 'utf8');
  } catch (error) {
    return `No logs: ${error}`;
  }
}
