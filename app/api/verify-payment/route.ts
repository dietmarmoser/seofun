
import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-11-17.clover',
})

export async function POST(req: NextRequest) {
  try {
    const { sessionId } = await req.json()

    if (!sessionId) {
      return NextResponse.json(
        { error: 'Session ID is required' },
        { status: 400 }
      )
    }

    // Retrieve the session from Stripe
    const session = await stripe.checkout.sessions.retrieve(sessionId)

    // Verify payment status
    if (session.payment_status === 'paid') {
      console.log('✅ Payment verified:', sessionId)
      
      // Here you could:
      // 1. Update database
      // 2. Send confirmation email
      // 3. Activate premium features
      
      return NextResponse.json({
        verified: true,
        amount: session.amount_total,
        currency: session.currency,
        customerEmail: session.customer_details?.email,
      })
    }

    return NextResponse.json({
      verified: false,
      status: session.payment_status,
    })
  } catch (error) {
    console.error('❌ Payment verification error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Verification failed' },
      { status: 500 }
    )
  }
}
