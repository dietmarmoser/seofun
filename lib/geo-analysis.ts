
import { load } from 'cheerio';

export interface GEOScore {
  overall: number;
  structuredData: {
    score: number;
    details: string[];
    recommendations: string[];
  };
  contentStructure: {
    score: number;
    details: string[];
    recommendations: string[];
  };
  eeatSignals: {
    score: number;
    details: string[];
    recommendations: string[];
  };
  entityClarity: {
    score: number;
    details: string[];
    recommendations: string[];
  };
  aiFormats: {
    score: number;
    details: string[];
    recommendations: string[];
  };
}

export function analyzeGEO(html: string, url: string): GEOScore {
  const $ = load(html);
  
  // Analyze all GEO factors
  const structuredData = analyzeStructuredData($);
  const contentStructure = analyzeContentStructure($);
  const eeatSignals = analyzeEEATSignals($, url);
  const entityClarity = analyzeEntityClarity($);
  const aiFormats = analyzeAIFormats($);
  
  // Calculate overall score (weighted average)
  const overall = Math.round(
    (structuredData.score * 0.25) +
    (contentStructure.score * 0.20) +
    (eeatSignals.score * 0.25) +
    (entityClarity.score * 0.15) +
    (aiFormats.score * 0.15)
  );
  
  return {
    overall,
    structuredData,
    contentStructure,
    eeatSignals,
    entityClarity,
    aiFormats
  };
}

function analyzeStructuredData($: any): { score: number; details: string[]; recommendations: string[] } {
  const details: string[] = [];
  const recommendations: string[] = [];
  let score = 0;
  
  // Check for JSON-LD structured data
  const jsonLdScripts = $('script[type="application/ld+json"]');
  let hasSchema = false;
  let schemaTypes: string[] = [];
  
  jsonLdScripts.each((_: number, elem: any) => {
    try {
      const data = JSON.parse($(elem).html() || '{}');
      hasSchema = true;
      
      // Check for specific schema types
      const type = data['@type'] || (Array.isArray(data) ? data[0]?.['@type'] : null);
      if (type) {
        schemaTypes.push(type);
        
        if (type === 'FAQPage') {
          score += 15;
          details.push('✓ FAQPage Schema gefunden (ideal für AI-Antworten)');
        } else if (type === 'HowTo') {
          score += 15;
          details.push('✓ HowTo Schema gefunden (sehr AI-freundlich)');
        } else if (type === 'Article' || type === 'BlogPosting') {
          score += 10;
          details.push('✓ Article/BlogPosting Schema gefunden');
        } else if (type === 'Organization') {
          score += 8;
          details.push('✓ Organization Schema gefunden');
        } else if (type === 'BreadcrumbList') {
          score += 7;
          details.push('✓ Breadcrumb Schema gefunden');
        }
      }
    } catch (e) {
      // Invalid JSON-LD
    }
  });
  
  if (!hasSchema) {
    recommendations.push('Fügen Sie strukturierte Daten (Schema.org) hinzu');
    recommendations.push('Implementieren Sie FAQPage Schema für häufige Fragen');
  } else {
    score += 10; // Base score for having any structured data
  }
  
  // Check for microdata/RDFa
  const itemScope = $('[itemscope]').length;
  if (itemScope > 0) {
    score += 5;
    details.push(`✓ ${itemScope} Microdata-Elemente gefunden`);
  }
  
  // Additional recommendations based on missing schemas
  if (!schemaTypes.includes('FAQPage')) {
    recommendations.push('Erwägen Sie FAQPage Schema für Q&A-Inhalte');
  }
  if (!schemaTypes.includes('HowTo') && !schemaTypes.includes('Article')) {
    recommendations.push('Fügen Sie HowTo oder Article Schema hinzu');
  }
  
  return {
    score: Math.min(score, 100),
    details: details.length > 0 ? details : ['Keine strukturierten Daten gefunden'],
    recommendations: recommendations.length > 0 ? recommendations : ['Strukturierte Daten sind gut implementiert']
  };
}

function analyzeContentStructure($: any): { score: number; details: string[]; recommendations: string[] } {
  const details: string[] = [];
  const recommendations: string[] = [];
  let score = 0;
  
  // Check for question-based headings
  const headings = $('h1, h2, h3').map((_: number, elem: any) => $(elem).text()).get();
  const questionHeadings = headings.filter((h: string) => 
    /^(was|wie|wann|wo|warum|welche|wer|können|sollte|ist)/i.test(h.trim()) ||
    /\?$/.test(h.trim())
  );
  
  if (questionHeadings.length > 0) {
    score += 15;
    details.push(`✓ ${questionHeadings.length} frage-basierte Überschriften gefunden`);
  } else {
    recommendations.push('Verwenden Sie Fragen als Überschriften (z.B. "Wie funktioniert X?")');
  }
  
  // Check for lists (ul, ol)
  const lists = $('ul, ol').length;
  if (lists >= 3) {
    score += 15;
    details.push(`✓ ${lists} Listen gefunden (AI-freundlich)`);
  } else if (lists > 0) {
    score += 8;
    details.push(`${lists} Listen gefunden`);
    recommendations.push('Verwenden Sie mehr Listen für strukturierte Information');
  } else {
    recommendations.push('Fügen Sie Listen (Bullet Points) hinzu');
  }
  
  // Check for tables
  const tables = $('table').length;
  if (tables > 0) {
    score += 10;
    details.push(`✓ ${tables} Tabellen gefunden (gut für strukturierte Daten)`);
  }
  
  // Check paragraph structure
  const paragraphs = $('p').get();
  let shortParasCount = 0;
  paragraphs.forEach((p: any) => {
    const text = $(p).text().trim();
    if (text.length > 0 && text.length <= 300) {
      shortParasCount++;
    }
  });
  
  if (paragraphs.length > 0) {
    const shortRatio = shortParasCount / paragraphs.length;
    if (shortRatio >= 0.7) {
      score += 15;
      details.push('✓ Gute Absatzstruktur (überwiegend kurze, prägnante Absätze)');
    } else if (shortRatio >= 0.4) {
      score += 8;
      details.push('Absatzstruktur okay');
      recommendations.push('Verkürzen Sie lange Absätze für bessere AI-Lesbarkeit');
    } else {
      recommendations.push('Teilen Sie lange Absätze in kürzere Abschnitte');
    }
  }
  
  // Check for summary/introduction
  const firstPara = $('p').first().text();
  if (firstPara.length > 50 && firstPara.length <= 200) {
    score += 10;
    details.push('✓ Gute Einleitung/Zusammenfassung am Anfang');
  } else if (firstPara.length > 200) {
    recommendations.push('Verkürzen Sie die Einleitung auf 100-200 Zeichen');
  } else {
    recommendations.push('Fügen Sie eine klare Zusammenfassung am Anfang hinzu');
  }
  
  // Check for bold/strong text (key points)
  const boldText = $('strong, b').length;
  if (boldText >= 3) {
    score += 10;
    details.push('✓ Wichtige Punkte sind hervorgehoben');
  } else {
    recommendations.push('Heben Sie wichtige Informationen mit <strong> hervor');
  }
  
  return {
    score: Math.min(score, 100),
    details,
    recommendations: recommendations.length > 0 ? recommendations : ['Content-Struktur ist gut optimiert']
  };
}

function analyzeEEATSignals($: any, url: string): { score: number; details: string[]; recommendations: string[] } {
  const details: string[] = [];
  const recommendations: string[] = [];
  let score = 0;
  
  // Check for author information
  const authorMeta = $('meta[name="author"]').attr('content');
  const authorClass = $('.author, .byline, [rel="author"]').length;
  
  if (authorMeta || authorClass > 0) {
    score += 20;
    details.push('✓ Autor-Informationen vorhanden');
  } else {
    recommendations.push('Fügen Sie Autor-Informationen hinzu (Name, Expertise)');
  }
  
  // Check for citations/sources
  const citations = $('cite, .citation, .source').length;
  const externalLinks = $('a[href^="http"]').not(`a[href*="${new URL(url).hostname}"]`).length;
  
  if (citations > 0) {
    score += 15;
    details.push(`✓ ${citations} Quellenangaben gefunden`);
  }
  
  if (externalLinks >= 3) {
    score += 15;
    details.push('✓ Gute Verlinkung zu externen autoritativen Quellen');
  } else if (externalLinks > 0) {
    score += 8;
    recommendations.push('Verlinken Sie zu mehr autoritativen externen Quellen');
  } else {
    recommendations.push('Fügen Sie Links zu vertrauenswürdigen Quellen hinzu');
  }
  
  // Check for About/Impressum page
  const aboutLinks = $('a[href*="about"], a[href*="über"], a[href*="impressum"]').length;
  if (aboutLinks > 0) {
    score += 15;
    details.push('✓ About/Impressum-Link gefunden');
  } else {
    recommendations.push('Fügen Sie einen Link zur "Über uns" oder Impressum-Seite hinzu');
  }
  
  // Check for publication date
  const datePublished = $('meta[property="article:published_time"], time[datetime], .published, .date').length;
  if (datePublished > 0) {
    score += 15;
    details.push('✓ Veröffentlichungsdatum vorhanden');
  } else {
    recommendations.push('Fügen Sie ein Veröffentlichungs-/Aktualisierungsdatum hinzu');
  }
  
  // Check for contact information
  const contactInfo = $('a[href^="mailto:"], a[href^="tel:"], .contact').length;
  if (contactInfo > 0) {
    score += 10;
    details.push('✓ Kontaktinformationen vorhanden');
  } else {
    recommendations.push('Fügen Sie Kontaktinformationen hinzu');
  }
  
  // Check for credentials/expertise indicators
  const credentials = $('.credentials, .expertise, .qualification, .certificate').length;
  if (credentials > 0) {
    score += 10;
    details.push('✓ Qualifikationen/Expertise-Hinweise gefunden');
  }
  
  return {
    score: Math.min(score, 100),
    details: details.length > 0 ? details : ['Keine E-E-A-T Signale gefunden'],
    recommendations: recommendations.length > 0 ? recommendations : ['E-E-A-T Signale sind gut implementiert']
  };
}

function analyzeEntityClarity($: any): { score: number; details: string[]; recommendations: string[] } {
  const details: string[] = [];
  const recommendations: string[] = [];
  let score = 0;
  
  // Check for clear brand/product names in title
  const title = $('title').text();
  const h1 = $('h1').first().text();
  
  if (title.length > 0) {
    score += 20;
    details.push('✓ Klarer Seitentitel vorhanden');
  }
  
  if (h1.length > 0) {
    score += 20;
    details.push('✓ Klare H1-Überschrift vorhanden');
  }
  
  // Check for consistent terminology (brand name appears multiple times)
  const bodyText = $('body').text();
  const words = bodyText.split(/\s+/);
  const wordFreq: Record<string, number> = {};
  
  words.forEach((word: string) => {
    const normalized = word.toLowerCase().replace(/[^a-zäöüß]/g, '');
    if (normalized.length >= 3) {
      wordFreq[normalized] = (wordFreq[normalized] || 0) + 1;
    }
  });
  
  const frequentTerms = Object.entries(wordFreq)
    .filter(([_, count]) => count >= 5)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  
  if (frequentTerms.length >= 3) {
    score += 20;
    details.push('✓ Konsistente Terminologie (wiederkehrende Schlüsselbegriffe)');
  } else {
    recommendations.push('Verwenden Sie konsistente Begriffe für Ihr Produkt/Ihre Marke');
  }
  
  // Check for entity markup (Organization, Person, Product schema)
  const jsonLdScripts = $('script[type="application/ld+json"]');
  let hasEntityMarkup = false;
  
  jsonLdScripts.each((_: number, elem: any) => {
    try {
      const data = JSON.parse($(elem).html() || '{}');
      const type = data['@type'];
      if (['Organization', 'Person', 'Product', 'Brand'].includes(type)) {
        hasEntityMarkup = true;
      }
    } catch (e) {
      // Invalid JSON
    }
  });
  
  if (hasEntityMarkup) {
    score += 20;
    details.push('✓ Entitäten-Markup (Organization/Person/Product) gefunden');
  } else {
    recommendations.push('Fügen Sie Schema.org Markup für Ihre Marke/Organisation hinzu');
  }
  
  // Check for meta description with brand
  const metaDesc = $('meta[name="description"]').attr('content') || '';
  if (metaDesc.length > 50) {
    score += 20;
    details.push('✓ Aussagekräftige Meta-Description vorhanden');
  } else {
    recommendations.push('Optimieren Sie die Meta-Description (min. 120 Zeichen)');
  }
  
  return {
    score: Math.min(score, 100),
    details: details.length > 0 ? details : ['Keine klaren Entitäten erkennbar'],
    recommendations: recommendations.length > 0 ? recommendations : ['Entitäten-Klarheit ist gut']
  };
}

function analyzeAIFormats($: any): { score: number; details: string[]; recommendations: string[] } {
  const details: string[] = [];
  const recommendations: string[] = [];
  let score = 0;
  
  // Check for FAQ section
  const faqElements = $('[itemtype*="FAQPage"], .faq, .faqs, #faq, #faqs').length;
  const dtdd = $('dt, dd').length;
  
  if (faqElements > 0 || dtdd >= 4) {
    score += 30;
    details.push('✓ FAQ-Sektion gefunden (sehr AI-freundlich)');
  } else {
    recommendations.push('Fügen Sie eine FAQ-Sektion mit häufigen Fragen hinzu');
  }
  
  // Check for step-by-step guides
  const olElements = $('ol').length;
  const stepElements = $('.step, [class*="step-"]').length;
  
  if (olElements >= 2 || stepElements >= 3) {
    score += 25;
    details.push('✓ Schritt-für-Schritt-Anleitungen gefunden');
  } else if (olElements === 1) {
    score += 15;
    details.push('Nummerierte Liste gefunden');
    recommendations.push('Erwägen Sie ausführlichere Schritt-für-Schritt-Anleitungen');
  } else {
    recommendations.push('Fügen Sie Schritt-für-Schritt-Anleitungen hinzu (nummerierte Listen)');
  }
  
  // Check for definition lists (term explanations)
  const dlElements = $('dl').length;
  if (dlElements > 0) {
    score += 20;
    details.push('✓ Definitions-Listen gefunden (gut für Begriffserklärungen)');
  }
  
  // Check for blockquotes (key insights)
  const blockquotes = $('blockquote').length;
  if (blockquotes > 0) {
    score += 10;
    details.push('✓ Blockquotes für hervorgehobene Insights');
  }
  
  // Check for summary/details (collapsible content)
  const summaryDetails = $('details, summary').length;
  if (summaryDetails > 0) {
    score += 15;
    details.push('✓ Collapsible Content (Details/Summary) gefunden');
  }
  
  return {
    score: Math.min(score, 100),
    details: details.length > 0 ? details : ['Keine AI-spezifischen Formate gefunden'],
    recommendations: recommendations.length > 0 ? recommendations : ['AI-freundliche Formate sind gut implementiert']
  };
}
