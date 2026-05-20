
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { ThemeProvider } from '@/components/theme-provider'
import { AuthProvider } from '@/components/auth-provider'
import { Toaster } from '@/components/ui/toaster'
import { CookieConsent } from '@/components/cookie-consent'
import { PayWhatYouWant } from '@/components/pay-what-you-want'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'SEO Analyzer - Kostenlose SEO & GEO Analyse für bessere Rankings',
  description: 'Professionelle SEO-Analyse für bessere Rankings in Google, ChatGPT & KI-Suchmaschinen. ✓ Technische SEO ✓ GEO-Score ✓ Keyword-Analyse ✓ Kostenlos & ohne Anmeldung!',
  keywords: ['SEO Analyzer', 'SEO Check', 'SEO Test', 'Website Analyse', 'GEO', 'Generative Engine Optimization', 'ChatGPT SEO', 'KI-Optimierung', 'kostenlose SEO Tools'],
  authors: [{ name: 'SEO Analyzer Team' }],
  creator: 'SEO Analyzer',
  publisher: 'SEO Analyzer',
  manifest: '/manifest.json',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
    apple: '/favicon.svg',
  },
  openGraph: {
    type: 'website',
    locale: 'de_DE',
    url: 'https://seo-analyze.abacusai.app',
    siteName: 'SEO Analyzer',
    title: 'SEO Analyzer - Kostenlose SEO & GEO Analyse',
    description: 'Professionelle SEO-Analyse für bessere Rankings in Google, ChatGPT & KI-Suchmaschinen. Kostenlos & ohne Anmeldung!',
    images: [
      {
        url: 'https://lh3.googleusercontent.com/D2qfdSrZ_qDjVhvsmskUmveCXW7h7injPf-cOq8kybKIftQk3uof5nArG0jhNZKxHxVhV300MnvGY5-Z0cZSNnei4lw=s1280-w1280-h800',
        width: 1200,
        height: 630,
        alt: 'SEO Analyzer - Kostenlose Website-Analyse',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SEO Analyzer - Kostenlose SEO & GEO Analyse',
    description: 'Professionelle SEO-Analyse für bessere Rankings. ✓ Technische SEO ✓ GEO-Score ✓ Keyword-Analyse',
    images: ['https://seo-analyze.abacusai.app/og-image.png'],
    creator: '@seoanalyzer',
  },
  alternates: {
    canonical: 'https://seo-analyze.abacusai.app',
  },
  verification: {
    google: 'your-google-verification-code',
    // yandex: 'your-yandex-verification-code',
    // bing: 'your-bing-verification-code',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="de" suppressHydrationWarning>
      <body className={inter.className}>
        <AuthProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            {children}
            <CookieConsent />
            <PayWhatYouWant />
            <Toaster />
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  )
}