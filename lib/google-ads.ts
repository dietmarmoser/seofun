
import { GoogleAdsApi, enums } from 'google-ads-api';

interface GoogleAdsConfig {
  developer_token: string;
  client_id: string;
  client_secret: string;
  refresh_token: string;
  customer_id: string;
}

interface KeywordIdea {
  keyword: string;
  avgMonthlySearches: number;
  competition: string;
  competitionIndex: number;
  lowTopPageBid?: number;
  highTopPageBid?: number;
}

// Load Google Ads credentials from environment variables
function loadGoogleAdsConfig(): GoogleAdsConfig | null {
  try {
    // Load from environment variables
    const config = {
      developer_token: process.env.GOOGLE_ADS_DEVELOPER_TOKEN || '',
      client_id: process.env.GOOGLE_ADS_CLIENT_ID || '',
      client_secret: process.env.GOOGLE_ADS_CLIENT_SECRET || '',
      refresh_token: process.env.GOOGLE_ADS_REFRESH_TOKEN || '',
      customer_id: process.env.GOOGLE_ADS_CUSTOMER_ID || '',
    };
    
    // Check if at least some config exists
    if (config.developer_token && config.client_id) {
      return config;
    }
    
    console.error('Google Ads API credentials not found in environment variables');
    return null;
  } catch (error) {
    console.error('Error loading Google Ads config:', error);
    return null;
  }
}

// Initialize Google Ads API client
function initGoogleAdsClient(config: GoogleAdsConfig) {
  return new GoogleAdsApi({
    client_id: config.client_id,
    client_secret: config.client_secret,
    developer_token: config.developer_token,
  });
}

// Get keyword ideas for a list of keywords
export async function getKeywordIdeas(keywords: string[]): Promise<Map<string, KeywordIdea>> {
  const config = loadGoogleAdsConfig();
  
  if (!config) {
    throw new Error('Google Ads API not configured');
  }

  const client = initGoogleAdsClient(config);
  const customer = client.Customer({
    customer_id: config.customer_id,
    refresh_token: config.refresh_token,
  });

  const keywordMap = new Map<string, KeywordIdea>();

  try {
    // Generate keyword ideas
    // Default: German language (de) and Germany location (DE)
    const response = await customer.keywordPlanIdeas.generateKeywordIdeas({
      customer_id: config.customer_id,
      language: 'languageConstants/1001', // German (1001), English (1000)
      geo_target_constants: ['geoTargetConstants/2276'], // Germany (2276), US (2840)
      keyword_plan_network: enums.KeywordPlanNetwork.GOOGLE_SEARCH,
      keyword_seed: {
        keywords: keywords.slice(0, 10), // API limit: max 10 keywords per request
      },
      include_adult_keywords: false,
    } as any);

    if (response && Array.isArray(response)) {
      response.forEach((idea: any) => {
        const keywordText = idea.text?.toLowerCase() || '';
        const metrics = idea.keyword_idea_metrics;

        if (keywordText && metrics) {
          keywordMap.set(keywordText, {
            keyword: keywordText,
            avgMonthlySearches: Number(metrics.avg_monthly_searches) || 0,
            competition: metrics.competition || 'UNKNOWN',
            competitionIndex: Number(metrics.competition_index) || 0,
            lowTopPageBid: metrics.low_top_of_page_bid_micros 
              ? Number(metrics.low_top_of_page_bid_micros) / 1000000 
              : undefined,
            highTopPageBid: metrics.high_top_of_page_bid_micros 
              ? Number(metrics.high_top_of_page_bid_micros) / 1000000 
              : undefined,
          });
        }
      });
    }
  } catch (error: any) {
    console.error('Error fetching keyword ideas:', error);
    
    // Enhanced error handling
    if (error.message?.includes('invalid_grant')) {
      console.error('\n⚠️  Google Ads Refresh Token abgelaufen!');
      console.error('Bitte erneuern Sie den Refresh Token über: https://developers.google.com/oauthplayground\n');
    }
    
    // Log more details about the error
    if (error.response) {
      console.error('API Response Error:', error.response.data);
    }
    throw new Error(`Failed to fetch keyword data: ${error.message}`);
  }

  return keywordMap;
}

// Utility function to add timeout to async operations
function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => 
      setTimeout(() => reject(new Error(`Operation timed out after ${timeoutMs}ms`)), timeoutMs)
    )
  ]);
}

// Get keyword metrics for specific keywords
export async function getKeywordMetrics(keywords: string[]): Promise<Map<string, KeywordIdea>> {
  if (keywords.length === 0) {
    return new Map();
  }

  // Wrap entire function in try-catch to prevent any errors from breaking the app
  try {
    // Check if API credentials are configured
    const config = loadGoogleAdsConfig();
    if (!config) {
      console.warn('Google Ads API credentials not configured. Skipping keyword metrics.');
      return new Map();
    }

    // Process keywords in batches of 10 (API limit)
    const results = new Map<string, KeywordIdea>();
    const batches = [];
    
    for (let i = 0; i < keywords.length; i += 10) {
      batches.push(keywords.slice(i, i + 10));
    }

    for (const batch of batches) {
      try {
        // Add 10 second timeout per batch
        const batchResults = await withTimeout(
          getKeywordIdeas(batch),
          10000
        );
        
        batchResults.forEach((value, key) => {
          results.set(key, value);
        });
        
        // Add a small delay between batches to avoid rate limiting
        if (batches.length > 1) {
          await new Promise(resolve => setTimeout(resolve, 500));
        }
      } catch (error) {
        console.error('Error processing batch:', error);
        // Continue with next batch even if one fails
      }
    }

    return results;
  } catch (error) {
    // Silently catch all errors and return empty results
    // This ensures the main SEO analysis continues even if Google Ads API fails
    console.warn('Google Ads API unavailable. Keyword metrics will not be available:', error instanceof Error ? error.message : 'Unknown error');
    return new Map();
  }
}

/**
 * Prüft ob alle Google Ads API Credentials konfiguriert sind
 * @returns true wenn alle Credentials vorhanden sind
 */
export function isGoogleAdsConfigured(): boolean {
  return !!(
    process.env.GOOGLE_ADS_CLIENT_ID &&
    process.env.GOOGLE_ADS_CLIENT_SECRET &&
    process.env.GOOGLE_ADS_REFRESH_TOKEN &&
    process.env.GOOGLE_ADS_DEVELOPER_TOKEN &&
    process.env.GOOGLE_ADS_CUSTOMER_ID
  );
}

/**
 * Holt Keyword-Metriken mit AI-Fallback
 * 
 * 1. Versucht Google Ads API zu verwenden
 * 2. Bei Fehler: Verwendet AI-basierte Schätzungen
 * 
 * @param keywords - Liste der Keywords zum Analysieren
 * @param html - HTML-Content für AI-Schätzungen
 * @param url - URL für Kontext
 * @returns Array von Keyword-Metriken
 */
export async function getKeywordMetricsWithFallback(
  keywords: string[],
  html: string,
  url: string
): Promise<Array<{
  keyword: string;
  searchVolume: number;
  competition: string;
  cpc: number;
  isEstimated: boolean;
}>> {
  // 1. Versuche Google Ads API
  try {
    if (isGoogleAdsConfigured()) {
      console.log('🔍 Trying Google Ads API for keyword data...');
      const googleResults = await getKeywordMetrics(keywords);
      
      if (googleResults.size > 0) {
        console.log('✅ Got real Google Ads data!');
        return Array.from(googleResults.entries()).map(([keyword, data]) => ({
          keyword,
          searchVolume: data.avgMonthlySearches,
          competition: data.competition,
          cpc: data.lowTopPageBid || 0,
          isEstimated: false
        }));
      }
    }
  } catch (error) {
    console.warn('Google Ads API failed, using AI estimates:', error);
  }
  
  // 2. Fallback: AI-basierte Schätzungen
  console.log('🤖 Using AI-based keyword estimates');
  const { estimateKeywords } = await import('./keyword-estimator');
  const estimates = await estimateKeywords(html, url);
  
  return estimates.map(est => ({
    keyword: est.keyword,
    searchVolume: est.searchVolume,
    competition: est.competition,
    cpc: est.cpc,
    isEstimated: true
  }));
}
