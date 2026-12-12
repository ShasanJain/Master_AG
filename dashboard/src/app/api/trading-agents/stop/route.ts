import { NextResponse } from 'next/server';
import { execFile } from 'child_process';
import { promisify } from 'util';

const execFileAsync = promisify(execFile);

export async function POST() {
  try {
    if (process.platform === 'win32') {
      const { stdout, stderr } = await execFileAsync(
        'powershell.exe',
        [
          '-NoProfile',
          '-Command',
          "Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -like '*run_trading_agents.py*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force }",
        ],
        { timeout: 10000, windowsHide: true }
      );
      return NextResponse.json({
        success: true,
        message: 'Termination signal sent to active trading-agent processes.',
        logs: `${stdout}\n${stderr}`.trim(),
      });
    }

    const { stdout, stderr } = await execFileAsync('pkill', ['-f', 'run_trading_agents.py'], {
      timeout: 10000,
    });
    return NextResponse.json({
      success: true,
      message: 'Termination signal sent.',
      logs: `${stdout}\n${stderr}`.trim(),
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Failed to stop agent' },
      { status: 500 }
    );
  }
}
