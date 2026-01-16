import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Note: Middleware is disabled for static export
// Authentication is handled client-side in the app
export function middleware(request: NextRequest) {
  return NextResponse.next();
}

export const config = {
  matcher: [],
};
