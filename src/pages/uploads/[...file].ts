import type { APIRoute } from 'astro';
import { readFileSync, existsSync } from 'fs';
import { join, extname, resolve } from 'path';

const MIME_TYPES: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.avif': 'image/avif',
};

export const GET: APIRoute = ({ params }) => {
  const file = params.file;
  if (!file) return new Response('Not found', { status: 404 });

  const uploadsDir = resolve(process.cwd(), 'public', 'uploads');
  const filePath = resolve(uploadsDir, file);

  // Path traversal protection
  if (!filePath.startsWith(uploadsDir)) {
    return new Response('Forbidden', { status: 403 });
  }

  if (!existsSync(filePath)) {
    return new Response('Not found', { status: 404 });
  }

  const ext = extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  try {
    const data = readFileSync(filePath);
    return new Response(data, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000',
      },
    });
  } catch {
    return new Response('Error reading file', { status: 500 });
  }
};
