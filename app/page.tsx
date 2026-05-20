
import { Search, Target, Zap, BarChart3, Sparkles, Shield, CheckCircle, Heart } from 'lucide-react'
import { UrlAnalyzer } from '@/components/url-analyzer'
import { BackgroundAnimation } from '@/components/background-animation'
import { UserMenu } from '@/components/user-menu'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import Link from 'next/link'

export default function HomePage() {
  // Schema.org JSON-LD structured data
  const schemaOrgWebsite = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    'name': 'SEO Analyzer',
    'url': 'https://seo-analyze.abacusai.app',
    'description': 'Kostenloser SEO Analyzer zur Optimierung Ihrer Website für Google, ChatGPT und KI-Suchmaschinen',
    'applicationCategory': 'BusinessApplication',
    'offers': {
      '@type': 'Offer',
      'price': '0',
      'priceCurrency': 'EUR',
    },
    'aggregateRating': {
      '@type': 'AggregateRating',
      'ratingValue': '4.8',
      'ratingCount': '250',
    },
  }

  const schemaOrgFAQ = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': [
      {
        '@type': 'Question',
        'name': 'Was ist der SEO Analyzer?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Der SEO Analyzer ist ein kostenloses Tool zur umfassenden SEO-Analyse Ihrer Website. Es prüft technische SEO-Faktoren, Meta-Tags, Überschriften-Struktur, Performance und bewertet Ihre Website nach GEO-Kriterien (Generative Engine Optimization) für KI-Suchmaschinen wie ChatGPT.',
        },
      },
      {
        '@type': 'Question',
        'name': 'Was ist GEO (Generative Engine Optimization)?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'GEO steht für Generative Engine Optimization und beschreibt die Optimierung von Inhalten für KI-basierte Suchmaschinen wie ChatGPT, Perplexity oder Google Gemini. GEO berücksichtigt strukturierte Daten, Content-Struktur, E-E-A-T-Signale, Entity Clarity und KI-freundliche Formate.',
        },
      },
      {
        '@type': 'Question',
        'name': 'Ist der SEO Analyzer wirklich kostenlos?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Ja, der SEO Analyzer ist 100% kostenlos und ohne Anmeldung nutzbar. Sie können beliebig viele Analysen durchführen. Für erweiterte Funktionen wie Analyse-Historie können Sie sich optional registrieren.',
        },
      },
      {
        '@type': 'Question',
        'name': 'Welche SEO-Faktoren werden analysiert?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Der SEO Analyzer prüft: Meta-Tags (Title, Description), Überschriften-Struktur (H1-H6), technische Performance, mobile Optimierung, strukturierte Daten, Keyword-Analyse, GEO-Score, interne und externe Links sowie Content-Qualität.',
        },
      },
      {
        '@type': 'Question',
        'name': 'Wie funktioniert die Keyword-Analyse?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Die Keyword-Analyse extrahiert wichtige Keywords aus Ihrer Seite und bewertet deren Relevanz. Mit Google Ads API-Integration erhalten Sie zusätzlich Suchvolumen und Wettbewerbsdaten für Ihre Keywords.',
        },
      },
    ],
  }

  return (
    <>
      {/* Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaOrgWebsite) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaOrgFAQ) }}
      />

      <BackgroundAnimation />
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        {/* Header */}
        <header className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-b border-gray-200 dark:border-gray-800">
          <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4" aria-label="Main navigation">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gradient-to-br from-blue-500 to-green-500 rounded-xl shadow-lg">
                  <Search className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">
                    SEO Analyzer
                  </h1>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Ein Service von{' '}
                    <a 
                      href="https://www.sellerfun.eu" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
                    >
                      Sellerfun
                    </a>
                  </p>
                </div>
              </div>
              <UserMenu />
            </div>
          </nav>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Hero Section */}
          <section className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
              Kostenloser <span className="text-blue-600">SEO Analyzer</span> für bessere Rankings
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto mb-6">
              Analysieren Sie Ihre Website für <strong>Google, ChatGPT & KI-Suchmaschinen</strong>. 
              Erhalten Sie detaillierte Insights zu <em>technischer SEO</em>, <em>GEO-Score</em> und <em>Keyword-Optimierung</em> – 
              <mark className="bg-yellow-200 dark:bg-yellow-900 px-1">100% kostenlos & ohne Anmeldung!</mark>
            </p>
          </section>

          {/* URL Analyzer Component */}
          <section aria-label="SEO Analyse Tool">
            <UrlAnalyzer />
          </section>

          {/* Features Section */}
          <section className="mt-20 mb-16" aria-labelledby="features-heading">
            <h2 id="features-heading" className="text-3xl font-bold text-center mb-12 text-gray-900 dark:text-white">
              Warum unser SEO Analyzer?
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <Target className="h-10 w-10 text-blue-600 mb-2" />
                  <CardTitle>Technische SEO-Prüfung</CardTitle>
                  <CardDescription>
                    Umfassende Analyse von Meta-Tags, Überschriften, Performance und mobilfreundlichem Design
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <Sparkles className="h-10 w-10 text-purple-600 mb-2" />
                  <CardTitle>GEO-Score für KI</CardTitle>
                  <CardDescription>
                    Optimierung für ChatGPT, Perplexity & KI-Suchmaschinen mit strukturierten Daten und E-E-A-T
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <BarChart3 className="h-10 w-10 text-green-600 mb-2" />
                  <CardTitle>Keyword-Analyse</CardTitle>
                  <CardDescription>
                    Detaillierte Keyword-Insights mit Suchvolumen und Wettbewerbsdaten (Google Ads API)
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <Zap className="h-10 w-10 text-yellow-600 mb-2" />
                  <CardTitle>Blitzschnell</CardTitle>
                  <CardDescription>
                    Erste Ergebnisse in Sekunden, vollständige Analyse mit Email-Benachrichtigung
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <Shield className="h-10 w-10 text-red-600 mb-2" />
                  <CardTitle>100% Kostenlos</CardTitle>
                  <CardDescription>
                    Keine versteckten Kosten, keine Abo-Fallen, keine Anmeldung erforderlich
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CheckCircle className="h-10 w-10 text-teal-600 mb-2" />
                  <CardTitle>Export & Historie</CardTitle>
                  <CardDescription>
                    CSV-Export Ihrer Ergebnisse, Analyse-Historie für registrierte Nutzer
                  </CardDescription>
                </CardHeader>
              </Card>
            </div>
          </section>

          {/* FAQ Section */}
          <section className="mt-20 mb-16 max-w-4xl mx-auto" aria-labelledby="faq-heading">
            <h2 id="faq-heading" className="text-3xl font-bold text-center mb-8 text-gray-900 dark:text-white">
              Häufig gestellte Fragen (FAQ)
            </h2>
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="item-1">
                <AccordionTrigger className="text-left">
                  <h3 className="font-semibold">Was ist der SEO Analyzer?</h3>
                </AccordionTrigger>
                <AccordionContent>
                  <p className="text-muted-foreground">
                    Der SEO Analyzer ist ein <strong>kostenloses Tool zur umfassenden SEO-Analyse</strong> Ihrer Website. 
                    Es prüft technische SEO-Faktoren, Meta-Tags, Überschriften-Struktur, Performance und bewertet Ihre 
                    Website nach <strong>GEO-Kriterien (Generative Engine Optimization)</strong> für KI-Suchmaschinen wie ChatGPT.
                  </p>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-2">
                <AccordionTrigger className="text-left">
                  <h3 className="font-semibold">Was ist GEO (Generative Engine Optimization)?</h3>
                </AccordionTrigger>
                <AccordionContent>
                  <p className="text-muted-foreground">
                    GEO steht für <strong>Generative Engine Optimization</strong> und beschreibt die Optimierung von Inhalten 
                    für <em>KI-basierte Suchmaschinen</em> wie ChatGPT, Perplexity oder Google Gemini. GEO berücksichtigt:
                  </p>
                  <ul className="list-disc list-inside mt-2 text-muted-foreground space-y-1">
                    <li>Strukturierte Daten (Schema.org, JSON-LD)</li>
                    <li>Content-Struktur (Listen, Tabellen, FAQs)</li>
                    <li>E-E-A-T-Signale (Expertise, Experience, Authority, Trust)</li>
                    <li>Entity Clarity (klare Terminologie, Kontext)</li>
                    <li>KI-freundliche Formate (How-To, Step-by-Step)</li>
                  </ul>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-3">
                <AccordionTrigger className="text-left">
                  <h3 className="font-semibold">Ist der SEO Analyzer wirklich kostenlos?</h3>
                </AccordionTrigger>
                <AccordionContent>
                  <p className="text-muted-foreground">
                    Ja, der SEO Analyzer ist <strong>100% kostenlos und ohne Anmeldung nutzbar</strong>. Sie können beliebig 
                    viele Analysen durchführen. Für erweiterte Funktionen wie Analyse-Historie können Sie sich optional 
                    registrieren. Wir finanzieren uns über freiwillige „Pay What You Want" Beiträge.
                  </p>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-4">
                <AccordionTrigger className="text-left">
                  <h3 className="font-semibold">Welche SEO-Faktoren werden analysiert?</h3>
                </AccordionTrigger>
                <AccordionContent>
                  <p className="text-muted-foreground mb-2">
                    Der SEO Analyzer prüft folgende Faktoren:
                  </p>
                  <ul className="list-disc list-inside text-muted-foreground space-y-1">
                    <li><strong>Meta-Tags:</strong> Title, Description, Keywords</li>
                    <li><strong>Überschriften:</strong> H1-H6 Struktur und Hierarchie</li>
                    <li><strong>Technische Performance:</strong> Ladezeit, mobile Optimierung</li>
                    <li><strong>Strukturierte Daten:</strong> Schema.org, JSON-LD, Microdata</li>
                    <li><strong>Keyword-Analyse:</strong> Suchvolumen, Wettbewerb</li>
                    <li><strong>GEO-Score:</strong> Optimierung für KI-Suchmaschinen</li>
                    <li><strong>Links:</strong> Interne und externe Verlinkung</li>
                    <li><strong>Content-Qualität:</strong> Lesbarkeit, Struktur, E-E-A-T</li>
                  </ul>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-5">
                <AccordionTrigger className="text-left">
                  <h3 className="font-semibold">Wie funktioniert die Keyword-Analyse?</h3>
                </AccordionTrigger>
                <AccordionContent>
                  <p className="text-muted-foreground">
                    Die Keyword-Analyse <strong>extrahiert wichtige Keywords</strong> aus Ihrer Seite und bewertet deren Relevanz. 
                    Mit <em>Google Ads API-Integration</em> erhalten Sie zusätzlich <strong>Suchvolumen und Wettbewerbsdaten</strong> 
                    für Ihre Keywords. Dies hilft Ihnen, die wichtigsten Begriffe für Ihre SEO-Strategie zu identifizieren.
                  </p>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-6">
                <AccordionTrigger className="text-left">
                  <h3 className="font-semibold">Kann ich meine Analyse-Ergebnisse exportieren?</h3>
                </AccordionTrigger>
                <AccordionContent>
                  <p className="text-muted-foreground">
                    Ja! Sie können Ihre Analyse-Ergebnisse als <strong>CSV-Datei exportieren</strong>. Registrierte Nutzer 
                    haben zusätzlich Zugriff auf eine <em>Analyse-Historie</em> im persönlichen Dashboard, wo alle 
                    vergangenen Analysen gespeichert und jederzeit abrufbar sind.
                  </p>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </section>
        </main>

        {/* Footer */}
        <footer className="bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 mt-20" role="contentinfo">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="grid md:grid-cols-3 gap-8 mb-8">
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3">SEO Analyzer</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Kostenlose SEO-Analyse für bessere Rankings in Google, ChatGPT und KI-Suchmaschinen.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Rechtliches</h3>
                <nav className="space-y-2 text-sm" aria-label="Footer navigation">
                  <Link href="/impressum" className="block text-gray-600 dark:text-gray-400 hover:text-blue-600">
                    Impressum
                  </Link>
                  <Link href="/datenschutz" className="block text-gray-600 dark:text-gray-400 hover:text-blue-600">
                    Datenschutz
                  </Link>
                  <Link href="/agb" className="block text-gray-600 dark:text-gray-400 hover:text-blue-600">
                    AGB
                  </Link>
                </nav>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Support</h3>
                <nav className="space-y-2 text-sm" aria-label="Support navigation">
                  <p className="text-gray-600 dark:text-gray-400">
                    Fragen oder Feedback? Kontaktieren Sie uns über die Impressum-Seite.
                  </p>
                  <Link 
                    href="/payment" 
                    className="inline-flex items-center gap-2 text-pink-600 dark:text-pink-400 hover:text-pink-700 dark:hover:text-pink-300 font-semibold"
                  >
                    <Heart className="h-4 w-4" />
                    Unterstützen (PWYW)
                  </Link>
                </nav>
              </div>
            </div>
            <div className="text-center text-sm text-gray-600 dark:text-gray-400 pt-6 border-t border-gray-200 dark:border-gray-800">
              <p>&copy; {new Date().getFullYear()} SEO Analyzer. Alle Rechte vorbehalten.</p>
              <p className="mt-2">
                Ein Service von{' '}
                <a 
                  href="https://www.sellerfun.eu" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
                >
                  Sellerfun
                </a>
              </p>
            </div>
          </div>
        </footer>
      </div>
    </>
  )
}
