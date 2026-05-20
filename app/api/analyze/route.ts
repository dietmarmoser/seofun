
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import * as cheerio from 'cheerio';
import { XMLParser } from 'fast-xml-parser';
import { getKeywordMetricsWithFallback } from '@/lib/google-ads';
import { analyzeGEO } from '@/lib/geo-analysis';
import { sendCompletionEmail } from '@/lib/email';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const { baseUrl, email, userId } = await request.json();
    
    if (!baseUrl) {
      return NextResponse.json({ error: 'Base URL is required' }, { status: 400 });
    }
    
    // Get sitemap URLs directly (always includes homepage)
    const urls = await fetchSitemapUrls(baseUrl);
    
    if (!urls || urls.length === 0) {
      return NextResponse.json({ 
        error: 'Unable to access the website. Please check the URL.' 
      }, { status: 404 });
    }
    
    // Create analysis session
    const session = await prisma.analysisSession.create({
      data: {
        baseUrl,
        email: email || null,
        userId: userId || null,
        totalUrls: urls.length,
        status: 'in_progress'
      }
    });
    
    // HYBRID MODE: First 5 URLs synchronously, rest in background
    const firstBatch = urls.slice(0, 5);
    const remainingUrls = urls.slice(5);
    
    // Analyze first 5 URLs immediately (synchronous)
    for (const url of firstBatch) {
      await analyzeUrl(session.id, url);
    }
    
    // Start background analysis for remaining URLs
    if (remainingUrls.length > 0) {
      analyzeUrlsInBackground(session.id, remainingUrls, email);
    } else {
      // All URLs analyzed (≤5), mark as completed and send email if provided
      const updatedSession = await prisma.analysisSession.update({
        where: { id: session.id },
        data: { 
          status: 'completed',
          completedAt: new Date()
        },
        include: {
          urls: {
            include: {
              seoMetrics: true,
              geoMetrics: true,
              metaProperties: true,
              headerTags: true,
              keywords: true,
            }
          }
        }
      });
      
      // Send email notification if email was provided
      if (email && !updatedSession.notificationSent) {
        try {
          // Transform session data for email
          const emailData = {
            id: updatedSession.id,
            baseUrl: updatedSession.baseUrl,
            totalUrls: updatedSession.totalUrls,
            processedUrls: updatedSession.processedUrls,
            errorCount: updatedSession.errorCount,
            urls: updatedSession.urls.map(url => {
              const descriptionMeta = url.metaProperties.find(
                (meta: any) => meta.name === 'description' || meta.property === 'og:description'
              );
              
              return {
                url: url.url,
                title: url.title,
                description: descriptionMeta?.content || null,
                seoScore: url.seoMetrics?.seoScore || null,
                seoMetrics: url.seoMetrics,
                geoMetrics: url.geoMetrics,
                headings: url.headerTags.map((h: any) => ({ level: parseInt(h.tag.replace('h', '')), text: h.content })),
                keywords: url.keywords.map((kw: any) => ({ keyword: kw.keyword, count: 1 })),
              };
            })
          };
          
          await sendCompletionEmail(email, emailData);
          await prisma.analysisSession.update({
            where: { id: session.id },
            data: { notificationSent: true }
          });
          console.log(`✅ Email sent to ${email} for session ${session.id}`);
        } catch (error) {
          console.error('Failed to send email notification:', error);
        }
      }
    }
    
    return NextResponse.json({ 
      sessionId: session.id,
      totalUrls: urls.length,
      message: 'Analysis started'
    });
    
  } catch (error) {
    console.error('Analysis error:', error);
    return NextResponse.json({ 
      error: error instanceof Error ? error.message : 'Failed to start analysis' 
    }, { status: 500 });
  }
}

async function fetchSitemapUrls(baseUrl: string): Promise<string[]> {
  // Normalize URL
  const normalizedUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
  const sitemapUrls = [`${normalizedUrl}/sitemap.xml`, `${normalizedUrl}/sitemap_index.xml`];
  
  // Extract the domain from the base URL for validation
  const baseDomain = new URL(normalizedUrl).hostname;
  
  // Always include the homepage as the first URL to analyze
  const urls: string[] = [normalizedUrl];
  
  let sitemapData = null;
  
  // Try different sitemap URLs
  for (const sitemapUrl of sitemapUrls) {
    try {
      const response = await fetch(sitemapUrl, {
        headers: {
          'User-Agent': 'SEO-Analyzer-Bot/1.0'
        }
      });
      
      if (response.ok) {
        sitemapData = await response.text();
        break;
      }
    } catch (error) {
      continue;
    }
  }
  
  if (!sitemapData) {
    // Return at least the homepage if sitemap is not found
    return urls;
  }
  
  // Parse XML
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '',
  });
  
  const xmlDoc = parser.parse(sitemapData);
  
  // Helper function to validate and filter URLs by domain
  const filterUrlsByDomain = (urlList: string[]): string[] => {
    return urlList.filter(url => {
      try {
        const urlDomain = new URL(url).hostname;
        return urlDomain === baseDomain;
      } catch {
        return false;
      }
    });
  };
  
  // Handle regular sitemap
  if (xmlDoc?.urlset?.url) {
    const urlEntries = Array.isArray(xmlDoc.urlset.url) ? xmlDoc.urlset.url : [xmlDoc.urlset.url];
    const extractedUrls = urlEntries.map((entry: any) => entry?.loc || '').filter(Boolean);
    const validUrls = filterUrlsByDomain(extractedUrls);
    
    if (validUrls.length === 0 && extractedUrls.length > 0) {
      console.warn(`⚠️ Sitemap contains ${extractedUrls.length} URLs from different domains. Only URLs from ${baseDomain} will be analyzed.`);
    }
    
    urls.push(...validUrls);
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
              const extractedUrls = subUrlEntries.map((entry: any) => entry?.loc || '').filter(Boolean);
              const validUrls = filterUrlsByDomain(extractedUrls);
              urls.push(...validUrls);
            }
          }
        } catch (error) {
          console.error('Error fetching sub-sitemap:', error);
        }
      }
    }
  }
  
  // Remove duplicates (homepage might be in sitemap already)
  const uniqueUrls = [...new Set(urls)];
  
  // Log summary
  console.log(`📊 Sitemap analysis for ${baseDomain}: Found ${uniqueUrls.length} valid URLs`);
  
  return uniqueUrls;
}

async function analyzeUrlsInBackground(sessionId: string, urls: string[], email?: string | null) {
  let processedCount = 0;
  let errorCount = 0;
  
  for (const url of urls) {
    try {
      await analyzeUrl(sessionId, url);
      processedCount++;
    } catch (error) {
      console.error(`Error analyzing ${url}:`, error);
      errorCount++;
      
      // Save error to database
      await prisma.analyzedUrl.create({
        data: {
          sessionId,
          url,
          error: error instanceof Error ? error.message : 'Unknown error',
          statusCode: 0
        }
      });
    }
    
    // Update session progress
    await prisma.analysisSession.update({
      where: { id: sessionId },
      data: {
        processedUrls: processedCount,
        errorCount
      }
    });
    
    // Add small delay to avoid overwhelming servers
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  
  // Mark session as completed
  const updatedSession = await prisma.analysisSession.update({
    where: { id: sessionId },
    data: {
      status: 'completed',
      completedAt: new Date()
    },
    include: {
      urls: {
        include: {
          seoMetrics: true,
          geoMetrics: true,
          metaProperties: true,
          headerTags: true,
          keywords: true,
        }
      }
    }
  });
  
  // Send email notification if email was provided
  if (email && !updatedSession.notificationSent) {
    try {
      // Transform session data for email
      const emailData = {
        id: updatedSession.id,
        baseUrl: updatedSession.baseUrl,
        totalUrls: updatedSession.totalUrls,
        processedUrls: updatedSession.processedUrls,
        errorCount: updatedSession.errorCount,
        urls: updatedSession.urls.map(url => {
          const descriptionMeta = url.metaProperties.find(
            (meta: any) => meta.name === 'description' || meta.property === 'og:description'
          );
          
          return {
            url: url.url,
            title: url.title,
            description: descriptionMeta?.content || null,
            seoScore: url.seoMetrics?.seoScore || null,
            seoMetrics: url.seoMetrics,
            geoMetrics: url.geoMetrics,
            headings: url.headerTags.map((h: any) => ({ level: parseInt(h.tag.replace('h', '')), text: h.content })),
            keywords: url.keywords.map((kw: any) => ({ keyword: kw.keyword, count: 1 })),
          };
        })
      };
      
      await sendCompletionEmail(email, emailData);
      await prisma.analysisSession.update({
        where: { id: sessionId },
        data: { notificationSent: true }
      });
    } catch (error) {
      console.error('Failed to send email notification:', error);
    }
  }
}

async function analyzeUrl(sessionId: string, url: string) {
  const response = await fetch(url, {
    headers: {
      'User-Agent': 'SEO-Analyzer-Bot/1.0',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
    }
  });
  
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  
  const html = await response.text();
  const $ = cheerio.load(html);
  
  // Extract title
  const title = $('title').text()?.trim() || '';
  
  // Create URL entry
  const analyzedUrl = await prisma.analyzedUrl.create({
    data: {
      sessionId,
      url,
      title,
      statusCode: response.status
    }
  });
  
  // Extract meta properties
  const metaProperties: Array<{name: string, content: string, property?: string}> = [];
  
  $('meta').each((_, element) => {
    const $meta = $(element);
    const name = $meta.attr('name')?.trim();
    const property = $meta.attr('property')?.trim();
    const content = $meta.attr('content')?.trim() || '';
    
    if (name && content) {
      metaProperties.push({ name, content });
    }
    if (property && content) {
      metaProperties.push({ name: property, content, property });
    }
  });
  
  // Save meta properties
  if (metaProperties?.length > 0) {
    await prisma.metaProperty.createMany({
      data: metaProperties.map(meta => ({
        urlId: analyzedUrl.id,
        name: meta.name,
        content: meta.content,
        property: meta.property
      }))
    });
  }
  
  // Extract header tags
  const headerTags: Array<{tag: string, content: string, order: number}> = [];
  let order = 0;
  
  $('h1, h2, h3, h4, h5, h6').each((_, element) => {
    const $header = $(element);
    const tag = element.tagName?.toLowerCase();
    const content = $header.text()?.trim();
    
    if (tag && content) {
      headerTags.push({ tag, content, order: order++ });
    }
  });
  
  // Save header tags
  if (headerTags?.length > 0) {
    await prisma.headerTag.createMany({
      data: headerTags.map(header => ({
        urlId: analyzedUrl.id,
        tag: header.tag,
        content: header.content,
        order: header.order
      }))
    });
  }
  
  // Calculate and save SEO metrics
  await calculateAndSaveSeoMetrics(analyzedUrl.id, $, url, title, metaProperties, headerTags);
  
  // Fetch and save keyword data asynchronously (non-blocking)
  // This runs in the background and doesn't slow down the main analysis
  fetchAndSaveKeywordData(analyzedUrl.id, html, url, title, metaProperties, headerTags).catch(error => {
    console.error('Background keyword fetch error:', error);
  });

  // Perform GEO analysis and save (non-blocking)
  performGEOAnalysis(analyzedUrl.id, html, url).catch(error => {
    console.error('Background GEO analysis error:', error);
  });
}

async function calculateAndSaveSeoMetrics(
  urlId: string,
  $: cheerio.CheerioAPI,
  url: string,
  title: string,
  metaProperties: Array<{name: string, content: string, property?: string}>,
  headerTags: Array<{tag: string, content: string, order: number}>
) {
  const issues: string[] = [];
  const recommendations: string[] = [];
  
  // 1. Length Metrics
  const titleLength = title?.length || 0;
  const descriptionMeta = metaProperties.find(m => m.name === 'description');
  const descriptionLength = descriptionMeta?.content?.length || 0;
  const h1Tags = headerTags.filter(h => h.tag === 'h1');
  const h1Count = h1Tags.length;
  
  // Title validation
  if (titleLength === 0) {
    issues.push('Kein Title-Tag gefunden');
    recommendations.push('Fügen Sie einen aussagekräftigen Title-Tag hinzu (50-60 Zeichen)');
  } else if (titleLength < 30) {
    issues.push('Title-Tag zu kurz');
    recommendations.push('Erweitern Sie den Title-Tag auf mindestens 30 Zeichen');
  } else if (titleLength > 60) {
    issues.push('Title-Tag zu lang');
    recommendations.push('Kürzen Sie den Title-Tag auf maximal 60 Zeichen');
  }
  
  // Description validation
  if (descriptionLength === 0) {
    issues.push('Keine Meta-Description gefunden');
    recommendations.push('Fügen Sie eine Meta-Description hinzu (150-160 Zeichen)');
  } else if (descriptionLength < 120) {
    issues.push('Meta-Description zu kurz');
    recommendations.push('Erweitern Sie die Meta-Description auf mindestens 120 Zeichen');
  } else if (descriptionLength > 160) {
    issues.push('Meta-Description zu lang');
    recommendations.push('Kürzen Sie die Meta-Description auf maximal 160 Zeichen');
  }
  
  // H1 validation
  if (h1Count === 0) {
    issues.push('Kein H1-Tag gefunden');
    recommendations.push('Fügen Sie genau einen H1-Tag hinzu');
  } else if (h1Count > 1) {
    issues.push(`${h1Count} H1-Tags gefunden (sollte nur 1 sein)`);
    recommendations.push('Verwenden Sie nur einen H1-Tag pro Seite');
  } else {
    const h1Length = h1Tags[0].content.length;
    if (h1Length < 20) {
      issues.push('H1-Tag zu kurz');
      recommendations.push('Erweitern Sie den H1-Tag auf mindestens 20 Zeichen');
    } else if (h1Length > 70) {
      issues.push('H1-Tag zu lang');
      recommendations.push('Kürzen Sie den H1-Tag auf maximal 70 Zeichen');
    }
  }
  
  // 2. Content Analysis
  const bodyText = $('body').text();
  const words = bodyText.trim().split(/\s+/).filter(word => word.length > 0);
  const wordCount = words.length;
  
  // Simple keyword density calculation (based on title)
  let keywordDensity = 0;
  if (title && wordCount > 0) {
    const titleWords = title.toLowerCase().split(/\s+/).filter(w => w.length > 3);
    if (titleWords.length > 0) {
      const keyword = titleWords[0];
      const keywordCount = words.filter(w => w.toLowerCase().includes(keyword)).length;
      keywordDensity = (keywordCount / wordCount) * 100;
    }
  }
  
  if (wordCount < 300) {
    issues.push('Wenig Textinhalt auf der Seite');
    recommendations.push('Fügen Sie mehr qualitativen Content hinzu (mindestens 300 Wörter)');
  }
  
  // 3. Links Analysis
  const allLinks = $('a[href]');
  let internalLinks = 0;
  let externalLinks = 0;
  
  allLinks.each((_, element) => {
    const href = $(element).attr('href');
    if (href) {
      try {
        const linkUrl = new URL(href, url);
        const currentUrl = new URL(url);
        if (linkUrl.hostname === currentUrl.hostname) {
          internalLinks++;
        } else {
          externalLinks++;
        }
      } catch {
        // Relative link or invalid
        internalLinks++;
      }
    }
  });
  
  if (internalLinks === 0) {
    recommendations.push('Fügen Sie interne Links hinzu, um die Navigation zu verbessern');
  }
  
  // 4. Images Analysis
  const allImages = $('img');
  const totalImages = allImages.length;
  let imagesWithoutAlt = 0;
  
  allImages.each((_, element) => {
    const alt = $(element).attr('alt');
    if (!alt || alt.trim() === '') {
      imagesWithoutAlt++;
    }
  });
  
  if (imagesWithoutAlt > 0) {
    issues.push(`${imagesWithoutAlt} Bilder ohne Alt-Text`);
    recommendations.push('Fügen Sie allen Bildern aussagekräftige Alt-Texte hinzu');
  }
  
  // 5. Canonical Tag
  const canonicalTag = $('link[rel="canonical"]');
  const hasCanonical = canonicalTag.length > 0;
  const canonicalUrl = canonicalTag.attr('href') || null;
  
  if (!hasCanonical) {
    recommendations.push('Fügen Sie einen Canonical-Tag hinzu, um Duplicate Content zu vermeiden');
  }
  
  // 6. Robots Meta Tag
  const robotsMeta = $('meta[name="robots"]');
  const hasRobotsMeta = robotsMeta.length > 0;
  const robotsContent = robotsMeta.attr('content') || null;
  
  if (robotsContent?.includes('noindex')) {
    issues.push('Seite ist auf "noindex" gesetzt');
  }
  
  // 7. Open Graph Analysis
  const ogTags = metaProperties.filter(m => m.property?.startsWith('og:'));
  const hasOpenGraph = ogTags.length > 0;
  const requiredOgTags = ['og:title', 'og:description', 'og:image', 'og:url'];
  const foundOgTags = ogTags.map(t => t.name);
  const missingOgTags = requiredOgTags.filter(tag => !foundOgTags.includes(tag));
  const openGraphScore = hasOpenGraph ? Math.round(((requiredOgTags.length - missingOgTags.length) / requiredOgTags.length) * 100) : 0;
  
  if (missingOgTags.length > 0) {
    recommendations.push(`Fügen Sie fehlende Open Graph Tags hinzu: ${missingOgTags.join(', ')}`);
  }
  
  // 8. Twitter Card Analysis
  const twitterTags = metaProperties.filter(m => m.name?.startsWith('twitter:'));
  const hasTwitterCard = twitterTags.length > 0;
  const requiredTwitterTags = ['twitter:card', 'twitter:title', 'twitter:description'];
  const foundTwitterTags = twitterTags.map(t => t.name);
  const missingTwitterTags = requiredTwitterTags.filter(tag => !foundTwitterTags.includes(tag));
  const twitterCardScore = hasTwitterCard ? Math.round(((requiredTwitterTags.length - missingTwitterTags.length) / requiredTwitterTags.length) * 100) : 0;
  
  if (missingTwitterTags.length > 0) {
    recommendations.push(`Fügen Sie fehlende Twitter Card Tags hinzu: ${missingTwitterTags.join(', ')}`);
  }
  
  // 9. Schema Markup Detection
  const schemaScripts = $('script[type="application/ld+json"]');
  const hasSchemaMarkup = schemaScripts.length > 0;
  const schemaTypes: string[] = [];
  
  schemaScripts.each((_, element) => {
    try {
      const schemaData = JSON.parse($(element).html() || '{}');
      if (schemaData['@type']) {
        schemaTypes.push(schemaData['@type']);
      }
    } catch {
      // Invalid JSON, skip
    }
  });
  
  if (!hasSchemaMarkup) {
    recommendations.push('Fügen Sie Schema.org Markup hinzu für bessere Rich Snippets');
  }
  
  // 10. Calculate Overall SEO Score (0-100)
  let seoScore = 100;
  
  // Title scoring (-15 if missing/bad, -5 if suboptimal)
  if (titleLength === 0) seoScore -= 15;
  else if (titleLength < 30 || titleLength > 60) seoScore -= 5;
  
  // Description scoring (-15 if missing, -5 if suboptimal)
  if (descriptionLength === 0) seoScore -= 15;
  else if (descriptionLength < 120 || descriptionLength > 160) seoScore -= 5;
  
  // H1 scoring (-10 if missing/multiple, -3 if suboptimal length)
  if (h1Count === 0 || h1Count > 1) seoScore -= 10;
  else if (h1Tags[0].content.length < 20 || h1Tags[0].content.length > 70) seoScore -= 3;
  
  // Content scoring (-10 if too short)
  if (wordCount < 300) seoScore -= 10;
  
  // Image alt text scoring (-5 per 10% of images without alt, max -10)
  if (totalImages > 0) {
    const altTextMissing = (imagesWithoutAlt / totalImages) * 100;
    seoScore -= Math.min(Math.round(altTextMissing / 10) * 5, 10);
  }
  
  // Open Graph scoring (-10 if < 50%, -5 if < 100%)
  if (openGraphScore < 50) seoScore -= 10;
  else if (openGraphScore < 100) seoScore -= 5;
  
  // Twitter Card scoring (-5 if < 100%)
  if (twitterCardScore < 100) seoScore -= 5;
  
  // Canonical tag (-5 if missing)
  if (!hasCanonical) seoScore -= 5;
  
  // Schema markup (-5 if missing)
  if (!hasSchemaMarkup) seoScore -= 5;
  
  // Internal links (-5 if none)
  if (internalLinks === 0) seoScore -= 5;
  
  seoScore = Math.max(0, Math.min(100, seoScore));
  
  // Save SEO metrics
  await prisma.seoMetrics.create({
    data: {
      urlId,
      seoScore,
      titleLength,
      descriptionLength,
      h1Count,
      wordCount,
      keywordDensity,
      internalLinks,
      externalLinks,
      brokenLinks: 0, // Would need separate link validation
      totalImages,
      imagesWithoutAlt,
      hasCanonical,
      canonicalUrl,
      hasRobotsMeta,
      robotsContent,
      hasOpenGraph,
      openGraphScore,
      hasTwitterCard,
      twitterCardScore,
      hasSchemaMarkup,
      schemaTypes,
      issues,
      recommendations
    }
  });
}

async function fetchAndSaveKeywordData(
  urlId: string,
  html: string,
  url: string,
  title: string,
  metaProperties: Array<{name: string, content: string, property?: string}>,
  headerTags: Array<{tag: string, content: string, order: number}>
) {
  try {
    // Extract potential keywords from page content
    const keywords = extractKeywords(title, metaProperties, headerTags);
    
    if (keywords.length === 0) {
      console.log('No keywords extracted for URL:', urlId);
      return;
    }
    
    console.log('Fetching keyword data for:', keywords);
    
    // Fetch keyword metrics with AI fallback
    const keywordMetrics = await getKeywordMetricsWithFallback(keywords, html, url);
    
    if (keywordMetrics.length === 0) {
      console.log('No keyword metrics returned');
      return;
    }
    
    // Save keyword data to database
    const keywordDataToSave = keywordMetrics.map(metric => ({
      urlId,
      keyword: metric.keyword,
      avgMonthlySearches: metric.searchVolume,
      competition: metric.competition,
      competitionIndex: metric.competition === 'HOCH' ? 80 : metric.competition === 'MITTEL' ? 50 : 20,
      lowTopPageBid: metric.cpc,
      highTopPageBid: metric.cpc * 1.5,
      source: metric.isEstimated ? 'ai_estimate' : 'google_ads'
    }));
    
    if (keywordDataToSave.length > 0) {
      await prisma.keywordData.createMany({
        data: keywordDataToSave
      });
      
      const source = keywordDataToSave[0].source;
      console.log(`✅ Saved ${keywordDataToSave.length} keyword metrics (${source}) for URL:`, urlId);
    }
    
  } catch (error) {
    console.error('Error fetching keyword data:', error);
    // Don't fail the entire analysis if keyword fetching fails
  }
}

function extractKeywords(
  title: string,
  metaProperties: Array<{name: string, content: string, property?: string}>,
  headerTags: Array<{tag: string, content: string, order: number}>
): string[] {
  const keywords = new Set<string>();
  
  // Extract from title
  if (title) {
    const titleWords = title
      .toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 3 && word.length < 30);
    
    titleWords.forEach(word => keywords.add(word));
    
    // Also add title as a whole if it's not too long
    if (title.length > 5 && title.length < 50) {
      keywords.add(title.toLowerCase());
    }
  }
  
  // Extract from meta keywords (if available)
  const metaKeywords = metaProperties.find(m => m.name === 'keywords');
  if (metaKeywords?.content) {
    metaKeywords.content
      .split(',')
      .map(k => k.trim().toLowerCase())
      .filter(k => k.length > 3 && k.length < 50)
      .forEach(k => keywords.add(k));
  }
  
  // Extract from description
  const description = metaProperties.find(m => m.name === 'description');
  if (description?.content) {
    const descWords = description.content
      .toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 4 && word.length < 30);
    
    // Take first few important words from description
    descWords.slice(0, 3).forEach(word => keywords.add(word));
  }
  
  // Extract from H1 tags
  const h1Tags = headerTags.filter(h => h.tag === 'h1');
  h1Tags.forEach(h1 => {
    if (h1.content.length > 5 && h1.content.length < 50) {
      keywords.add(h1.content.toLowerCase());
    }
    
    const h1Words = h1.content
      .toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 4 && word.length < 30);
    
    h1Words.slice(0, 3).forEach(word => keywords.add(word));
  });
  
  // Limit to max 5 keywords for faster analysis
  return Array.from(keywords).slice(0, 5);
}

async function performGEOAnalysis(urlId: string, html: string, url: string) {
  try {
    console.log('Performing GEO analysis for URL:', urlId);
    
    // Analyze GEO factors
    const geoScore = analyzeGEO(html, url);
    
    // Save to database
    await prisma.gEOMetrics.create({
      data: {
        urlId,
        overallScore: geoScore.overall,
        structuredDataScore: geoScore.structuredData.score,
        structuredDataDetails: geoScore.structuredData.details,
        structuredDataRecs: geoScore.structuredData.recommendations,
        contentStructureScore: geoScore.contentStructure.score,
        contentStructureDetails: geoScore.contentStructure.details,
        contentStructureRecs: geoScore.contentStructure.recommendations,
        eeatScore: geoScore.eeatSignals.score,
        eeatDetails: geoScore.eeatSignals.details,
        eeatRecs: geoScore.eeatSignals.recommendations,
        entityClarityScore: geoScore.entityClarity.score,
        entityClarityDetails: geoScore.entityClarity.details,
        entityClarityRecs: geoScore.entityClarity.recommendations,
        aiFormatsScore: geoScore.aiFormats.score,
        aiFormatsDetails: geoScore.aiFormats.details,
        aiFormatsRecs: geoScore.aiFormats.recommendations,
      },
    });
    
    console.log(`GEO analysis saved for URL: ${urlId}, Overall Score: ${geoScore.overall}`);
  } catch (error) {
    console.error('Error performing GEO analysis:', error);
    // Don't fail the entire analysis if GEO analysis fails
  }
}
