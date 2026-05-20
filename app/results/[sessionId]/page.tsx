
'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { AnalysisResults } from '@/components/analysis-results'
import { Card, CardContent } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, AlertCircle, ArrowLeft, Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { toast } from 'sonner'
import type { AnalysisResult } from '@/lib/types'

export default function ResultsPage() {
  const params = useParams()
  const sessionId = params?.sessionId as string
  const [results, setResults] = useState<AnalysisResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [downloadingPdf, setDownloadingPdf] = useState(false)

  useEffect(() => {
    if (!sessionId) return

    const fetchResults = async () => {
      try {
        const response = await fetch(`/api/analyze/${sessionId}`)
        
        if (!response.ok) {
          throw new Error('Failed to load results')
        }

        const data = await response.json()
        setResults(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred')
      } finally {
        setLoading(false)
      }
    }

    fetchResults()
  }, [sessionId])

  const handleDownloadPDF = async () => {
    try {
      setDownloadingPdf(true)
      toast.info('PDF wird generiert...')

      console.log('Fetching PDF from:', `/api/export/${sessionId}/pdf`)
      const response = await fetch(`/api/export/${sessionId}/pdf`)
      
      console.log('PDF API Response:', response.status, response.statusText)
      
      if (!response.ok) {
        const errorData = await response.text()
        console.error('PDF API Error:', errorData)
        throw new Error(`Failed to generate PDF: ${response.status} ${response.statusText}`)
      }

      // Check content type
      const contentType = response.headers.get('content-type')
      console.log('Content-Type:', contentType)
      
      if (!contentType || !contentType.includes('application/pdf')) {
        throw new Error(`Unexpected content type: ${contentType}`)
      }

      // Get the PDF blob
      const blob = await response.blob()
      console.log('PDF Blob size:', blob.size, 'bytes')
      
      if (blob.size === 0) {
        throw new Error('PDF is empty')
      }
      
      // Create download link
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `seo-analyse-${results?.session?.baseUrl?.replace(/[^a-z0-9]/gi, '-') || 'report'}-${new Date().toISOString().split('T')[0]}.pdf`
      document.body.appendChild(a)
      a.click()
      
      // Cleanup
      setTimeout(() => {
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      }, 100)
      
      toast.success('PDF erfolgreich heruntergeladen!')
      console.log('PDF download initiated successfully')
    } catch (err) {
      console.error('Error downloading PDF:', err)
      const errorMessage = err instanceof Error ? err.message : 'Unbekannter Fehler'
      toast.error(`Fehler beim Generieren der PDF: ${errorMessage}`)
    } finally {
      setDownloadingPdf(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="p-8 text-center">
            <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-blue-600" />
            <h2 className="text-xl font-semibold mb-2">Ergebnisse werden geladen...</h2>
            <p className="text-muted-foreground">Einen Moment bitte</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error || !results) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="p-8">
            <Alert className="border-red-200 bg-red-50">
              <AlertCircle className="h-5 w-5 text-red-600" />
              <AlertDescription className="text-red-800 ml-2">
                {error || 'Ergebnisse nicht gefunden'}
              </AlertDescription>
            </Alert>
            <Link href="/" className="block mt-4">
              <Button variant="outline" className="w-full">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Zurück zur Startseite
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      <div className="container mx-auto p-4 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Link href="/">
            <Button variant="ghost">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Neue Analyse starten
            </Button>
          </Link>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">
            SEO Analyse Ergebnisse
          </h1>
          <Button 
            onClick={handleDownloadPDF} 
            disabled={downloadingPdf}
            className="min-w-[180px]"
          >
            {downloadingPdf ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generiere PDF...
              </>
            ) : (
              <>
                <Download className="mr-2 h-4 w-4" />
                PDF herunterladen
              </>
            )}
          </Button>
        </div>

        {/* Results */}
        <AnalysisResults results={results} />
      </div>
    </div>
  )
}
