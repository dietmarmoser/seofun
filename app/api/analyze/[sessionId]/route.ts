
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest, 
  { params }: { params: { sessionId: string } }
) {
  try {
    const { sessionId } = params;
    
    const session = await prisma.analysisSession.findUnique({
      where: { id: sessionId },
      include: {
        urls: {
          include: {
            metaProperties: true,
            headerTags: {
              orderBy: { order: 'asc' }
            },
            seoMetrics: true,
            keywords: {
              orderBy: { avgMonthlySearches: 'desc' }
            },
            geoMetrics: true
          },
          orderBy: { analyzedAt: 'asc' }
        }
      }
    });
    
    if (!session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }
    
    // Transform GEO metrics data structure for UI
    const transformedUrls = session.urls.map(url => {
      if (url.geoMetrics) {
        return {
          ...url,
          geoMetrics: {
            id: url.geoMetrics.id,
            overallScore: url.geoMetrics.overallScore,
            structuredData: {
              score: url.geoMetrics.structuredDataScore,
              details: url.geoMetrics.structuredDataDetails as string[],
              recommendations: url.geoMetrics.structuredDataRecs as string[]
            },
            contentStructure: {
              score: url.geoMetrics.contentStructureScore,
              details: url.geoMetrics.contentStructureDetails as string[],
              recommendations: url.geoMetrics.contentStructureRecs as string[]
            },
            eeatSignals: {
              score: url.geoMetrics.eeatScore,
              details: url.geoMetrics.eeatDetails as string[],
              recommendations: url.geoMetrics.eeatRecs as string[]
            },
            entityClarity: {
              score: url.geoMetrics.entityClarityScore,
              details: url.geoMetrics.entityClarityDetails as string[],
              recommendations: url.geoMetrics.entityClarityRecs as string[]
            },
            aiFormats: {
              score: url.geoMetrics.aiFormatsScore,
              details: url.geoMetrics.aiFormatsDetails as string[],
              recommendations: url.geoMetrics.aiFormatsRecs as string[]
            },
            createdAt: url.geoMetrics.createdAt
          }
        };
      }
      return url;
    });
    
    return NextResponse.json({
      session,
      urls: transformedUrls
    });
    
  } catch (error) {
    console.error('Get analysis error:', error);
    return NextResponse.json({ 
      error: 'Failed to get analysis results' 
    }, { status: 500 });
  }
}
