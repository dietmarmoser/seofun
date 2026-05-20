
import { NextResponse } from 'next/server'

export async function GET() {
  return NextResponse.json({
    providers: {
      credentials: true, // Always available
      google: !!(process.env.GOOGLE_OAUTH_CLIENT_ID && process.env.GOOGLE_OAUTH_CLIENT_SECRET)
    }
  })
}
