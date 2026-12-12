import { NextResponse } from 'next/server';
import { spawnPython } from '@/lib/python';

export async function POST() {
  try {
    const child = spawnPython('sync_neural_memory.py', []);
    child.on('error', (err) => {
      console.error(`Error executing sync: ${err.message}`);
    });
    child.unref();

    return NextResponse.json(
      { status: 'QUEUED', message: 'Neural memory synchronization process spawned.' },
      { status: 202 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        status: 'ERROR',
        error: err instanceof Error ? err.message : 'Failed to initiate synchronization',
      },
      { status: 500 }
    );
  }
}
