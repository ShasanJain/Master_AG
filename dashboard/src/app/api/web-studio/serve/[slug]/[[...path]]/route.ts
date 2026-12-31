import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import { resolveWorkspaceRoot } from '@/lib/python';

export const dynamic = 'force-dynamic';

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string; path?: string[] }> }
) {
  try {
    const { slug, path: subParts = [] } = await context.params;
    const safeSlug = path.basename(slug || '');
    if (!safeSlug || safeSlug !== slug || safeSlug.includes('..')) {
      return NextResponse.json({ error: 'Invalid site slug' }, { status: 400 });
    }

    const appsRoot = path.resolve(resolveWorkspaceRoot(), 'apps');
    const siteRoot = path.resolve(appsRoot, safeSlug);
    if (!siteRoot.startsWith(appsRoot + path.sep) || !fs.existsSync(siteRoot)) {
      return NextResponse.json({ error: 'Site not found' }, { status: 404 });
    }

    const relPath = subParts.length > 0 ? subParts.join('/') : 'index.html';
    const targetFile = path.resolve(siteRoot, relPath);
    if (!targetFile.startsWith(siteRoot + path.sep) && targetFile !== siteRoot) {
      return NextResponse.json({ error: 'Forbidden path' }, { status: 403 });
    }

    const resolvedFile =
      fs.existsSync(targetFile) && fs.statSync(targetFile).isDirectory()
        ? path.join(targetFile, 'index.html')
        : targetFile;

    if (!fs.existsSync(resolvedFile) || !fs.statSync(resolvedFile).isFile()) {
      return NextResponse.json({ error: 'Asset not found' }, { status: 404 });
    }

    const ext = path.extname(resolvedFile).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const data = fs.readFileSync(resolvedFile);

    return new NextResponse(data, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'no-store',
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Preview error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
