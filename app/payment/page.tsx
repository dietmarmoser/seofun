
'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { DollarSign, Heart, Zap } from 'lucide-react'
import Link from 'next/link'
import { useToast } from '@/hooks/use-toast'

export default function PaymentPage() {
  const [amount, setAmount] = useState(5.00)
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const presetAmounts = [5, 10, 20, 50]

  const handleCheckout = async () => {
    if (amount < 0.50) {
      toast({
        title: 'Ungültiger Betrag',
        description: 'Der Mindestbetrag beträgt 0,50€',
        variant: 'destructive',
      })
      return
    }

    setLoading(true)
    try {
      // Call API to create Checkout Session
      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: Math.round(amount * 100), // Convert to cents
          productName: 'SEO Analyzer - Spende',
          productDescription: `Vielen Dank für Ihre Unterstützung mit ${amount.toFixed(2)}€`,
        }),
      })

      const data = await response.json()

      if (data.error) {
        throw new Error(data.error)
      }

      // Redirect to Stripe Checkout (2025 standard - NO redirectToCheckout!)
      if (data.url) {
        window.location.href = data.url
      }
    } catch (error) {
      console.error('Checkout error:', error)
      toast({
        title: 'Fehler',
        description: error instanceof Error ? error.message : 'Payment konnte nicht initialisiert werden',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <Link 
            href="/" 
            className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium inline-flex items-center gap-2"
          >
            ← Zurück zur Startseite
          </Link>
        </div>

        <Card className="shadow-lg">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 w-16 h-16 bg-gradient-to-br from-blue-500 to-green-500 rounded-full flex items-center justify-center">
              <Heart className="h-8 w-8 text-white" />
            </div>
            <CardTitle className="text-3xl font-bold">Unterstützen Sie uns</CardTitle>
            <CardDescription className="text-lg">
              Der SEO Analyzer ist kostenlos. Mit Ihrer Spende helfen Sie uns, ihn weiter zu entwickeln!
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {/* Preset Amounts */}
            <div>
              <label className="block text-sm font-medium mb-3 text-gray-700 dark:text-gray-300">
                Schnellauswahl
              </label>
              <div className="grid grid-cols-4 gap-3">
                {presetAmounts.map((preset) => (
                  <Button
                    key={preset}
                    variant={amount === preset ? 'default' : 'outline'}
                    onClick={() => setAmount(preset)}
                    className="h-12"
                  >
                    {preset}€
                  </Button>
                ))}
              </div>
            </div>

            {/* Custom Amount */}
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                Eigener Betrag (in €)
              </label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  type="number"
                  min="0.50"
                  step="0.50"
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="pl-10 text-lg h-12"
                  placeholder="5.00"
                />
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Mindestbetrag: 0,50€
              </p>
            </div>

            {/* Features */}
            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg space-y-2">
              <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                <Zap className="h-4 w-4 text-blue-600" />
                <span>Sichere Zahlung über Stripe</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                <Zap className="h-4 w-4 text-green-600" />
                <span>Keine Registrierung erforderlich</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                <Zap className="h-4 w-4 text-purple-600" />
                <span>Hilft bei der Weiterentwicklung</span>
              </div>
            </div>

            {/* Payment Button */}
            <Button
              onClick={handleCheckout}
              disabled={loading || amount < 0.50}
              className="w-full h-12 text-lg bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700"
            >
              {loading ? 'Wird geladen...' : `${amount.toFixed(2)}€ spenden`}
            </Button>

            <p className="text-xs text-center text-gray-500 dark:text-gray-400">
              Sie werden zu Stripe weitergeleitet, um die Zahlung sicher abzuschließen.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
