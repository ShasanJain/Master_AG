#!/usr/bin/env node
// Unified neural TTS synthesis for animate pieces (Kokoro / Gemini / Edge via execution/tts_engine.py).
//   usage: node tools/tts.mjs pieces/<name> [--engine auto|kokoro|gemini|edge] [--voice am_michael] [--speed 1.0] [--rate +0%] [--pitch +0Hz]
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
if (!argv[0] || argv[0].startsWith('--')) {
  console.error('usage: node tools/tts.mjs pieces/<name> [--engine auto|kokoro|gemini|edge] [--voice <name>] [--speed 1.0]');
  process.exit(2);
}

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, '../../../..');
const ROOT = path.resolve(argv[0]);
const VDIR = path.join(ROOT, 'voice');
const SCRIPT_PATH = path.join(VDIR, 'script.json');

if (!fs.existsSync(SCRIPT_PATH)) {
  console.error(`Error: "${SCRIPT_PATH}" not found. Create script.json first.`);
  process.exit(1);
}

const ENGINE = opt('--engine', 'auto');
const VOICE = opt('--voice', '');
const RATE = opt('--rate', '+0%');
const PITCH = opt('--pitch', '+0Hz');
const SPEED = opt('--speed', '1.0');

console.log(`Generating unified neural TTS takes for ${path.basename(ROOT)} (engine: ${ENGINE})...`);

const pyScript = `
import json, os, pathlib, sys
sys.path.insert(0, os.path.join(sys.argv[6], 'execution'))
from tts_engine import synthesize_text

script_path = sys.argv[1]
vdir = pathlib.Path(script_path).parent
cli_engine, cli_voice, cli_rate, cli_pitch, cli_speed = sys.argv[2], sys.argv[3] or None, sys.argv[4], sys.argv[5], float(sys.argv[7])

S = json.loads(pathlib.Path(script_path).read_text(encoding='utf-8'))

def rate_to_speed(rate_str, base_speed):
    if not rate_str or not rate_str.endswith('%'):
        return base_speed
    try:
        return max(0.75, min(1.5, 1.0 + int(rate_str[:-1]) / 100.0))
    except ValueError:
        return base_speed

for i, line in enumerate(S.get('lines', [])):
    text = (line.get('text') or '').strip()
    if not text:
        continue
    lid = line.get('id', f'l{i+1}')
    fname = line.get('file', f'{lid}.wav')
    fpath = vdir / fname
    l_voice = line.get('voice') or S.get('voice') or cli_voice
    l_engine = line.get('engine') or S.get('engine') or cli_engine
    if l_engine == 'auto' and l_voice and '-' in l_voice and 'Neural' in l_voice:
        l_engine = 'edge'
    l_speed = float(line.get('speed', rate_to_speed(line.get('rate', S.get('rate', cli_rate)), cli_speed)))
    l_pitch = line.get('pitch', S.get('pitch', cli_pitch))
    l_style = line.get('style') or S.get('style')
    meta = synthesize_text(text, fpath, engine=l_engine, voice=l_voice, speed=l_speed, style=l_style, pitch=l_pitch)
    print(f"  {fname} [{line.get('role', 'narrator')}] -> {meta['engine']} ({meta['voice']})")
`;

const res = spawnSync(
  process.platform === 'win32' ? 'python' : 'python3',
  ['-c', pyScript, SCRIPT_PATH, ENGINE, VOICE, RATE, PITCH, REPO_ROOT, SPEED],
  { stdio: 'inherit' },
);
if (res.status !== 0) {
  console.error('TTS synthesis failed.');
  process.exit(1);
}

console.log('Synthesized all takes. Now running tools/voice.mjs to align timeline...');
const voiceRes = spawnSync('node', [path.join(HERE, 'voice.mjs'), argv[0]], { stdio: 'inherit' });
if (voiceRes.status !== 0) {
  console.error('voice.mjs alignment failed.');
  process.exit(1);
}

console.log(`TTS generation and timeline alignment complete for ${path.basename(ROOT)}!`);
