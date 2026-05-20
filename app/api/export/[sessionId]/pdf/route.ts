
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { generateAnalysisPDF } from '@/lib/pdf-generator'

export async function GET(
  request: NextRequest,
  { params }: { params: { sessionId: string } }
) {
  try {
    const { sessionId } = params

    // Fetch session data with all URLs and metrics
    const session = await prisma.analysisSession.findUnique({
      where: { id: sessionId },
      include: {
        urls: {
          include: {
            geoMetrics: true,
            seoMetrics: true,
            metaProperties: true,
            headerTags: true,
            keywords: true,
          },
        },
      },
    })

    if (!session) {
      return NextResponse.json(
        { error: 'Session not found' },
        { status: 404 }
      )
    }

    // Calculate average scores
    const avgSeoScore = session.urls.length > 0
      ? session.urls.reduce((sum, url) => sum + (url.seoMetrics?.seoScore || 0), 0) / session.urls.length
      : 0

    const avgGeoScore = session.urls.length > 0
      ? session.urls.reduce((sum, url) => {
          const geoScore = url.geoMetrics?.overallScore || 0
          return sum + geoScore
        }, 0) / session.urls.length
      : 0

    // Transform data for PDF generation
    const pdfData = {
      sessionId: session.id,
      baseUrl: session.baseUrl,
      totalUrls: session.totalUrls,
      processedUrls: session.processedUrls,
      avgSeoScore,
      avgGeoScore,
      urls: session.urls.map((url) => {
        // Find meta description
        const descriptionMeta = url.metaProperties.find(
          (meta) => meta.name === 'description' || meta.property === 'og:description'
        )
        
        return {
          url: url.url,
          title: url.title,
          description: descriptionMeta?.content || null,
          seoScore: url.seoMetrics?.seoScore || 0,
          geoMetrics: url.geoMetrics ? {
            overallScore: url.geoMetrics.overallScore,
            structuredData: { score: url.geoMetrics.structuredDataScore },
            contentStructure: { score: url.geoMetrics.contentStructureScore },
            eeatSignals: { score: url.geoMetrics.eeatScore },
            entityClarity: { score: url.geoMetrics.entityClarityScore },
            aiFormats: { score: url.geoMetrics.aiFormatsScore },
          } : null,
          headings: url.headerTags.map((h) => ({ level: parseInt(h.tag.replace('h', '')), text: h.content })),
          keywords: url.keywords.map((kw) => ({ keyword: kw.keyword, count: 1 })),
        }
      }),
    }

    // Generate PDF
    const pdfBuffer = await generateAnalysisPDF(pdfData)

    // Return PDF with appropriate headers
    const fileName = `seo-analyse-${session.baseUrl.replace(/[^a-z0-9]/gi, '-')}-${new Date().toISOString().split('T')[0]}.pdf`

    return new NextResponse(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${fileName}"`,
        'Content-Length': pdfBuffer.length.toString(),
      },
    })
  } catch (error) {
    console.error('Error generating PDF:', error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    console.error('Error details:', errorMessage)
    
    return NextResponse.json(
      { 
        error: 'Failed to generate PDF',
        details: errorMessage,
        sessionId: params.sessionId 
      },
      { status: 500 }
    )
  }
}
