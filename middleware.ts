import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  // 1. Setup response
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set(name, value)
          })
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options)
          })
        },
      },
    }
  )

  // 2. Debug Logs
  // console.log("--- Middleware Start ---")
  // console.log("Path:", request.nextUrl.pathname)
  
  // // Check if any cookies exist at all
  // const allCookies = request.cookies.getAll();
  // console.log("Cookies found:", allCookies.map(c => c.name));

  // // 3. Get User
  const { data: { user }, error } = await supabase.auth.getUser()

   if (error) {
     console.log("Supabase Auth Error:", error.message)
   }
  // console.log("User found:", user?.email || "No User")

  // 4. Protection Logic
  const path = request.nextUrl.pathname
  if (!user && path !== '/login') {
    console.log("REDIRECTING to /login")
    return NextResponse.redirect(new URL('/login', request.url))
  }

  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}