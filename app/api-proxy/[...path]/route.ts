import { NextRequest, NextResponse } from 'next/server';

const getBackendBaseUrl = (): string => {
  const configured = (process.env.BACKEND_API_URL || '').trim();
  if (configured) {
    return configured.replace(/\/+$/, '');
  }
  if (process.env.NODE_ENV === 'development') {
    return 'http://127.0.0.1:5000/api';
  }
  return '';
};

async function handleProxy(
  req: NextRequest,
  context: { params: { path?: string[] } | Promise<{ path?: string[] }> }
) {
  const backendBase = getBackendBaseUrl();
  if (!backendBase) {
    return NextResponse.json(
      { success: false, message: 'Backend API is not configured' },
      { status: 503 }
    );
  }

  const resolvedParams = await Promise.resolve(context.params);
  const pathSegments = Array.isArray(resolvedParams?.path) ? resolvedParams.path : [];
  const targetPath = pathSegments.join('/');
  const search = req.nextUrl.search || '';
  const targetUrl = `${backendBase}/${targetPath}${search}`;

  const headers: Record<string, string> = {};
  const contentType = req.headers.get('content-type');
  if (contentType) headers['content-type'] = contentType;
  const auth = req.headers.get('authorization');
  if (auth) headers['authorization'] = auth;
  const guestId = req.headers.get('x-guest-id');
  if (guestId) headers['x-guest-id'] = guestId;

  const controller = new AbortController();
  const isMutation = req.method !== 'GET' && req.method !== 'HEAD';
  const timeoutMs = isMutation ? 8000 : 2500;
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const body = isMutation ? await req.text() : undefined;
    const response = await fetch(targetUrl, {
      method: req.method,
      headers,
      body: body && body.length > 0 ? body : undefined,
      signal: controller.signal,
    });

    const data = await response.json().catch(() => ({}));
    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json(
      { success: false, offline: true, message: 'Backend service unavailable' },
      { status: 503 }
    );
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function GET(
  req: NextRequest,
  context: { params: { path?: string[] } | Promise<{ path?: string[] }> }
) {
  return handleProxy(req, context);
}

export async function POST(
  req: NextRequest,
  context: { params: { path?: string[] } | Promise<{ path?: string[] }> }
) {
  return handleProxy(req, context);
}

export async function PUT(
  req: NextRequest,
  context: { params: { path?: string[] } | Promise<{ path?: string[] }> }
) {
  return handleProxy(req, context);
}

export async function PATCH(
  req: NextRequest,
  context: { params: { path?: string[] } | Promise<{ path?: string[] }> }
) {
  return handleProxy(req, context);
}

export async function DELETE(
  req: NextRequest,
  context: { params: { path?: string[] } | Promise<{ path?: string[] }> }
) {
  return handleProxy(req, context);
}
