
'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { useToast } from '@/hooks/use-toast'
import { 
  Loader2, 
  AlertCircle, 
  ExternalLink, 
  Calendar, 
  BarChart3, 
  Globe,
  ArrowLeft,
  Search,
  Trash2
} from 'lucide-react'
import { format } from 'date-fns'
import { de } from 'date-fns/locale'

interface SessionData {
  id: string
  baseUrl: string
  createdAt: string
  completedAt: string | null
  status: string
  totalUrls: number
  processedUrls: number
  urls: Array<{
    seoMetrics?: { seoScore: number } | null
    geoMetrics?: { overallScore: number } | null
  }>
}

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const { toast } = useToast()
  const [sessions, setSessions] = useState<SessionData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [sessionToDelete, setSessionToDelete] = useState<SessionData | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin?callbackUrl=/dashboard')
    }
  }, [status, router])

  useEffect(() => {
    if (status === 'authenticated') {
      fetchSessions()
    }
  }, [status])

  const fetchSessions = async () => {
    try {
      const response = await fetch('/api/user/sessions')
      
      if (!response.ok) {
        throw new Error('Failed to fetch sessions')
      }

      const data = await response.json()
      setSessions(data.sessions)
    } catch (err) {
      setError('Fehler beim Laden der Analysen')
    } finally {
      setLoading(false)
    }
  }

  const deleteSession = async () => {
    if (!sessionToDelete) return

    setIsDeleting(true)
    try {
      const response = await fetch(`/api/user/sessions/${sessionToDelete.id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Failed to delete session')
      }

      // Remove the session from the list
      setSessions((prev) => prev.filter((s) => s.id !== sessionToDelete.id))

      toast({
        title: '✅ Analyse gelöscht',
        description: 'Die Analyse wurde erfolgreich entfernt.',
      })
    } catch (err) {
      toast({
        title: '❌ Fehler',
        description: 'Die Analyse konnte nicht gelöscht werden.',
        variant: 'destructive',
      })
    } finally {
      setIsDeleting(false)
      setSessionToDelete(null)
    }
  }

  const getAvgScore = (session: SessionData, type: 'seo' | 'geo') => {
    const scores = session.urls
      .map(url => {
        if (type === 'seo') {
          return url.seoMetrics?.seoScore
        } else {
          return url.geoMetrics?.overallScore
        }
      })
      .filter((score): score is number => score !== undefined && score !== null)

    if (scores.length === 0) return null

    return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-500">Abgeschlossen</Badge>
      case 'in_progress':
        return <Badge className="bg-yellow-500">In Bearbeitung</Badge>
      case 'failed':
        return <Badge variant="destructive">Fehlgeschlagen</Badge>
      default:
        return <Badge variant="secondary">Ausstehend</Badge>
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 p-6">
        <div className="max-w-7xl mx-auto">
          <Skeleton className="h-12 w-64 mb-6" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-48" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (status === 'unauthenticated') {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Link href="/">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Zurück
                </Button>
              </Link>
              <div className="h-8 w-px bg-gray-300" />
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">
                Meine Analysen
              </h1>
            </div>
            <Link href="/">
              <Button>
                <Search className="mr-2 h-4 w-4" />
                Neue Analyse
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {sessions.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <BarChart3 className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-xl font-semibold mb-2">Noch keine Analysen</h3>
              <p className="text-muted-foreground mb-6">
                Starten Sie Ihre erste SEO-Analyse, um sie hier zu speichern
              </p>
              <Link href="/">
                <Button>
                  <Search className="mr-2 h-4 w-4" />
                  Jetzt analysieren
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sessions.map((analysisSession) => {
              const avgSeoScore = getAvgScore(analysisSession, 'seo')
              const avgGeoScore = getAvgScore(analysisSession, 'geo')

              return (
                <Card key={analysisSession.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between mb-2">
                      <Globe className="h-5 w-5 text-muted-foreground" />
                      {getStatusBadge(analysisSession.status)}
                    </div>
                    <CardTitle className="text-lg line-clamp-1">
                      {new URL(analysisSession.baseUrl).hostname}
                    </CardTitle>
                    <CardDescription className="flex items-center gap-2">
                      <Calendar className="h-3 w-3" />
                      {format(new Date(analysisSession.createdAt), 'PPP', { locale: de })}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">URLs</p>
                        <p className="text-2xl font-bold">
                          {analysisSession.processedUrls}/{analysisSession.totalUrls}
                        </p>
                      </div>
                      {avgSeoScore !== null && (
                        <div>
                          <p className="text-sm text-muted-foreground">SEO Score</p>
                          <p className="text-2xl font-bold text-blue-600">
                            {avgSeoScore}
                          </p>
                        </div>
                      )}
                    </div>

                    {avgGeoScore !== null && (
                      <div className="pt-2 border-t">
                        <p className="text-sm text-muted-foreground">GEO Score</p>
                        <p className="text-xl font-bold text-green-600">
                          {avgGeoScore}
                        </p>
                      </div>
                    )}

                    <div className="flex gap-2">
                      <Link href={`/results/${analysisSession.id}`} className="flex-1">
                        <Button className="w-full" variant="outline">
                          Details anzeigen
                          <ExternalLink className="ml-2 h-4 w-4" />
                        </Button>
                      </Link>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setSessionToDelete(analysisSession)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </main>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!sessionToDelete} onOpenChange={(open) => !open && setSessionToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Analyse löschen?</AlertDialogTitle>
            <AlertDialogDescription>
              Möchten Sie die Analyse für{' '}
              <strong>{sessionToDelete && new URL(sessionToDelete.baseUrl).hostname}</strong> wirklich löschen?
              <br />
              <br />
              Diese Aktion kann nicht rückgängig gemacht werden. Alle Analysedaten werden dauerhaft entfernt.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Abbrechen</AlertDialogCancel>
            <AlertDialogAction
              onClick={deleteSession}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Wird gelöscht...
                </>
              ) : (
                'Löschen'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
