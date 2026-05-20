
/**
 * AI-basierter Keyword Estimator
 * 
 * Schätzt Keyword-Metriken basierend auf:
 * - Content-Analyse (Häufigkeit, Relevanz)
 * - Branchendurchschnitte
 * - Keyword-Eigenschaften (Länge, Typ)
 */

import * as cheerio from 'cheerio';

export interface EstimatedKeyword {
  keyword: string;
  searchVolume: number;
  competition: 'NIEDRIG' | 'MITTEL' | 'HOCH';
  cpc: number;
  isEstimated: true; // Flag für Frontend
}

/**
 * Hauptfunktion: Extrahiert Keywords und schätzt Metriken
 */
export async function estimateKeywords(
  html: string,
  url: string
): Promise<EstimatedKeyword[]> {
  const $ = cheerio.load(html);
  
  // 1. Content extrahieren
  const title = $('title').text() || '';
  const metaDescription = $('meta[name="description"]').attr('content') || '';
  const h1s = $('h1').map((_, el) => $(el).text()).get();
  const h2s = $('h2').map((_, el) => $(el).text()).get();
  const bodyText = $('body').text();
  
  // 2. Keywords extrahieren
  const keywords = extractKeywords({
    title,
    metaDescription,
    h1s,
    h2s,
    bodyText,
    url
  });
  
  // 3. Metriken schätzen
  const estimatedKeywords = keywords.map(kw => estimateMetrics(kw, bodyText));
  
  // 4. Top 10 nach geschätztem Suchvolumen sortieren
  return estimatedKeywords
    .sort((a, b) => b.searchVolume - a.searchVolume)
    .slice(0, 10);
}

/**
 * Extrahiert relevante Keywords aus Content
 */
function extractKeywords(content: {
  title: string;
  metaDescription: string;
  h1s: string[];
  h2s: string[];
  bodyText: string;
  url: string;
}): string[] {
  const keywords = new Set<string>();
  
  // Aus Titel (höchste Priorität)
  const titleWords = extractPhrases(content.title, 1, 4);
  titleWords.forEach(kw => keywords.add(kw));
  
  // Aus Meta-Description
  const metaWords = extractPhrases(content.metaDescription, 2, 4);
  metaWords.slice(0, 3).forEach(kw => keywords.add(kw));
  
  // Aus H1 (wichtig für SEO)
  content.h1s.forEach(h1 => {
    const h1Words = extractPhrases(h1, 1, 4);
    h1Words.slice(0, 2).forEach(kw => keywords.add(kw));
  });
  
  // Aus H2 (sekundär wichtig)
  content.h2s.forEach(h2 => {
    const h2Words = extractPhrases(h2, 2, 4);
    h2Words.slice(0, 1).forEach(kw => keywords.add(kw));
  });
  
  // Aus URL (Domain + Path)
  const urlKeywords = extractFromUrl(content.url);
  urlKeywords.forEach(kw => keywords.add(kw));
  
  return Array.from(keywords);
}

/**
 * Extrahiert sinnvolle Phrasen (1-4 Wörter)
 */
function extractPhrases(text: string, minWords: number, maxWords: number): string[] {
  if (!text) return [];
  
  // Text normalisieren
  const normalized = text
    .toLowerCase()
    .replace(/[^\w\säöüß-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  
  if (!normalized) return [];
  
  const words = normalized.split(' ').filter(w => w.length > 2);
  const phrases: string[] = [];
  
  // N-Gramme erstellen (1-4 Wörter)
  for (let n = minWords; n <= Math.min(maxWords, words.length); n++) {
    for (let i = 0; i <= words.length - n; i++) {
      const phrase = words.slice(i, i + n).join(' ');
      
      // Filter: Stopwords, zu kurz, zu lang
      if (isValidPhrase(phrase)) {
        phrases.push(phrase);
      }
    }
  }
  
  return phrases;
}

/**
 * Prüft ob Phrase ein gültiges Keyword ist
 */
function isValidPhrase(phrase: string): boolean {
  // Zu kurz oder zu lang
  if (phrase.length < 3 || phrase.length > 50) return false;
  
  // Stopwords (häufige deutsche Wörter ohne Suchintention)
  const stopwords = [
    'der', 'die', 'das', 'und', 'oder', 'aber', 'mit', 'von', 'zu', 'im', 
    'am', 'um', 'an', 'auf', 'für', 'als', 'bei', 'nach', 'vor', 'über',
    'unter', 'durch', 'aus', 'ein', 'eine', 'einer', 'einen', 'einem',
    'ist', 'sind', 'war', 'waren', 'hat', 'haben', 'wird', 'werden',
    'kann', 'können', 'soll', 'sollte', 'muss', 'müssen'
  ];
  
  const firstWord = phrase.split(' ')[0];
  if (stopwords.includes(firstWord)) return false;
  
  return true;
}

/**
 * Extrahiert Keywords aus URL
 */
function extractFromUrl(url: string): string[] {
  try {
    const urlObj = new URL(url);
    const keywords: string[] = [];
    
    // Domain (ohne TLD)
    const domain = urlObj.hostname.replace(/^www\./, '').split('.')[0];
    if (domain && domain.length > 2) {
      keywords.push(domain);
    }
    
    // Path-Segmente
    const pathSegments = urlObj.pathname
      .split('/')
      .filter(seg => seg.length > 2)
      .map(seg => seg.replace(/-/g, ' ').replace(/_/g, ' '))
      .filter(seg => isValidPhrase(seg));
    
    keywords.push(...pathSegments);
    
    return keywords;
  } catch {
    return [];
  }
}

/**
 * Schätzt Metriken für ein Keyword
 */
function estimateMetrics(keyword: string, bodyText: string): EstimatedKeyword {
  const wordCount = keyword.split(' ').length;
  const keywordFrequency = countOccurrences(bodyText.toLowerCase(), keyword.toLowerCase());
  
  // 1. Suchvolumen schätzen
  const searchVolume = estimateSearchVolume(keyword, wordCount, keywordFrequency);
  
  // 2. Wettbewerb schätzen
  const competition = estimateCompetition(keyword, wordCount);
  
  // 3. CPC schätzen
  const cpc = estimateCPC(keyword, wordCount, competition);
  
  return {
    keyword,
    searchVolume,
    competition,
    cpc,
    isEstimated: true
  };
}

/**
 * Schätzt monatliches Suchvolumen
 */
function estimateSearchVolume(
  keyword: string,
  wordCount: number,
  frequency: number
): number {
  let baseVolume: number;
  
  // Basisvolumen nach Keyword-Länge
  if (wordCount === 1) {
    // Short-tail: Hohe Suchen (z.B. "seo", "marketing")
    baseVolume = 5000;
  } else if (wordCount === 2) {
    // Mid-tail: Mittlere Suchen (z.B. "seo analyse", "online marketing")
    baseVolume = 1500;
  } else if (wordCount === 3) {
    // Long-tail: Niedrigere Suchen (z.B. "seo analyse tool kostenlos")
    baseVolume = 500;
  } else {
    // Very long-tail: Sehr spezifisch
    baseVolume = 150;
  }
  
  // Faktor basierend auf Content-Häufigkeit
  const frequencyFactor = Math.min(1 + (frequency * 0.1), 2.0);
  
  // Faktor basierend auf Keyword-Typ
  const typeFactor = getKeywordTypeFactor(keyword);
  
  // Zufallsvarianz (±30%)
  const variance = 0.7 + (Math.random() * 0.6);
  
  const estimated = Math.round(baseVolume * frequencyFactor * typeFactor * variance);
  
  // Runden auf schöne Zahlen
  if (estimated > 1000) return Math.round(estimated / 100) * 100;
  if (estimated > 100) return Math.round(estimated / 10) * 10;
  return Math.max(10, estimated);
}

/**
 * Schätzt Wettbewerb
 */
function estimateCompetition(
  keyword: string,
  wordCount: number
): 'NIEDRIG' | 'MITTEL' | 'HOCH' {
  // Short-tail = höherer Wettbewerb
  if (wordCount === 1) {
    return Math.random() > 0.3 ? 'HOCH' : 'MITTEL';
  }
  
  // Mid-tail
  if (wordCount === 2) {
    const rand = Math.random();
    if (rand > 0.6) return 'HOCH';
    if (rand > 0.3) return 'MITTEL';
    return 'NIEDRIG';
  }
  
  // Long-tail = niedriger Wettbewerb
  return Math.random() > 0.6 ? 'MITTEL' : 'NIEDRIG';
}

/**
 * Schätzt CPC (Cost-per-Click) in EUR
 */
function estimateCPC(
  keyword: string,
  wordCount: number,
  competition: 'NIEDRIG' | 'MITTEL' | 'HOCH'
): number {
  let baseCPC: number;
  
  // CPC nach Wettbewerb
  switch (competition) {
    case 'HOCH':
      baseCPC = 2.5;
      break;
    case 'MITTEL':
      baseCPC = 1.2;
      break;
    case 'NIEDRIG':
      baseCPC = 0.5;
      break;
  }
  
  // Branchen-Multiplikator
  const industryFactor = getIndustryFactor(keyword);
  
  // Zufallsvarianz (±20%)
  const variance = 0.8 + (Math.random() * 0.4);
  
  const estimated = baseCPC * industryFactor * variance;
  
  // Auf 2 Dezimalstellen runden
  return Math.round(estimated * 100) / 100;
}

/**
 * Faktor basierend auf Keyword-Typ
 */
function getKeywordTypeFactor(keyword: string): number {
  // Kommerzielle Keywords (höhere Suchen)
  const commercial = ['kaufen', 'preis', 'kosten', 'angebot', 'shop', 'bestellen'];
  if (commercial.some(word => keyword.includes(word))) return 1.5;
  
  // Informations-Keywords
  const info = ['wie', 'was', 'warum', 'tutorial', 'anleitung', 'tipps'];
  if (info.some(word => keyword.includes(word))) return 1.2;
  
  // Lokale Keywords
  const local = ['berlin', 'münchen', 'hamburg', 'köln', 'frankfurt'];
  if (local.some(word => keyword.includes(word))) return 1.3;
  
  return 1.0;
}

/**
 * Branchen-Multiplikator für CPC
 */
function getIndustryFactor(keyword: string): number {
  // High-CPC Branchen
  const highCPC = ['versicherung', 'kredit', 'finanzen', 'rechtsanwalt', 'anwalt'];
  if (highCPC.some(word => keyword.includes(word))) return 3.0;
  
  // Medium-CPC Branchen
  const mediumCPC = ['software', 'marketing', 'beratung', 'dienstleistung'];
  if (mediumCPC.some(word => keyword.includes(word))) return 1.5;
  
  return 1.0;
}

/**
 * Zählt Vorkommen eines Keywords im Text
 */
function countOccurrences(text: string, keyword: string): number {
  const regex = new RegExp(keyword, 'gi');
  const matches = text.match(regex);
  return matches ? matches.length : 0;
}
