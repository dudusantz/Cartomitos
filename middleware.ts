import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { sessaoAdminValida } from './lib/admin-session'

export async function middleware(request: NextRequest) {
  if (!(await sessaoAdminValida(request.cookies))) {
    return NextResponse.redirect(new URL('/login', request.url))
  }
  return NextResponse.next()
}

// Configura quais rotas o middleware deve vigiar
export const config = {
  matcher: '/admin/:path*',
}
