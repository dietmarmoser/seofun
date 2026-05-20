
'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Heart, X, Euro, Coffee, Pizza, Rocket } from 'lucide-react'

const SUGGESTED_AMOUNTS = [
  { amount: 3, label: 'Kaffee', icon: Coffee, description: 'Ein kleines Dankeschön' },
  { amount: 10, label: 'Pizza', icon: Pizza, description: 'Netter Beitrag' },
  { amount: 25, label: 'Premium', icon: Rocket, description: 'Großzügige Unterstützung' },
]

export function PayWhatYouWant() {
  const [showExitIntent, setShowExitIntent] = useState(false)
  const [customAmount, setCustomAmount] = useState<string>('')
  const [hasShownOnce, setHasShownOnce] = useState(false)

  useEffect(() => {
    // Check if user has already seen or dismissed the modal
    const dismissed = localStorage.getItem('pwyw-dismissed')
    const donated = localStorage.getItem('pwyw-donated')
    
    if (dismissed || donated) {
      setHasShownOnce(true)
      return
    }

    // Exit intent detection
    const handleMouseLeave = (e: MouseEvent) => {
      // Only trigger if mouse leaves from the top and user hasn't seen it yet
      if (e.clientY <= 0 && !hasShownOnce && !showExitIntent) {
        setShowExitIntent(true)
        setHasShownOnce(true)
      }
    }

    document.addEventListener('mouseleave', handleMouseLeave)
    return () => document.removeEventListener('mouseleave', handleMouseLeave)
  }, [hasShownOnce, showExitIntent])

  const handleDismiss = () => {
    localStorage.setItem('pwyw-dismissed', Date.now().toString())
    setShowExitIntent(false)
  }

  const handleDonate = (amount: number) => {
    localStorage.setItem('pwyw-donated', 'true')
    // In production, integrate with payment provider (Stripe, PayPal, etc.)
    // For now, just show a thank you message
    alert(`Vielen Dank für Ihre Unterstützung von ${amount}€! 💚\n\nIn der finalen Version würden Sie nun zur Zahlungsseite weitergeleitet.`)
    setShowExitIntent(false)
  }

  const handleCustomDonate = () => {
    const amount = parseFloat(customAmount)
    if (amount && amount > 0) {
      handleDonate(amount)
    }
  }

  return (
    <Dialog open={showExitIntent} onOpenChange={setShowExitIntent}>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Heart className="h-6 w-6 text-red-500" />
            Gefällt Ihnen unser Tool?
          </DialogTitle>
          <DialogDescription className="text-base pt-2">
            Dieses Tool ist komplett kostenlos und werbefrei. Wenn Sie es nützlich finden, 
            würden wir uns über eine kleine Unterstützung sehr freuen – aber nur, wenn Sie möchten!
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Suggested Amounts */}
          <div>
            <Label className="text-sm text-muted-foreground mb-3 block">
              Wählen Sie einen Betrag oder geben Sie Ihren eigenen ein:
            </Label>
            <div className="grid grid-cols-3 gap-3">
              {SUGGESTED_AMOUNTS.map((suggestion) => {
                const Icon = suggestion.icon
                return (
                  <Card 
                    key={suggestion.amount}
                    className="p-4 cursor-pointer hover:border-blue-500 hover:shadow-md transition-all"
                    onClick={() => handleDonate(suggestion.amount)}
                  >
                    <div className="text-center space-y-2">
                      <Icon className="h-8 w-8 mx-auto text-blue-600" />
                      <div className="font-bold text-lg">{suggestion.amount}€</div>
                      <div className="text-xs text-muted-foreground">{suggestion.description}</div>
                    </div>
                  </Card>
                )
              })}
            </div>
          </div>

          {/* Custom Amount */}
          <div>
            <Label htmlFor="custom-amount" className="text-sm mb-2 block">
              Oder eigenen Betrag eingeben:
            </Label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Euro className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="custom-amount"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Button onClick={handleCustomDonate} disabled={!customAmount || parseFloat(customAmount) <= 0}>
                Spenden
              </Button>
            </div>
          </div>

          {/* Benefits List */}
          <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg text-sm">
            <p className="font-medium mb-2">💚 Ihre Unterstützung hilft uns:</p>
            <ul className="space-y-1 text-muted-foreground ml-4">
              <li>✓ Server & Infrastruktur zu bezahlen</li>
              <li>✓ Neue Features zu entwickeln</li>
              <li>✓ Das Tool kostenlos zu halten</li>
              <li>✓ Support & Wartung sicherzustellen</li>
            </ul>
          </div>
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button variant="outline" onClick={handleDismiss} className="w-full sm:w-auto">
            <X className="mr-2 h-4 w-4" />
            Vielleicht später
          </Button>
          <p className="text-xs text-muted-foreground text-center sm:text-left">
            100% freiwillig – keine Verpflichtung
          </p>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
