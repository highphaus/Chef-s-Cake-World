import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const RENDER_BACKEND_API_URL = 'https://chef-s-cake-world-backend.onrender.com/api';
const LOCAL_BACKEND_API_URL = 'http://127.0.0.1:5000/api';

const getBackendCandidates = (): string[] => {
  const configured = (process.env.BACKEND_API_URL || '').trim().replace(/\/+$/, '');
  const list: string[] = [];
  if (process.env.NODE_ENV === 'development') {
    list.push(LOCAL_BACKEND_API_URL);
  }
  if (configured && !list.includes(configured)) {
    list.push(configured);
  }
  if (!list.includes(RENDER_BACKEND_API_URL)) {
    list.push(RENDER_BACKEND_API_URL);
  }
  return list;
};

let offlineUntil = 0;

async function handleProxy(
  req: NextRequest,
  context: { params: { path?: string[] } | Promise<{ path?: string[] }> }
) {
  const resolvedParams = await Promise.resolve(context.params);
  const pathSegments = Array.isArray(resolvedParams?.path) ? resolvedParams.path : [];
  const targetPath = pathSegments.join('/');
  const search = req.nextUrl.search || '';
  const isMutation = req.method !== 'GET' && req.method !== 'HEAD';
  const isOtpPath = targetPath.toLowerCase().includes('otp');
  const isAuthPath = targetPath.toLowerCase().startsWith('auth');
  const isPriorityPath =
    isOtpPath ||
    isAuthPath ||
    targetPath.toLowerCase().startsWith('admin') ||
    targetPath.toLowerCase().startsWith('orders') ||
    targetPath.toLowerCase().startsWith('custom-cakes');

  if (!isMutation && !isPriorityPath && Date.now() < offlineUntil) {
    return NextResponse.json(
      { success: false, offline: true, message: 'Backend service unavailable' },
      { status: 200 }
    );
  }

  const headers: Record<string, string> = {};
  const contentType = req.headers.get('content-type');
  if (contentType) headers['content-type'] = contentType;
  const auth = req.headers.get('authorization');
  if (auth) headers['authorization'] = auth;
  const guestId = req.headers.get('x-guest-id');
  if (guestId) headers['x-guest-id'] = guestId;
  const orderToken = req.headers.get('x-order-token');
  if (orderToken) headers['x-order-token'] = orderToken;
  const quoteToken = req.headers.get('x-quote-token');
  if (quoteToken) headers['x-quote-token'] = quoteToken;

  const body = isMutation ? await req.text() : undefined;
  const candidates = getBackendCandidates();
  const timeoutMs = isPriorityPath ? 45000 : isMutation ? 25000 : 12000;

  let lastStatus = 503;
  let lastData: any = null;

  for (let i = 0; i < candidates.length; i++) {
    const base = candidates[i];
    const targetUrl = `${base}/${targetPath}${search}`;
    const isLocalCandidate = base === LOCAL_BACKEND_API_URL;
    const maxAttempts = !isLocalCandidate && (isPriorityPath || !isMutation) ? 2 : 1;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      const controller = new AbortController();
      const stepTimeout = isLocalCandidate && candidates.length > 1 ? 3000 : timeoutMs;
      const timeoutId = setTimeout(() => controller.abort(), stepTimeout);

      try {
        const response = await fetch(targetUrl, {
          method: req.method,
          headers,
          body: body && body.length > 0 ? body : undefined,
          signal: controller.signal,
        });

        const respContentType = response.headers.get('content-type') || '';
        if (response.ok && respContentType.startsWith('image/')) {
          const buffer = await response.arrayBuffer();
          offlineUntil = 0;
          return new NextResponse(buffer, {
            status: response.status,
            headers: {
              'Content-Type': respContentType,
              'Cache-Control': 'public, max-age=86400',
            },
          });
        }

        const data = await response.json().catch(() => ({}));
        const isTransientGateway = response.status === 404 || response.status >= 502;

        if (response.status >= 502 && attempt < maxAttempts) {
          lastStatus = response.status;
          lastData = data;
          await new Promise((resolve) => setTimeout(resolve, 1200));
          continue;
        }

        if (i < candidates.length - 1 && isTransientGateway) {
          lastStatus = response.status;
          lastData = data;
          break;
        }

        offlineUntil = 0;
        return NextResponse.json(data, { status: response.status });
      } catch {
        if (attempt < maxAttempts) {
          await new Promise((resolve) => setTimeout(resolve, 1200));
          continue;
        }
        // Try next backend candidate (e.g. Render if local 5000 isn't running)
      } finally {
        clearTimeout(timeoutId);
      }
    }
  }

  if (isOtpPath || isAuthPath) {
    const msg =
      lastStatus === 404
        ? 'OTP endpoint is not yet live on Render. Push the latest backend commit and configure GOOGLE_SCRIPT_OTP_URL on Render.'
        : 'Unable to reach authentication server. Please verify the backend server is running and try again.';
    return NextResponse.json(
      { success: false, message: (lastData && lastData.message) || msg },
      { status: lastStatus || 503 }
    );
  }

  if (!isMutation) {
    offlineUntil = Date.now() + 20000;
  }
  return NextResponse.json(
    { success: false, offline: true, message: 'Backend service unavailable' },
    { status: 200 }
  );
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
