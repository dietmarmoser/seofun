
import { NextRequest, NextResponse } from 'next/server';
import { XMLParser } from 'fast-xml-parser';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();
    
    if (!url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }
    
    // Normalize URL
    const baseUrl = url.endsWith('/') ? url.slice(0, -1) : url;
    const sitemapUrls = [`${baseUrl}/sitemap.xml`, `${baseUrl}/sitemap_index.xml`];
    
    let sitemapData = null;
    let usedUrl = '';
    
    // Try different sitemap URLs
    for (const sitemapUrl of sitemapUrls) {
      try {
        const response = await fetch(sitemapUrl, {
          headers: {
            'User-Agent': 'SEO-Analyzer-Bot/1.0'
          }
        });
        
        if (response.ok) {
          const xmlContent = await response.text();
          sitemapData = xmlContent;
          usedUrl = sitemapUrl;
          break;
        }
      } catch (error) {
        continue;
      }
    }
    
    if (!sitemapData) {
      return NextResponse.json({ 
        error: 'Sitemap not found. Tried sitemap.xml and sitemap_index.xml' 
      }, { status: 404 });
    }
    
    // Parse XML
    const parser = new XMLParser({
      ignoreAttributes: false,
      attributeNamePrefix: '',
    });
    
    const xmlDoc = parser.parse(sitemapData);
    const urls: string[] = [];
    
    // Handle regular sitemap
    if (xmlDoc?.urlset?.url) {
      const urlEntries = Array.isArray(xmlDoc.urlset.url) ? xmlDoc.urlset.url : [xmlDoc.urlset.url];
      urls.push(...urlEntries.map((entry: any) => entry?.loc || '').filter(Boolean));
    }
    
    // Handle sitemap index
    if (xmlDoc?.sitemapindex?.sitemap) {
      const sitemapEntries = Array.isArray(xmlDoc.sitemapindex.sitemap) ? xmlDoc.sitemapindex.sitemap : [xmlDoc.sitemapindex.sitemap];
      
      for (const sitemapEntry of sitemapEntries) {
        const sitemapUrl = sitemapEntry?.loc;
        if (sitemapUrl) {
          try {
            const response = await fetch(sitemapUrl, {
              headers: {
                'User-Agent': 'SEO-Analyzer-Bot/1.0'
              }
            });
            
            if (response.ok) {
              const subXmlContent = await response.text();
              const subXmlDoc = parser.parse(subXmlContent);
              
              if (subXmlDoc?.urlset?.url) {
                const subUrlEntries = Array.isArray(subXmlDoc.urlset.url) ? subXmlDoc.urlset.url : [subXmlDoc.urlset.url];
                urls.push(...subUrlEntries.map((entry: any) => entry?.loc || '').filter(Boolean));
              }
            }
          } catch (error) {
            console.error('Error fetching sub-sitemap:', error);
          }
        }
      }
    }
    
    if (urls?.length === 0) {
      return NextResponse.json({ 
        error: 'No URLs found in sitemap' 
      }, { status: 404 });
    }
    
    return NextResponse.json({ 
      urls: [...new Set(urls)], // Remove duplicates
      sitemapUrl: usedUrl,
      count: urls.length
    });
    
  } catch (error) {
    console.error('Sitemap parsing error:', error);
    return NextResponse.json({ 
      error: 'Failed to parse sitemap' 
    }, { status: 500 });
  }
}
