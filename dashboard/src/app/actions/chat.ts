'use server';

import { execFile } from 'child_process';
import { spawn } from 'child_process';
import { getConfig } from './config';
import {
  resolveExecutionScript,
  resolvePythonBin,
  resolveWorkspaceRoot,
  runPythonJson,
} from '@/lib/python';

const execPython = (
  scriptName: string,
  args: string[],
  options?: { input?: string; timeoutMs?: number; env?: Record<string, string | undefined> }
): Promise<string> => {
  const pythonBin = resolvePythonBin();
  const scriptPath = resolveExecutionScript(scriptName);
  const cwd = resolveWorkspaceRoot();

  return new Promise((resolve, reject) => {
    const child = execFile(
      pythonBin,
      [scriptPath, ...args],
      {
        cwd,
        encoding: 'utf-8',
        timeout: options?.timeoutMs ?? 60000,
        maxBuffer: 1024 * 1024 * 10,
        env: options?.env ? { ...process.env, ...options.env } : process.env,
        windowsHide: true,
      },
      (error, stdout, stderr) => {
        if (error) {
          reject(new Error(stderr?.trim() || error.message));
        } else {
          resolve(stdout.toString());
        }
      }
    );

    if (options?.input && child.stdin) {
      child.stdin.write(options.input);
      child.stdin.end();
    }
  });
};

export async function getEngineStatus() {
  try {
    const config = await getConfig(['OLLAMA_MODEL', 'OLLAMA_URL']);
    const model = config['OLLAMA_MODEL'] || 'llama3.2';
    const url = config['OLLAMA_URL'] || 'http://127.0.0.1:11434';

    try {
      const response = await fetch(`${url}/api/tags`, { signal: AbortSignal.timeout(2000) });
      if (response.ok) {
        return { online: true, model };
      }
    } catch {}

    return { online: false, model };
  } catch {
    return { online: false, model: 'llama3.2' };
  }
}

export async function startEngine() {
  try {
    const child = spawn('ollama', ['serve'], {
      detached: true,
      stdio: 'ignore',
      windowsHide: true,
    });
    child.unref();
    return true;
  } catch (e) {
    console.error('Failed to start engine:', e);
    return false;
  }
}

export async function searchMemories(query: string) {
  try {
    const output = await execPython('vector_memory.py', ['search', query, '--limit', '50']);
    const match = output.match(/\[[\s\S]*\]/);
    const results = JSON.parse(match ? match[0] : output.trim());
    return results.map((r: any) => ({
      id: r.id,
      content: r.content,
      metadata: r.metadata || {},
      timestamp: r.metadata?.stored_at || Date.now(),
    }));
  } catch (error) {
    console.error('Search failed:', error);
    return [];
  }
}

export async function getChatHistory() {
  try {
    const output = await execPython('vector_memory.py', ['list', '--json']);
    const match = output.match(/\[[\s\S]*\]/);
    const results = JSON.parse(match ? match[0] : output.trim());
    return results
      .filter((r: any) => r.metadata?.tags?.includes('chat_history'))
      .map((r: any) => ({
        id: r.id,
        content: r.content,
        metadata: r.metadata || {},
        timestamp: r.metadata?.stored_at || Date.now(),
      }));
  } catch (error) {
    console.error('Failed to fetch history:', error);
    return [];
  }
}

export async function sendLocalMessage(
  message: string,
  history: { role: string; content: string }[],
  opts?: { executionId?: string; skillName?: string }
) {
  const config = await getConfig(['OLLAMA_MODEL']);
  const activeModel = config['OLLAMA_MODEL'] || 'llama3.2';
  const skillName =
    opts?.skillName ||
    (message.includes('/audit') ? 'seo-analyzer' : message.includes('/media') ? 'reel-studio' : 'local-chat');

  let executionId = opts?.executionId;
  const tStart = Date.now();

  try {
    if (executionId) {
      await runPythonJson('log_manager.py', [
        '--mode',
        'update',
        '--payload',
        JSON.stringify({
          execution_id: executionId,
          status: 'RUNNING',
          model: activeModel,
          provider: 'ollama',
          event_type: 'EXECUTION_STARTED',
        }),
      ]);
    } else {
      const created = await runPythonJson<{ execution_id?: string }>('log_manager.py', [
        '--mode',
        'write',
        '--payload',
        JSON.stringify({
          mission_name: message.slice(0, 80),
          user_command: message,
          agent_name: 'Jack-Chat',
          skill_name: skillName,
          model: activeModel,
          provider: 'ollama',
          status: 'RUNNING',
          validation_status: 'UNVERIFIED',
        }),
      ]);
      executionId = created.execution_id;
      if (executionId) {
        await runPythonJson('log_manager.py', [
          '--mode',
          'event',
          '--payload',
          JSON.stringify({ execution_id: executionId, event_type: 'EXECUTION_STARTED', actor: 'Jack-Chat' }),
        ]);
      }
    }
  } catch (logErr) {
    console.error('Execution start logging failed:', logErr);
  }

  try {
    const messages = [...history, { role: 'user', content: message }];
    const output = await execPython('ollama_inference.py', [], {
      input: JSON.stringify(messages),
      timeoutMs: 120000,
      env: executionId ? { JACK_EXECUTION_ID: executionId } : undefined,
    });

    const responseText = output.trim();
    const durationMs = Date.now() - tStart;
    const isErr = responseText.startsWith('Neural Error:');

    try {
      const pythonBin = resolvePythonBin();
      const vmPath = resolveExecutionScript('vector_memory.py');
      execFile(
        pythonBin,
        [vmPath, 'store', message.substring(0, 500), '--sector', 'episodic'],
        { cwd: resolveWorkspaceRoot(), windowsHide: true },
        (err) => {
          if (err) console.error('Memory Storage Error:', err);
        }
      );
    } catch {}

    if (executionId) {
      await runPythonJson('log_manager.py', [
        '--mode',
        'update',
        '--payload',
        JSON.stringify({
          execution_id: executionId,
          status: isErr ? 'FAILED' : 'COMPLETED',
          duration_ms: durationMs,
          error_message: isErr ? responseText : null,
          validation_status: isErr ? 'FAIL' : 'UNVERIFIED',
          event_type: isErr ? 'EXECUTION_FAILED' : 'EXECUTION_COMPLETED',
        }),
      ]).catch(() => {});
    }

    return { role: 'assistant', content: responseText, executionId };
  } catch (error) {
    const durationMs = Date.now() - tStart;
    const errMsg = error instanceof Error ? error.message : String(error);
    if (executionId) {
      await runPythonJson('log_manager.py', [
        '--mode',
        'update',
        '--payload',
        JSON.stringify({
          execution_id: executionId,
          status: 'FAILED',
          duration_ms: durationMs,
          error_message: errMsg,
          validation_status: 'FAIL',
          event_type: 'EXECUTION_FAILED',
        }),
      ]).catch(() => {});
    }
    console.error('Chat error:', error);
    return {
      role: 'assistant',
      content: 'Error: Failed to connect to local neural engine.',
      executionId,
    };
  }
}

export async function deleteMemory(id: string) {
  try {
    await execPython('vector_memory.py', ['forget', id]);
    return true;
  } catch (e) {
    console.error('Delete failed:', e);
    return false;
  }
}

export async function togglePinMemory(id: string, pinned: boolean) {
  try {
    await execPython('vector_memory.py', ['update', id, 'pinned', String(pinned)]);
    return true;
  } catch (e) {
    console.error('Pin failed:', e);
    return false;
  }
}

export async function toggleArchiveMemory(id: string, archived: boolean) {
  try {
    await execPython('vector_memory.py', ['update', id, 'archived', String(archived)]);
    return true;
  } catch (e) {
    console.error('Archive failed:', e);
    return false;
  }
}

export async function executeSwarmCommand(command: string) {
  const skill = command.includes('/audit')
    ? 'seo-analyzer'
    : command.includes('/media')
      ? 'reel-studio'
      : 'swarm-command-handoff';

  try {
    const created = await runPythonJson<{ execution_id: string; status: string }>('log_manager.py', [
      '--mode',
      'write',
      '--payload',
      JSON.stringify({
        mission_name: `Command Handoff: ${command.slice(0, 60)}`,
        user_command: command,
        agent_name: 'Jack-Command',
        skill_name: skill,
        status: 'QUEUED',
        validation_status: 'UNVERIFIED',
        metadata: { handoff_target: '/chat', note: 'Queued from home command input; awaiting execution in /chat.' },
      }),
    ]);

    return {
      ok: true,
      executionId: created.execution_id,
      status: 'QUEUED' as const,
      command,
    };
  } catch (e) {
    console.error('Command queuing failed:', e);
    return {
      ok: false,
      executionId: null,
      status: 'FAILED' as const,
      command,
      error: e instanceof Error ? e.message : String(e),
    };
  }
}
