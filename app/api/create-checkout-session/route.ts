
import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'

// Initialize Stripe with Secret Key (2025 API version)
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-11-17.clover',
})

export async function POST(req: NextRequest) {
  try {
    const { amount, productName, productDescription } = await req.json()

    // Validate input
    if (!amount || amount < 50) {
      return NextResponse.json(
        { error: 'Mindestbetrag ist 0,50€' },
        { status: 400 }
      )
    }

    // Get origin for redirect URLs (CRITICAL: Don't hardcode!)
    const origin = req.headers.get('origin') || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

    // Create Checkout Session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'], // Only cards (others need Dashboard activation)
      line_items: [
        {
          price_data: {
            currency: 'eur',
            product_data: {
              name: productName || 'SEO Analyzer - Spende',
              description: productDescription || 'Unterstützen Sie die Entwicklung des SEO Analyzers',
            },
            unit_amount: amount, // Amount in cents (e.g., 500 = 5€)
          },
          quantity: 1,
        },
      ],
      mode: 'payment', // One-time payment
      success_url: `${origin}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/payment/cancel`,
      metadata: {
        productType: 'donation',
        source: 'seo_analyzer',
      },
    })

    console.log('✅ Stripe Checkout Session created:', session.id)
    
    // Return the session URL for redirect
    return NextResponse.json({ url: session.url })
  } catch (error) {
    console.error('❌ Stripe error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Payment initialization failed' },
      { status: 500 }
    )
  }
}
