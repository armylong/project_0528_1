import { NextRequest, NextResponse } from 'next/server';
import { verifyToken, JWTPayload } from '@/lib/auth';

export interface AuthenticatedRequest extends NextRequest {
  user: JWTPayload;
}

export function middleware(request: NextRequest) {
  const token = request.cookies.get('token')?.value;
  const authHeader = request.headers.get('authorization');
  const bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null;
  const actualToken = token || bearerToken;

  if (!actualToken) {
    return NextResponse.json({ error: '未授权访问' }, { status: 401 });
  }

  const payload = verifyToken(actualToken);
  if (!payload) {
    return NextResponse.json({ error: 'Token 无效' }, { status: 401 });
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-user-id', payload.userId);
  requestHeaders.set('x-user-email', payload.email);
  requestHeaders.set('x-user-role', payload.role);

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: [
    '/api/supplier/:path*',
    '/api/review/:path*',
    '/api/rating/:path*',
    '/api/admin/:path*',
    '/api/suppliers/:path*',
  ],
};
