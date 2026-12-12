import { NextResponse } from 'next/server';
import { createReadStream, statSync, existsSync } from 'fs';
import path from 'path';
import { resolveWorkspacePath } from '@/lib/python';

const ALLOWED_VIDEO_DIRS = ['scratch', 'pieces', 'output', 'dashboard/public'];
const ALLOWED_EXTS = new Set(['.mp4', '.webm', '.mov']);

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const filePathParam = searchParams.get('path');

  if (!filePathParam) {
    return new NextResponse('Missing path parameter', { status: 400 });
  }

  let absolutePath: string;
  try {
    absolutePath = resolveWorkspacePath(filePathParam, ALLOWED_VIDEO_DIRS);
  } catch (e) {
    return new NextResponse(e instanceof Error ? e.message : 'Blocked video path', { status: 403 });
  }

  if (!ALLOWED_EXTS.has(path.extname(absolutePath).toLowerCase())) {
    return new NextResponse('Unsupported file extension', { status: 400 });
  }

  if (!existsSync(absolutePath)) {
    return new NextResponse('Video not found', { status: 404 });
  }

  const stat = statSync(absolutePath);
  const fileSize = stat.size;
  const range = request.headers.get('range');

  if (range) {
    const parts = range.replace(/bytes=/, '').split('-');
    const start = Math.max(0, parseInt(parts[0], 10) || 0);
    const end = parts[1] ? Math.min(fileSize - 1, parseInt(parts[1], 10)) : fileSize - 1;
    if (start > end || start >= fileSize) {
      return new NextResponse('Requested range not satisfiable', { status: 416 });
    }
    const chunksize = end - start + 1;
    const file = createReadStream(absolutePath, { start, end });

    const headers = new Headers();
    headers.set('Content-Range', `bytes ${start}-${end}/${fileSize}`);
    headers.set('Accept-Ranges', 'bytes');
    headers.set('Content-Length', chunksize.toString());
    headers.set('Content-Type', 'video/mp4');

    return new NextResponse(file as unknown as BodyInit, {
      status: 206,
      headers,
    });
  } else {
    const headers = new Headers();
    headers.set('Content-Length', fileSize.toString());
    headers.set('Content-Type', 'video/mp4');

    const file = createReadStream(absolutePath);
    return new NextResponse(file as unknown as BodyInit, {
      status: 200,
      headers,
    });
  }
}
