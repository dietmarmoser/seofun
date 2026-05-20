
export interface AnalysisSession {
  id: string;
  baseUrl: string;
  createdAt: Date;
  completedAt?: Date;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  totalUrls: number;
  processedUrls: number;
  errorCount: number;
}

export interface AnalyzedUrl {
  id: string;
  url: string;
  title?: string;
  statusCode?: number;
  error?: string;
  analyzedAt: Date;
  metaProperties: MetaProperty[];
  headerTags: HeaderTag[];
  seoMetrics?: SeoMetrics;
  keywords?: KeywordData[];
  geoMetrics?: GEOMetrics;
}

export interface MetaProperty {
  id: string;
  name: string;
  content: string;
  property?: string;
}

export interface HeaderTag {
  id: string;
  tag: string;
  content: string;
  order: number;
}

export interface SeoMetrics {
  id: string;
  urlId: string;
  seoScore: number;
  titleLength?: number;
  descriptionLength?: number;
  h1Count: number;
  wordCount: number;
  keywordDensity: number;
  internalLinks: number;
  externalLinks: number;
  brokenLinks: number;
  totalImages: number;
  imagesWithoutAlt: number;
  hasCanonical: boolean;
  canonicalUrl?: string;
  hasRobotsMeta: boolean;
  robotsContent?: string;
  hasOpenGraph: boolean;
  openGraphScore: number;
  hasTwitterCard: boolean;
  twitterCardScore: number;
  hasSchemaMarkup: boolean;
  schemaTypes: string[];
  issues: string[];
  recommendations: string[];
  createdAt: Date;
}

export interface AnalysisResult {
  session: AnalysisSession;
  urls: AnalyzedUrl[];
}

export interface SitemapUrl {
  url: string;
  lastmod?: string;
  changefreq?: string;
  priority?: string;
}

export interface KeywordData {
  id: string;
  keyword: string;
  avgMonthlySearches: number;
  competition?: string;
  competitionIndex: number;
  lowTopPageBid?: number;
  highTopPageBid?: number;
  source: string;
  createdAt: Date;
}

export interface GEOMetrics {
  id: string;
  overallScore: number;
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
  createdAt: Date;
}
