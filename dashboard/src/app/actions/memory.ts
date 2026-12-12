'use server';

import { execFileSync } from 'child_process';
import { revalidatePath } from 'next/cache';
import { assertSafeId, resolveExecutionScript, resolvePythonBin } from '@/lib/python';

export async function purgeMemory(
  action: 'all' | 'short' | 'long' | 'id',
  id?: string | FormData
) {
  const targetId = typeof id === 'string' ? id : undefined;

  try {
    const pythonBin = resolvePythonBin();
    const scriptPath = resolveExecutionScript('vector_memory.py');
    let args: string[] | null = null;

    if (action === 'all') {
      args = ['purge', '--all'];
    } else if (action === 'short') {
      args = ['purge', '--sector', 'episodic'];
    } else if (action === 'long') {
      args = ['purge', '--sector', 'semantic'];
    } else if (action === 'id' && targetId) {
      args = ['forget', assertSafeId(targetId)];
    }

    if (args) {
      execFileSync(pythonBin, [scriptPath, ...args], {
        encoding: 'utf-8',
        timeout: 30000,
        windowsHide: true,
      });
    }

    revalidatePath('/memory');
  } catch (error) {
    console.error('Purge error:', error);
  }
}

export async function syncSystemMemory() {
  try {
    const pythonBin = resolvePythonBin();
    const scriptPath = resolveExecutionScript('sync_neural_memory.py');
    const output = execFileSync(pythonBin, [scriptPath], {
      encoding: 'utf-8',
      timeout: 120000,
      windowsHide: true,
    });
    revalidatePath('/memory');
    revalidatePath('/neural');
    return { success: true, message: output.trim() };
  } catch (error) {
    console.error('Sync error:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Failed to synchronize memory.',
    };
  }
}

export async function fetchMemories(page: number, limit: number, sector: string, search: string) {
  try {
    const pythonBin = resolvePythonBin();
    const scriptPath = resolveExecutionScript('vector_memory.py');
    const safeLimit = Math.max(1, Math.min(100, Math.floor(Number(limit) || 20)));
    const safePage = Math.max(1, Math.floor(Number(page) || 1));

    const args = [
      'list_paginated',
      '--limit',
      String(safeLimit),
      '--offset',
      String((safePage - 1) * safeLimit),
    ];
    if (sector && sector !== 'all') {
      args.push('--sector', assertSafeId(sector));
    }
    if (search && search.trim() !== '') {
      args.push('--search', search.trim().slice(0, 200));
    }

    const output = execFileSync(pythonBin, [scriptPath, ...args], {
      encoding: 'utf-8',
      timeout: 20000,
      windowsHide: true,
    });
    return JSON.parse(output.trim());
  } catch (error) {
    console.error('fetchMemories error:', error);
    return { items: [], total: 0 };
  }
}
