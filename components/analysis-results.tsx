
'use client'

import { useState, useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Progress } from '@/components/ui/progress'
import { 
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table'
import { 
  FileText, 
  Search, 
  ExternalLink, 
  AlertTriangle, 
  AlertCircle,
  CheckCircle,
  Hash,
  Tag,
  Globe,
  Heading1,
  Heading2,
  Heading3,
  Share2,
  Twitter,
  Image as ImageIcon,
  Link as LinkIcon,
  TrendingUp,
  Target,
  Sparkles,
  Database,
  Shield,
  Lightbulb
} from 'lucide-react'
import type { AnalysisResult } from '@/lib/types'

interface AnalysisResultsProps {
  results: AnalysisResult
}

export function AnalysisResults({ results }: AnalysisResultsProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  // Filter URLs based on search
  const filteredUrls = useMemo(() => {
    if (!searchTerm) return results.urls
    
    return results.urls.filter(url => 
      url.url.toLowerCase().includes(searchTerm.toLowerCase()) ||
      url.title?.toLowerCase().includes(searchTerm.toLowerCase())
    )
  }, [results.urls, searchTerm])

  // Calculate stats
  const stats = useMemo(() => {
    const totalUrls = results.urls.length
    const successUrls = results.urls.filter(u => u.statusCode === 200).length
    const errorUrls = results.urls.filter(u => u.error || u.statusCode !== 200).length
    
    // Calculate average SEO score
    const urlsWithMetrics = results.urls.filter(u => u.seoMetrics)
    const avgSeoScore = urlsWithMetrics.length > 0
      ? Math.round(urlsWithMetrics.reduce((sum, u) => sum + (u.seoMetrics?.seoScore || 0), 0) / urlsWithMetrics.length)
      : 0
    
    // Count total issues and recommendations
    const totalIssues = urlsWithMetrics.reduce((sum, u) => sum + (u.seoMetrics?.issues.length || 0), 0)
    const totalRecommendations = urlsWithMetrics.reduce((sum, u) => sum + (u.seoMetrics?.recommendations.length || 0), 0)

    // Count total internal and external links
    const totalInternalLinks = urlsWithMetrics.reduce((sum, u) => sum + (u.seoMetrics?.internalLinks || 0), 0)
    const totalExternalLinks = urlsWithMetrics.reduce((sum, u) => sum + (u.seoMetrics?.externalLinks || 0), 0)

    return {
      totalUrls,
      successUrls,
      errorUrls,
      avgSeoScore,
      totalIssues,
      totalRecommendations,
      totalInternalLinks,
      totalExternalLinks
    }
  }, [results.urls])

  // Pagination
  const totalPages = Math.ceil(filteredUrls.length / itemsPerPage)
  const paginatedUrls = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage
    return filteredUrls.slice(startIndex, startIndex + itemsPerPage)
  }, [filteredUrls, currentPage])

  // Get error URLs
  const errorUrls = useMemo(() => 
    results.urls.filter(url => url.error || url.statusCode !== 200),
    [results.urls]
  )

  // Helper function to get status badge
  const getStatusBadge = (statusCode?: number, error?: string) => {
    if (error) {
      return <Badge variant="destructive">Error</Badge>
    }
    if (!statusCode) {
      return <Badge variant="secondary">Unknown</Badge>
    }
    if (statusCode === 200) {
      return <Badge variant="default" className="bg-green-600">OK</Badge>
    }
    if (statusCode >= 300 && statusCode < 400) {
      return <Badge variant="secondary">Redirect</Badge>
    }
    if (statusCode >= 400) {
      return <Badge variant="destructive">{statusCode}</Badge>
    }
    return <Badge variant="secondary">{statusCode}</Badge>
  }

  // Helper function to get SEO score badge
  const getSeoScoreBadge = (score: number) => {
    if (score >= 90) {
      return <Badge className="bg-green-600 hover:bg-green-700">Hervorragend</Badge>
    }
    if (score >= 70) {
      return <Badge className="bg-blue-600 hover:bg-blue-700">Gut</Badge>
    }
    if (score >= 50) {
      return <Badge className="bg-yellow-600 hover:bg-yellow-700">Verbesserbar</Badge>
    }
    return <Badge className="bg-red-600 hover:bg-red-700">Kritisch</Badge>
  }

  // Helper function to get length validation badge
  const getLengthBadge = (length: number, min: number, max: number) => {
    if (length === 0) {
      return <Badge variant="destructive">Fehlt</Badge>
    }
    if (length < min) {
      return <Badge className="bg-yellow-600 hover:bg-yellow-700">Zu kurz ({length})</Badge>
    }
    if (length > max) {
      return <Badge className="bg-yellow-600 hover:bg-yellow-700">Zu lang ({length})</Badge>
    }
    return <Badge className="bg-green-600 hover:bg-green-700">Optimal ({length})</Badge>
  }

  // Group meta properties by type
  const groupMetaProperties = (properties: any[]) => {
    const groups: Record<string, any[]> = {
      seo: [],
      openGraph: [],
      twitter: [],
      other: []
    }

    properties.forEach(prop => {
      if (prop.name === 'description' || prop.name === 'keywords' || prop.name === 'robots' || prop.name === 'viewport') {
        groups.seo.push(prop)
      } else if (prop.property?.startsWith('og:') || prop.name?.startsWith('og:')) {
        groups.openGraph.push(prop)
      } else if (prop.name?.startsWith('twitter:')) {
        groups.twitter.push(prop)
      } else {
        groups.other.push(prop)
      }
    })

    return groups
  }

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Gesamt URLs</CardDescription>
            <CardTitle className="text-3xl">{stats.totalUrls}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">
              {stats.successUrls} erfolgreich, {stats.errorUrls} Fehler
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Durchschnittlicher SEO-Score</CardDescription>
            <CardTitle className="text-3xl flex items-center gap-2">
              {stats.avgSeoScore}
              <TrendingUp className="h-6 w-6 text-green-600" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Progress value={stats.avgSeoScore} className="h-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Gefundene Probleme</CardDescription>
            <CardTitle className="text-3xl flex items-center gap-2">
              {stats.totalIssues}
              <AlertCircle className="h-6 w-6 text-red-600" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">
              {Math.round(stats.totalIssues / Math.max(stats.totalUrls, 1))} pro Seite
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Empfehlungen</CardDescription>
            <CardTitle className="text-3xl flex items-center gap-2">
              {stats.totalRecommendations}
              <Target className="h-6 w-6 text-blue-600" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">
              {Math.round(stats.totalRecommendations / Math.max(stats.totalUrls, 1))} pro Seite
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Interne Links</CardDescription>
            <CardTitle className="text-3xl flex items-center gap-2">
              {stats.totalInternalLinks}
              <LinkIcon className="h-6 w-6 text-blue-600" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">
              {Math.round(stats.totalInternalLinks / Math.max(stats.successUrls, 1))} pro Seite
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Externe Links</CardDescription>
            <CardTitle className="text-3xl flex items-center gap-2">
              {stats.totalExternalLinks}
              <ExternalLink className="h-6 w-6 text-purple-600" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">
              {Math.round(stats.totalExternalLinks / Math.max(stats.successUrls, 1))} pro Seite
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search Bar */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="URLs durchsuchen..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value)
              setCurrentPage(1)
            }}
            className="pl-8"
          />
        </div>
      </div>

      {/* Help Alert */}
      <Alert className="bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800">
        <AlertCircle className="h-4 w-4 text-blue-600" />
        <AlertDescription className="text-sm">
          <strong>💡 Tipp:</strong> Klicken Sie im Tab <strong>"SEO-Analyse"</strong> auf eine URL, um detaillierte Probleme, Empfehlungen und Keyword-Daten zu sehen.
        </AlertDescription>
      </Alert>

      {/* Tabs */}
      <Tabs defaultValue="seo" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Übersicht</TabsTrigger>
          <TabsTrigger value="seo">SEO-Analyse ⭐</TabsTrigger>
          <TabsTrigger value="detailed">Detailliert</TabsTrigger>
          <TabsTrigger value="errors">Fehler ({errorUrls.length})</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>URL</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>SEO-Score</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>H1</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedUrls.map((url) => (
                  <TableRow key={url.id}>
                    <TableCell className="font-medium max-w-md truncate">
                      <a 
                        href={url.url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline flex items-center gap-1"
                      >
                        {url.url}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(url.statusCode, url.error)}
                    </TableCell>
                    <TableCell>
                      {url.seoMetrics ? (
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-lg">{url.seoMetrics.seoScore}</span>
                          {getSeoScoreBadge(url.seoMetrics.seoScore)}
                        </div>
                      ) : (
                        <Badge variant="secondary">N/A</Badge>
                      )}
                    </TableCell>
                    <TableCell className="max-w-xs truncate">{url.title || '—'}</TableCell>
                    <TableCell className="max-w-xs truncate">
                      {url.headerTags.find(h => h.tag === 'h1')?.content || '—'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
              >
                Zurück
              </Button>
              <span className="text-sm text-muted-foreground">
                Seite {currentPage} von {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
              >
                Weiter
              </Button>
            </div>
          )}
        </TabsContent>

        {/* SEO Analysis Tab */}
        <TabsContent value="seo" className="space-y-4">
          <Accordion type="single" collapsible className="w-full">
            {paginatedUrls.map((url) => (
              <AccordionItem key={url.id} value={url.id}>
                <AccordionTrigger className="hover:no-underline">
                  <div className="flex items-center gap-4 flex-1 text-left">
                    <div className="flex items-center gap-2">
                      {url.seoMetrics && (
                        <>
                          <span className="font-bold text-2xl">{url.seoMetrics.seoScore}</span>
                          {getSeoScoreBadge(url.seoMetrics.seoScore)}
                        </>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate">{url.url}</div>
                      <div className="text-sm text-muted-foreground truncate">{url.title}</div>
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  {url.seoMetrics ? (
                    <div className="space-y-6 p-4">
                      {/* Issues */}
                      {url.seoMetrics.issues.length > 0 && (
                        <Alert variant="destructive">
                          <AlertCircle className="h-4 w-4" />
                          <AlertDescription>
                            <div className="font-semibold mb-2">Gefundene Probleme:</div>
                            <ul className="list-disc list-inside space-y-1">
                              {url.seoMetrics.issues.map((issue, idx) => (
                                <li key={idx}>{issue}</li>
                              ))}
                            </ul>
                          </AlertDescription>
                        </Alert>
                      )}

                      {/* Recommendations */}
                      {url.seoMetrics.recommendations.length > 0 && (
                        <Alert>
                          <Target className="h-4 w-4" />
                          <AlertDescription>
                            <div className="font-semibold mb-2">Empfehlungen:</div>
                            <ul className="list-disc list-inside space-y-1">
                              {url.seoMetrics.recommendations.map((rec, idx) => (
                                <li key={idx}>{rec}</li>
                              ))}
                            </ul>
                          </AlertDescription>
                        </Alert>
                      )}

                      {/* Length Metrics */}
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-base flex items-center gap-2">
                            <FileText className="h-4 w-4" />
                            Längen-Metriken
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-sm">Title-Tag:</span>
                            {getLengthBadge(url.seoMetrics.titleLength || 0, 30, 60)}
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm">Meta-Description:</span>
                            {getLengthBadge(url.seoMetrics.descriptionLength || 0, 120, 160)}
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm">H1-Tags:</span>
                            <Badge variant={url.seoMetrics.h1Count === 1 ? "default" : "destructive"}>
                              {url.seoMetrics.h1Count} {url.seoMetrics.h1Count === 1 ? '✓' : '✗'}
                            </Badge>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm">Wortanzahl:</span>
                            <Badge variant={url.seoMetrics.wordCount >= 300 ? "default" : "secondary"}>
                              {url.seoMetrics.wordCount} Wörter
                            </Badge>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm">Keyword-Dichte:</span>
                            <Badge variant="secondary">
                              {url.seoMetrics.keywordDensity.toFixed(2)}%
                            </Badge>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Links & Images */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Card>
                          <CardHeader>
                            <CardTitle className="text-base flex items-center gap-2">
                              <LinkIcon className="h-4 w-4" />
                              Links
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-sm">Interne Links:</span>
                              <Badge variant="secondary">{url.seoMetrics.internalLinks}</Badge>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-sm">Externe Links:</span>
                              <Badge variant="secondary">{url.seoMetrics.externalLinks}</Badge>
                            </div>
                          </CardContent>
                        </Card>

                        <Card>
                          <CardHeader>
                            <CardTitle className="text-base flex items-center gap-2">
                              <ImageIcon className="h-4 w-4" />
                              Bilder
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-sm">Gesamt:</span>
                              <Badge variant="secondary">{url.seoMetrics.totalImages}</Badge>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-sm">Ohne Alt-Text:</span>
                              <Badge variant={url.seoMetrics.imagesWithoutAlt > 0 ? "destructive" : "default"}>
                                {url.seoMetrics.imagesWithoutAlt}
                              </Badge>
                            </div>
                          </CardContent>
                        </Card>
                      </div>

                      {/* Social Media & Technical */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Card>
                          <CardHeader>
                            <CardTitle className="text-base flex items-center gap-2">
                              <Share2 className="h-4 w-4" />
                              Social Media
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-sm">Open Graph:</span>
                              <div className="flex items-center gap-2">
                                <Badge variant={url.seoMetrics.hasOpenGraph ? "default" : "secondary"}>
                                  {url.seoMetrics.hasOpenGraph ? '✓' : '✗'}
                                </Badge>
                                <Badge variant="secondary">{url.seoMetrics.openGraphScore}%</Badge>
                              </div>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-sm">Twitter Card:</span>
                              <div className="flex items-center gap-2">
                                <Badge variant={url.seoMetrics.hasTwitterCard ? "default" : "secondary"}>
                                  {url.seoMetrics.hasTwitterCard ? '✓' : '✗'}
                                </Badge>
                                <Badge variant="secondary">{url.seoMetrics.twitterCardScore}%</Badge>
                              </div>
                            </div>
                          </CardContent>
                        </Card>

                        <Card>
                          <CardHeader>
                            <CardTitle className="text-base flex items-center gap-2">
                              <Globe className="h-4 w-4" />
                              Technisch
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-sm">Canonical Tag:</span>
                              <Badge variant={url.seoMetrics.hasCanonical ? "default" : "secondary"}>
                                {url.seoMetrics.hasCanonical ? '✓' : '✗'}
                              </Badge>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-sm">Schema Markup:</span>
                              <Badge variant={url.seoMetrics.hasSchemaMarkup ? "default" : "secondary"}>
                                {url.seoMetrics.hasSchemaMarkup ? '✓' : '✗'}
                              </Badge>
                            </div>
                            {url.seoMetrics.schemaTypes.length > 0 && (
                              <div className="text-xs text-muted-foreground mt-2">
                                Typen: {url.seoMetrics.schemaTypes.join(', ')}
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      </div>

                      {/* Keyword Data */}
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-base flex items-center gap-2">
                            <Target className="h-4 w-4" />
                            Keyword-Daten
                            {url.keywords && url.keywords.length > 0 && url.keywords[0].source === 'ai_estimate' && (
                              <Badge variant="outline" className="ml-2 text-xs">
                                🤖 AI-Schätzung
                              </Badge>
                            )}
                            {url.keywords && url.keywords.length > 0 && url.keywords[0].source === 'google_ads' && (
                              <Badge variant="default" className="ml-2 text-xs">
                                ✓ Google Ads
                              </Badge>
                            )}
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          {url.keywords && url.keywords.length > 0 ? (
                            <>
                              {/* AI-Schätzungs-Hinweis */}
                              {url.keywords[0].source === 'ai_estimate' && (
                                <Alert className="mb-4 bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800">
                                  <AlertCircle className="h-4 w-4 text-blue-600" />
                                  <AlertDescription className="text-sm">
                                    <div className="space-y-1">
                                      <div>
                                        <strong>🤖 AI-basierte Schätzungen</strong>
                                      </div>
                                      <p className="text-xs leading-relaxed">
                                        Aktuell nutzen wir AI-basierte Schätzungen für Keyword-Analysen. 
                                        Die Daten sind gut für erste Einschätzungen, aber noch nicht 100% präzise.
                                      </p>
                                      <p className="text-xs leading-relaxed mt-1">
                                        Wir haben <strong>Google Ads API-Zugriff beantragt</strong> und erwarten in 1-3 
                                        Tagen die Freigabe. Danach liefern wir automatisch echte 
                                        Marktdaten mit exakten Suchvolumen und Trends.
                                      </p>
                                    </div>
                                  </AlertDescription>
                                </Alert>
                              )}
                              
                              <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                  <thead>
                                    <tr className="border-b">
                                      <th className="text-left py-2 px-2">Keyword</th>
                                      <th className="text-right py-2 px-2">Ø Suchvolumen/Monat</th>
                                      <th className="text-center py-2 px-2">Wettbewerb</th>
                                      <th className="text-right py-2 px-2">Wettbewerbs-Index</th>
                                      <th className="text-right py-2 px-2">CPC (EUR)</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {url.keywords.map((kw, idx) => (
                                      <tr key={idx} className="border-b last:border-0 hover:bg-muted/50">
                                        <td className="py-2 px-2 font-medium">{kw.keyword}</td>
                                        <td className="text-right py-2 px-2">
                                          <Badge variant="secondary">
                                            {kw.avgMonthlySearches.toLocaleString()}
                                          </Badge>
                                        </td>
                                        <td className="text-center py-2 px-2">
                                          <Badge 
                                            variant={
                                              kw.competition === 'LOW' || kw.competition === 'NIEDRIG' ? 'default' : 
                                              kw.competition === 'MEDIUM' || kw.competition === 'MITTEL' ? 'secondary' : 
                                              'destructive'
                                            }
                                          >
                                            {kw.competition || 'N/A'}
                                          </Badge>
                                        </td>
                                        <td className="text-right py-2 px-2">
                                          {kw.competitionIndex.toFixed(0)}
                                        </td>
                                        <td className="text-right py-2 px-2 text-xs">
                                          {kw.lowTopPageBid && kw.highTopPageBid ? (
                                            <span>
                                              €{kw.lowTopPageBid.toFixed(2)} - €{kw.highTopPageBid.toFixed(2)}
                                            </span>
                                          ) : (
                                            <span className="text-muted-foreground">N/A</span>
                                          )}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                              <div className="mt-3 text-xs text-muted-foreground">
                                {url.keywords[0].source === 'ai_estimate' ? (
                                  <>
                                    🤖 AI-basierte Schätzungen • {url.keywords.length} Keywords gefunden • 
                                    Echte Google Ads Daten kommen in 1-3 Tagen
                                  </>
                                ) : (
                                  <>
                                    ✓ Daten von Google Keyword Planner API • {url.keywords.length} Keywords gefunden
                                  </>
                                )}
                              </div>
                            </>
                          ) : (
                            <Alert className="bg-amber-50 dark:bg-amber-950 border-amber-200 dark:border-amber-800">
                              <AlertCircle className="h-4 w-4 text-amber-600" />
                              <AlertDescription className="text-sm">
                                <div className="space-y-2">
                                  <div>
                                    <strong>🔑 Google Keyword Planner API-Zugang erforderlich</strong>
                                  </div>
                                  <p className="text-xs leading-relaxed">
                                    Um Keyword-Daten anzuzeigen, benötigt Ihr Google Ads Developer Token <strong>Basic Access</strong>.
                                  </p>
                                  <div className="text-xs space-y-1 mt-3 p-3 bg-white/50 dark:bg-black/20 rounded">
                                    <div className="font-semibold">So aktivieren Sie Keyword-Daten:</div>
                                    <ol className="list-decimal list-inside space-y-1 ml-2">
                                      <li>Öffnen Sie: <a href="https://ads.google.com/aw/apicenter" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline font-medium">Google Ads API Center</a></li>
                                      <li>Klicken Sie auf "Apply for access" oder "Request Basic Access"</li>
                                      <li>Füllen Sie das Formular aus (Dauer: 1-2 Werktage)</li>
                                      <li>Nach Genehmigung funktioniert die Keyword-Analyse automatisch</li>
                                    </ol>
                                  </div>
                                  <div className="text-xs text-muted-foreground mt-2">
                                    💡 <strong>Hinweis:</strong> Alle anderen SEO-Analysen funktionieren bereits vollständig!
                                  </div>
                                </div>
                              </AlertDescription>
                            </Alert>
                          )}
                        </CardContent>
                      </Card>

                      {/* GEO Metrics */}
                      <Card className="mt-4">
                        <CardHeader>
                          <CardTitle className="text-base flex items-center gap-2">
                            <Sparkles className="h-4 w-4" />
                            GEO-Sichtbarkeit (Generative Engine Optimization)
                          </CardTitle>
                          <p className="text-xs text-muted-foreground mt-1">
                            Optimierung für AI-Suchmaschinen wie ChatGPT, Perplexity, Gemini
                          </p>
                        </CardHeader>
                        <CardContent>
                          {url.geoMetrics ? (
                            <>
                              {/* Overall Score */}
                              <div className="mb-6 p-4 bg-muted/50 rounded-lg">
                                <div className="flex items-center justify-between">
                                  <div>
                                    <h4 className="font-semibold text-lg">Gesamt-Score</h4>
                                    <p className="text-xs text-muted-foreground">
                                      Wie gut ist Ihre Seite für AI-Suchmaschinen optimiert?
                                    </p>
                                  </div>
                                  <div className="text-right">
                                    <div className="text-3xl font-bold">
                                      {url.geoMetrics.overallScore}
                                      <span className="text-lg text-muted-foreground">/100</span>
                                    </div>
                                    <Badge 
                                      variant={
                                        url.geoMetrics.overallScore >= 80 ? 'default' : 
                                        url.geoMetrics.overallScore >= 60 ? 'secondary' : 
                                        'destructive'
                                      }
                                    >
                                      {url.geoMetrics.overallScore >= 80 ? 'Ausgezeichnet' : 
                                       url.geoMetrics.overallScore >= 60 ? 'Gut' : 
                                       'Verbesserungsbedarf'}
                                    </Badge>
                                  </div>
                                </div>
                              </div>

                              {/* Detailed Scores */}
                              <div className="space-y-4">
                                {/* Structured Data */}
                                <div className="border rounded-lg p-4">
                                  <div className="flex items-center justify-between mb-2">
                                    <h5 className="font-semibold flex items-center gap-2">
                                      <Database className="h-4 w-4" />
                                      Strukturierte Daten
                                    </h5>
                                    <span className="text-sm font-medium">
                                      {url.geoMetrics.structuredData.score}/100
                                    </span>
                                  </div>
                                  <div className="space-y-2">
                                    {url.geoMetrics.structuredData.details.map((detail, idx) => (
                                      <div key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                                        <span>{detail}</span>
                                      </div>
                                    ))}
                                    {url.geoMetrics.structuredData.recommendations.length > 0 && (
                                      <div className="mt-3 pt-3 border-t">
                                        <p className="text-xs font-semibold mb-2">💡 Empfehlungen:</p>
                                        {url.geoMetrics.structuredData.recommendations.map((rec, idx) => (
                                          <div key={idx} className="text-xs text-muted-foreground ml-4">
                                            • {rec}
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                </div>

                                {/* Content Structure */}
                                <div className="border rounded-lg p-4">
                                  <div className="flex items-center justify-between mb-2">
                                    <h5 className="font-semibold flex items-center gap-2">
                                      <FileText className="h-4 w-4" />
                                      Content-Struktur
                                    </h5>
                                    <span className="text-sm font-medium">
                                      {url.geoMetrics.contentStructure.score}/100
                                    </span>
                                  </div>
                                  <div className="space-y-2">
                                    {url.geoMetrics.contentStructure.details.map((detail, idx) => (
                                      <div key={idx} className="text-sm text-muted-foreground">
                                        {detail}
                                      </div>
                                    ))}
                                    {url.geoMetrics.contentStructure.recommendations.length > 0 && (
                                      <div className="mt-3 pt-3 border-t">
                                        <p className="text-xs font-semibold mb-2">💡 Empfehlungen:</p>
                                        {url.geoMetrics.contentStructure.recommendations.map((rec, idx) => (
                                          <div key={idx} className="text-xs text-muted-foreground ml-4">
                                            • {rec}
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                </div>

                                {/* E-E-A-T Signals */}
                                <div className="border rounded-lg p-4">
                                  <div className="flex items-center justify-between mb-2">
                                    <h5 className="font-semibold flex items-center gap-2">
                                      <Shield className="h-4 w-4" />
                                      E-E-A-T Signale
                                    </h5>
                                    <span className="text-sm font-medium">
                                      {url.geoMetrics.eeatSignals.score}/100
                                    </span>
                                  </div>
                                  <p className="text-xs text-muted-foreground mb-2">
                                    Expertise, Experience, Authority, Trust
                                  </p>
                                  <div className="space-y-2">
                                    {url.geoMetrics.eeatSignals.details.map((detail, idx) => (
                                      <div key={idx} className="text-sm text-muted-foreground">
                                        {detail}
                                      </div>
                                    ))}
                                    {url.geoMetrics.eeatSignals.recommendations.length > 0 && (
                                      <div className="mt-3 pt-3 border-t">
                                        <p className="text-xs font-semibold mb-2">💡 Empfehlungen:</p>
                                        {url.geoMetrics.eeatSignals.recommendations.map((rec, idx) => (
                                          <div key={idx} className="text-xs text-muted-foreground ml-4">
                                            • {rec}
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                </div>

                                {/* Entity Clarity */}
                                <div className="border rounded-lg p-4">
                                  <div className="flex items-center justify-between mb-2">
                                    <h5 className="font-semibold flex items-center gap-2">
                                      <Tag className="h-4 w-4" />
                                      Entitäten-Klarheit
                                    </h5>
                                    <span className="text-sm font-medium">
                                      {url.geoMetrics.entityClarity.score}/100
                                    </span>
                                  </div>
                                  <div className="space-y-2">
                                    {url.geoMetrics.entityClarity.details.map((detail, idx) => (
                                      <div key={idx} className="text-sm text-muted-foreground">
                                        {detail}
                                      </div>
                                    ))}
                                    {url.geoMetrics.entityClarity.recommendations.length > 0 && (
                                      <div className="mt-3 pt-3 border-t">
                                        <p className="text-xs font-semibold mb-2">💡 Empfehlungen:</p>
                                        {url.geoMetrics.entityClarity.recommendations.map((rec, idx) => (
                                          <div key={idx} className="text-xs text-muted-foreground ml-4">
                                            • {rec}
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                </div>

                                {/* AI Formats */}
                                <div className="border rounded-lg p-4">
                                  <div className="flex items-center justify-between mb-2">
                                    <h5 className="font-semibold flex items-center gap-2">
                                      <Lightbulb className="h-4 w-4" />
                                      AI-freundliche Formate
                                    </h5>
                                    <span className="text-sm font-medium">
                                      {url.geoMetrics.aiFormats.score}/100
                                    </span>
                                  </div>
                                  <div className="space-y-2">
                                    {url.geoMetrics.aiFormats.details.map((detail, idx) => (
                                      <div key={idx} className="text-sm text-muted-foreground">
                                        {detail}
                                      </div>
                                    ))}
                                    {url.geoMetrics.aiFormats.recommendations.length > 0 && (
                                      <div className="mt-3 pt-3 border-t">
                                        <p className="text-xs font-semibold mb-2">💡 Empfehlungen:</p>
                                        {url.geoMetrics.aiFormats.recommendations.map((rec, idx) => (
                                          <div key={idx} className="text-xs text-muted-foreground ml-4">
                                            • {rec}
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <div className="mt-4 text-xs text-muted-foreground">
                                ✓ GEO-Analyse abgeschlossen • Optimiert für ChatGPT, Perplexity, Gemini & mehr
                              </div>
                            </>
                          ) : (
                            <div className="text-sm text-muted-foreground text-center py-4">
                              GEO-Analyse wird durchgeführt... Laden Sie die Seite neu, um die Ergebnisse zu sehen.
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </div>
                  ) : (
                    <div className="p-4 text-center text-muted-foreground">
                      Keine SEO-Metriken verfügbar
                    </div>
                  )}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
              >
                Zurück
              </Button>
              <span className="text-sm text-muted-foreground">
                Seite {currentPage} von {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
              >
                Weiter
              </Button>
            </div>
          )}
        </TabsContent>

        {/* Detailed View Tab */}
        <TabsContent value="detailed" className="space-y-4">
          <Accordion type="single" collapsible className="w-full">
            {paginatedUrls.map((url) => {
              const groupedMeta = groupMetaProperties(url.metaProperties)
              
              return (
                <AccordionItem key={url.id} value={url.id}>
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex items-center gap-4 flex-1 text-left">
                      {getStatusBadge(url.statusCode, url.error)}
                      <div className="flex-1 min-w-0">
                        <div className="font-medium truncate">{url.url}</div>
                        <div className="text-sm text-muted-foreground truncate">{url.title}</div>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-4 p-4">
                      {/* Error Message */}
                      {url.error && (
                        <Alert variant="destructive">
                          <AlertTriangle className="h-4 w-4" />
                          <AlertDescription>{url.error}</AlertDescription>
                        </Alert>
                      )}

                      {/* SEO Meta Properties */}
                      {groupedMeta.seo.length > 0 && (
                        <Card>
                          <CardHeader>
                            <CardTitle className="text-base flex items-center gap-2">
                              <Tag className="h-4 w-4" />
                              SEO Meta-Tags
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-2">
                              {groupedMeta.seo.map((meta, idx) => (
                                <div key={idx} className="border-b pb-2 last:border-0">
                                  <div className="font-medium text-sm">{meta.name}</div>
                                  <div className="text-sm text-muted-foreground break-words">{meta.content}</div>
                                </div>
                              ))}
                            </div>
                          </CardContent>
                        </Card>
                      )}

                      {/* Open Graph */}
                      {groupedMeta.openGraph.length > 0 && (
                        <Card>
                          <CardHeader>
                            <CardTitle className="text-base flex items-center gap-2">
                              <Share2 className="h-4 w-4" />
                              Open Graph Tags
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-2">
                              {groupedMeta.openGraph.map((meta, idx) => (
                                <div key={idx} className="border-b pb-2 last:border-0">
                                  <div className="font-medium text-sm">{meta.name}</div>
                                  <div className="text-sm text-muted-foreground break-words">{meta.content}</div>
                                </div>
                              ))}
                            </div>
                          </CardContent>
                        </Card>
                      )}

                      {/* Twitter Card */}
                      {groupedMeta.twitter.length > 0 && (
                        <Card>
                          <CardHeader>
                            <CardTitle className="text-base flex items-center gap-2">
                              <Twitter className="h-4 w-4" />
                              Twitter Card Tags
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-2">
                              {groupedMeta.twitter.map((meta, idx) => (
                                <div key={idx} className="border-b pb-2 last:border-0">
                                  <div className="font-medium text-sm">{meta.name}</div>
                                  <div className="text-sm text-muted-foreground break-words">{meta.content}</div>
                                </div>
                              ))}
                            </div>
                          </CardContent>
                        </Card>
                      )}

                      {/* Other Meta */}
                      {groupedMeta.other.length > 0 && (
                        <Card>
                          <CardHeader>
                            <CardTitle className="text-base flex items-center gap-2">
                              <Hash className="h-4 w-4" />
                              Andere Meta-Tags
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-2">
                              {groupedMeta.other.map((meta, idx) => (
                                <div key={idx} className="border-b pb-2 last:border-0">
                                  <div className="font-medium text-sm">{meta.name}</div>
                                  <div className="text-sm text-muted-foreground break-words">{meta.content}</div>
                                </div>
                              ))}
                            </div>
                          </CardContent>
                        </Card>
                      )}

                      {/* Header Tags */}
                      {url.headerTags.length > 0 && (
                        <Card>
                          <CardHeader>
                            <CardTitle className="text-base flex items-center gap-2">
                              <Heading1 className="h-4 w-4" />
                              Header-Struktur
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-2">
                              {url.headerTags.map((header, idx) => {
                                const Icon = header.tag === 'h1' ? Heading1 : header.tag === 'h2' ? Heading2 : Heading3
                                const indent = parseInt(header.tag.slice(1)) - 1
                                
                                return (
                                  <div 
                                    key={idx} 
                                    className="flex items-start gap-2 border-b pb-2 last:border-0"
                                    style={{ paddingLeft: `${indent * 1}rem` }}
                                  >
                                    <Icon className="h-4 w-4 mt-1 flex-shrink-0" />
                                    <div>
                                      <Badge variant="outline" className="text-xs">
                                        {header.tag.toUpperCase()}
                                      </Badge>
                                      <div className="text-sm mt-1">{header.content}</div>
                                    </div>
                                  </div>
                                )
                              })}
                            </div>
                          </CardContent>
                        </Card>
                      )}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              )
            })}
          </Accordion>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
              >
                Zurück
              </Button>
              <span className="text-sm text-muted-foreground">
                Seite {currentPage} von {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
              >
                Weiter
              </Button>
            </div>
          )}
        </TabsContent>

        {/* Errors Tab */}
        <TabsContent value="errors" className="space-y-4">
          {errorUrls.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <CheckCircle className="h-12 w-12 text-green-600 mb-4" />
                <p className="text-lg font-medium">Keine Fehler gefunden!</p>
                <p className="text-sm text-muted-foreground">Alle URLs wurden erfolgreich analysiert.</p>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>URL</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Fehler</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {errorUrls.map((url) => (
                    <TableRow key={url.id}>
                      <TableCell className="font-medium">
                        <a 
                          href={url.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline flex items-center gap-1"
                        >
                          {url.url}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(url.statusCode, url.error)}
                      </TableCell>
                      <TableCell className="text-red-600">{url.error || 'Unbekannter Fehler'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
