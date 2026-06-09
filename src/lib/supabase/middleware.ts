import { NextResponse, type NextRequest } from 'next/server'
import { getIronSession } from 'iron-session'
import type { SessionData } from '@/lib/auth'

const sessionOptions = {
  password: process.env.SESSION_SECRET!,
  cookieName: 'admin_session',
  cookieOptions: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    sameSite: 'lax' as const,
  },
}

export async function updateSession(request: NextRequest) {
  const response = NextResponse.next({ request })
  const session = await getIronSession<SessionData>(request, response, sessionOptions)

  const isAdminPath = request.nextUrl.pathname.startsWith('/admin')
  const isLoginPage = request.nextUrl.pathname === '/admin/login'

  if (isAdminPath && !isLoginPage && !session.adminId) {
    const loginUrl = request.nextUrl.clone()
    loginUrl.pathname = '/admin/login'
    return NextResponse.redirect(loginUrl)
  }

  if (isLoginPage && session.adminId) {
    const productsUrl = request.nextUrl.clone()
    productsUrl.pathname = '/admin/products'
    return NextResponse.redirect(productsUrl)
  }

  return response
}
