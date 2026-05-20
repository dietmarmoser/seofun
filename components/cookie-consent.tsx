
'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Cookie, X } from 'lucide-react'
import Link from 'next/link'

export function CookieConsent() {
  const [showBanner, setShowBanner] = useState(false)

  useEffect(() => {
    // Check if user has already made a choice
    const consent = localStorage.getItem('cookie-consent')
    if (!consent) {
      // Show banner after a short delay
      const timer = setTimeout(() => setShowBanner(true), 1000)
      return () => clearTimeout(timer)
    }
  }, [])

  const handleAccept = () => {
    localStorage.setItem('cookie-consent', 'accepted')
    setShowBanner(false)
  }

  const handleDecline = () => {
    localStorage.setItem('cookie-consent', 'declined')
    setShowBanner(false)
  }

  if (!showBanner) return null

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 pb-4 px-4 sm:px-6 lg:px-8 pointer-events-none">
      <Card className="max-w-4xl mx-auto pointer-events-auto shadow-2xl border-2">
        <div className="p-4 sm:p-6">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0">
              <Cookie className="h-6 w-6 text-blue-600" />
            </div>
            
            <div className="flex-1">
              <h3 className="text-lg font-semibold mb-2">
                🍪 Wir verwenden Cookies
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                Wir verwenden Cookies, um Ihnen die bestmögliche Nutzererfahrung zu bieten. Dazu gehören 
                essenzielle Cookies für die Funktionalität der Website sowie Cookies für Analysen und 
                Personalisierung. Sie können Ihre Einstellungen jederzeit ändern.
              </p>
              <p className="text-sm text-muted-foreground mb-4">
                Weitere Informationen finden Sie in unserer{' '}
                <Link href="/datenschutz" className="text-blue-600 hover:underline font-medium">
                  Datenschutzerklärung
                </Link>
                .
              </p>
              
              <div className="flex flex-col sm:flex-row gap-3">
                <Button 
                  onClick={handleAccept}
                  className="flex-1 sm:flex-initial"
                >
                  Alle akzeptieren
                </Button>
                <Button 
                  onClick={handleDecline}
                  variant="outline"
                  className="flex-1 sm:flex-initial"
                >
                  Nur essenzielle Cookies
                </Button>
                <Button
                  onClick={handleDecline}
                  variant="ghost"
                  size="icon"
                  className="sm:ml-auto"
                  title="Schließen"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}
