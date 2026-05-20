
'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { XCircle, ArrowLeft, Heart } from 'lucide-react'
import Link from 'next/link'

export default function CancelPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <Card className="shadow-lg border-2 border-orange-200 dark:border-orange-800">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 w-20 h-20 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center">
              <XCircle className="h-12 w-12 text-orange-600 dark:text-orange-400" />
            </div>
            <CardTitle className="text-3xl font-bold text-orange-600 dark:text-orange-400">
              Zahlung abgebrochen
            </CardTitle>
            <CardDescription className="text-lg">
              Kein Problem! Sie können jederzeit zurückkommen.
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg text-center">
              <Heart className="h-8 w-8 text-blue-600 dark:text-blue-400 mx-auto mb-2" />
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Der SEO Analyzer bleibt <strong>100% kostenlos</strong> für Sie!
                <br />
                Sie können alle Features ohne Einschränkungen nutzen.
              </p>
            </div>

            <div className="space-y-3">
              <Button asChild className="w-full">
                <Link href="/">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Zurück zur Startseite
                </Link>
              </Button>
              
              <Button asChild variant="outline" className="w-full">
                <Link href="/payment">
                  Erneut versuchen
                </Link>
              </Button>
            </div>

            <div className="text-center text-xs text-gray-500 dark:text-gray-400 pt-4 border-t">
              <p>
                Wenn Sie Fragen haben oder Probleme aufgetreten sind,
                <br />
                kontaktieren Sie uns über das{' '}
                <Link href="/impressum" className="text-blue-600 hover:underline">
                  Impressum
                </Link>
                .
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
