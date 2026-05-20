
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  { params }: { params: { sessionId: string } }
) {
  try {
    const { sessionId } = params;
    const { searchParams } = new URL(request.url);
    const format = searchParams.get('format') || 'csv';
    
    const session = await prisma.analysisSession.findUnique({
      where: { id: sessionId },
      include: {
        urls: {
          include: {
            metaProperties: true,
            headerTags: {
              orderBy: { order: 'asc' }
            }
          }
        }
      }
    });
    
    if (!session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }
    
    // Prepare CSV data
    const csvRows = [
      [
        'URL',
        'Title', 
        'Meta Description',
        'Meta Keywords',
        'OG Title',
        'OG Description',
        'OG Image',
        'Canonical',
        'Robots',
        'H1',
        'H2',
        'H3',
        'H4',
        'H5',
        'H6',
        'Status Code',
        'Error'
      ]
    ];
    
    for (const url of session.urls) {
      const metaMap = Object.fromEntries(
        url.metaProperties?.map(m => [m.name.toLowerCase(), m.content]) || []
      );
      
      const headerMap: Record<string, string[]> = {
        h1: [],
        h2: [],
        h3: [],
        h4: [],
        h5: [],
        h6: []
      };
      
      url.headerTags?.forEach(h => {
        headerMap[h.tag]?.push(h.content);
      });
      
      csvRows.push([
        url.url,
        url.title || '',
        metaMap['description'] || metaMap['og:description'] || '',
        metaMap['keywords'] || '',
        metaMap['og:title'] || '',
        metaMap['og:description'] || '',
        metaMap['og:image'] || '',
        metaMap['canonical'] || '',
        metaMap['robots'] || '',
        headerMap.h1?.join(' | ') || '',
        headerMap.h2?.join(' | ') || '',
        headerMap.h3?.join(' | ') || '',
        headerMap.h4?.join(' | ') || '',
        headerMap.h5?.join(' | ') || '',
        headerMap.h6?.join(' | ') || '',
        url.statusCode?.toString() || '',
        url.error || ''
      ]);
    }
    
    if (format === 'csv') {
      const csvContent = csvRows.map(row => 
        row.map(field => `"${field?.toString()?.replace(/"/g, '""') || ''}"`)
          .join(',')
      ).join('\n');
      
      return new NextResponse(csvContent, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="seo-analysis-${sessionId}.csv"`
        }
      });
    }
    
    return NextResponse.json({ error: 'Format not supported' }, { status: 400 });
    
  } catch (error) {
    console.error('Export error:', error);
    return NextResponse.json({ 
      error: 'Failed to export data' 
    }, { status: 500 });
  }
}
