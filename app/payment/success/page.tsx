
'use client'

import { useSearchParams } from 'next/navigation'
import { useEffect, useState, Suspense } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { CheckCircle, ArrowRight } from 'lucide-react'
import Link from 'next/link'

function SuccessContent() {
  const searchParams = useSearchParams()
  const sessionId = searchParams.get('session_id')
  const [verified, setVerified] = useState(false)
  const [paymentDetails, setPaymentDetails] = useState<any>(null)

  useEffect(() => {
    if (sessionId) {
      // Verify payment in backend
      fetch('/api/verify-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.verified) {
            setVerified(true)
            setPaymentDetails(data)
          }
        })
        .catch((error) => {
          console.error('Verification error:', error)
        })
    }
  }, [sessionId])

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <Card className="shadow-lg border-2 border-green-200 dark:border-green-800">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
              <CheckCircle className="h-12 w-12 text-green-600 dark:text-green-400" />
            </div>
            <CardTitle className="text-3xl font-bold text-green-600 dark:text-green-400">
              Zahlung erfolgreich!
            </CardTitle>
            <CardDescription className="text-lg">
              Vielen Dank für Ihre Unterstützung!
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {verified && paymentDetails && (
              <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Betrag:</span>
                  <span className="font-semibold">
                    {(paymentDetails.amount / 100).toFixed(2)} {paymentDetails.currency.toUpperCase()}
                  </span>
                </div>
                {paymentDetails.customerEmail && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">E-Mail:</span>
                    <span className="font-semibold">{paymentDetails.customerEmail}</span>
                  </div>
                )}
              </div>
            )}

            {sessionId && (
              <div className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 p-3 rounded font-mono break-all">
                Session-ID: {sessionId}
              </div>
            )}

            <div className="space-y-3">
              <p className="text-center text-gray-600 dark:text-gray-400">
                Ihre Spende hilft uns, den SEO Analyzer weiterzuentwickeln und kostenlos anzubieten.
              </p>
              
              <div className="flex flex-col gap-2">
                <Button asChild className="w-full">
                  <Link href="/">
                    Zur Startseite
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                
                <Button asChild variant="outline" className="w-full">
                  <Link href="/dashboard">
                    Zum Dashboard
                  </Link>
                </Button>
              </div>
            </div>

            <div className="text-center text-xs text-gray-500 dark:text-gray-400 pt-4 border-t">
              <p>Sie erhalten eine Bestätigungsmail von Stripe.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default function SuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Wird geladen...</p>
        </div>
      </div>
    }>
      <SuccessContent />
    </Suspense>
  )
}
