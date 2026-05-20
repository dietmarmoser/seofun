
'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, Search, AlertCircle, CheckCircle, Download } from 'lucide-react'
import { AnalysisResults } from '@/components/analysis-results'
import { ProgressBar } from '@/components/progress-bar'
import { useToast } from '@/hooks/use-toast'
import type { AnalysisResult, AnalysisSession } from '@/lib/types'

export function UrlAnalyzer() {
  const { data: session } = useSession()
  const [url, setUrl] = useState('')
  const [email, setEmail] = useState('')
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisResults, setAnalysisResults] = useState<AnalysisResult | null>(null)
  const [currentSession, setCurrentSession] = useState<AnalysisSession | null>(null)
  const [error, setError] = useState<string | null>(null)
  const { toast } = useToast()

  const validateUrl = (url: string) => {
    try {
      const parsedUrl = new URL(url.startsWith('http') ? url : `https://${url}`)
      return parsedUrl.toString()
    } catch {
      throw new Error('Please enter a valid URL (e.g., https://example.com)')
    }
  }

  const startAnalysis = async () => {
    try {
      setError(null)
      const validatedUrl = validateUrl(url)
      
      setIsAnalyzing(true)
      
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          baseUrl: validatedUrl,
          email: email.trim() || undefined,
          userId: session?.user?.id 
        })
      })
      
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Analysis failed')
      }
      
      const { sessionId, totalUrls } = await response.json()
      
      setCurrentSession({
        id: sessionId,
        baseUrl: validatedUrl,
        createdAt: new Date(),
        status: 'in_progress',
        totalUrls,
        processedUrls: 0,
        errorCount: 0
      })
      
      if (email.trim()) {
        toast({
          title: "✅ Analyse gestartet",
          description: `Die ersten 5 URLs werden sofort analysiert. Die restlichen ${Math.max(0, totalUrls - 5)} URLs werden im Hintergrund verarbeitet. Sie erhalten eine E-Mail, wenn alles fertig ist.`
        })
      } else {
        toast({
          title: "Analysis Started",
          description: `Analyzing ${totalUrls} URLs from sitemap...`
        })
      }
      
      // Poll for results
      pollForResults(sessionId)
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred'
      setError(errorMessage)
      setIsAnalyzing(false)
      toast({
        title: "Analysis Failed",
        description: errorMessage,
        variant: "destructive"
      })
    }
  }

  const pollForResults = async (sessionId: string) => {
    const pollInterval = setInterval(async () => {
      try {
        const response = await fetch(`/api/analyze/${sessionId}`)
        
        if (response.ok) {
          const data = await response.json()
          setCurrentSession(data.session)
          
          if (data.session.status === 'completed') {
            setAnalysisResults(data)
            setIsAnalyzing(false)
            clearInterval(pollInterval)
            
            toast({
              title: "Analysis Complete",
              description: `Successfully analyzed ${data.session.processedUrls} URLs`
            })
          } else if (data.session.status === 'failed') {
            setError('Analysis failed')
            setIsAnalyzing(false)
            clearInterval(pollInterval)
          }
        }
      } catch (err) {
        console.error('Polling error:', err)
      }
    }, 2000)

    // Stop polling after 5 minutes
    setTimeout(() => {
      clearInterval(pollInterval)
      if (isAnalyzing) {
        setIsAnalyzing(false)
        setError('Analysis timed out')
      }
    }, 300000)
  }

  const exportResults = async (format: 'csv' = 'csv') => {
    if (!currentSession?.id) return

    try {
      const response = await fetch(`/api/export/${currentSession.id}?format=${format}`)
      
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `seo-analysis-${currentSession.id}.${format}`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
        
        toast({
          title: "Export Complete",
          description: `SEO analysis exported as ${format.toUpperCase()}`
        })
      } else {
        throw new Error('Export failed')
      }
    } catch (err) {
      toast({
        title: "Export Failed",
        description: "Could not export analysis results",
        variant: "destructive"
      })
    }
  }

  const resetAnalysis = () => {
    setAnalysisResults(null)
    setCurrentSession(null)
    setError(null)
    setIsAnalyzing(false)
    setUrl('')
  }

  return (
    <div className="space-y-8">
      {/* URL Input Section */}
      <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5 text-blue-600" />
            Website URL Analysis
          </CardTitle>
          <CardDescription>
            Enter a website URL to analyze its SEO performance, meta tags, and header structure
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex gap-4">
              <Input
                placeholder="https://example.com"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                disabled={isAnalyzing}
                className="flex-1"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !isAnalyzing && url.trim()) {
                    startAnalysis()
                  }
                }}
              />
            </div>
            <div className="flex gap-4 items-start">
              <div className="flex-1">
                <Input
                  type="email"
                  placeholder="ihre@email.de (optional)"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isAnalyzing}
                  className="w-full"
                />
                <p className="text-xs text-muted-foreground mt-1.5">
                  📧 Für große Websites: Erhalten Sie eine E-Mail, wenn die Analyse abgeschlossen ist
                </p>
              </div>
              <Button 
                onClick={startAnalysis}
                disabled={isAnalyzing || !url.trim()}
                className="bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700"
              >
              {isAnalyzing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Search className="mr-2 h-4 w-4" />
                  Analyze
                </>
              )}
              </Button>
            </div>
          </div>
          
          {error && (
            <Alert className="mt-4 border-red-200 bg-red-50">
              <AlertCircle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800">
                {error}
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Progress Section */}
      {currentSession && (
        <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {currentSession.status === 'completed' ? (
                <CheckCircle className="h-5 w-5 text-green-600" />
              ) : (
                <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
              )}
              Analysis Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ProgressBar
              current={currentSession.processedUrls}
              total={currentSession.totalUrls}
              errors={currentSession.errorCount}
            />
            <div className="flex justify-between text-sm text-gray-600 mt-2">
              <span>
                {currentSession.processedUrls} of {currentSession.totalUrls} URLs processed
              </span>
              <span>
                {currentSession.errorCount > 0 && `${currentSession.errorCount} errors`}
              </span>
            </div>
            
            {currentSession.status === 'completed' && analysisResults && (
              <div className="mt-4 flex gap-2">
                <Button 
                  onClick={() => exportResults('csv')}
                  variant="outline"
                  size="sm"
                >
                  <Download className="mr-2 h-4 w-4" />
                  Export CSV
                </Button>
                <Button 
                  onClick={resetAnalysis}
                  variant="outline" 
                  size="sm"
                >
                  New Analysis
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Results Section */}
      {analysisResults && (
        <AnalysisResults results={analysisResults} />
      )}
    </div>
  )
}
