import { NextRequest, NextResponse } from 'next/server';

const RENDER_BACKEND_API_URL = 'https://chef-s-cake-world-backend.onrender.com/api';

const getBackendBaseUrl = (): string => {
  const configured = (process.env.BACKEND_API_URL || '').trim();
  if (configured) {
    return configured.replace(/\/+$/, '');
  }
  return RENDER_BACKEND_API_URL;
};

let offlineUntil = 0;

async function handleProxy(
  req: NextRequest,
  context: { params: { path?: string[] } | Promise<{ path?: string[] }> }
) {
  const backendBase = getBackendBaseUrl();
  if (!backendBase) {
    return NextResponse.json(
      { success: false, offline: true, message: 'Backend API is not configured' },
      { status: 200 }
    );
  }

  const isMutation = req.method !== 'GET' && req.method !== 'HEAD';

  if (!isMutation && Date.now() < offlineUntil) {
    return NextResponse.json(
      { success: false, offline: true, message: 'Backend service unavailable' },
      { status: 200 }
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
  const isOtpPath = targetPath.toLowerCase().includes('otp');
  const timeoutMs = isOtpPath ? 20000 : isMutation ? 12000 : 8000;
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const body = isMutation ? await req.text() : undefined;
    const response = await fetch(targetUrl, {
      method: req.method,
      headers,
      body: body && body.length > 0 ? body : undefined,
      signal: controller.signal,
    });

    offlineUntil = 0;
    const data = await response.json().catch(() => ({}));
    return NextResponse.json(data, { status: response.status });
  } catch {
    offlineUntil = Date.now() + 30000;
    return NextResponse.json(
      { success: false, offline: true, message: 'Backend service unavailable' },
      { status: 200 }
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
