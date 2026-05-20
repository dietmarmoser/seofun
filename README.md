# 🔍 SEO Analyzer

**Kostenloser SEO & GEO Analyzer für bessere Rankings**

> Analysieren Sie Ihre Website für Google, ChatGPT & KI-Suchmaschinen. Erhalten Sie detaillierte Insights zu technischer SEO, GEO-Score und Keyword-Optimierung – 100% kostenlos.

🌐 **Live:** [seo.sellerfun.eu](https://seo.sellerfun.eu)

---

## ✨ Features

### 📊 SEO-Analyse (Score 0–100)
- **Meta-Tags**: Title, Description, Open Graph, Twitter Cards
- **Überschriften-Struktur**: H1–H6 Hierarchie und Optimierung
- **Keyword-Analyse**: Keyword-Dichte, Suchvolumen (Google Ads API)
- **Link-Analyse**: Interne & externe Links, Broken Links
- **Bild-Optimierung**: Alt-Texte, Dateigröße, Formate
- **Technisches SEO**: Ladezeit, Mobile-Friendliness, Structured Data

### 🤖 GEO-Analyse (Generative Engine Optimization)
Optimierung für AI-Suchmaschinen wie ChatGPT, Perplexity und Gemini:
- **Structured Data**: JSON-LD, Schema.org, Microdata
- **Content-Struktur**: Listen, Tabellen, FAQ-Formate
- **E-E-A-T Signale**: Expertise, Experience, Authority, Trust
- **Entity Clarity**: Klare Entitäten und Terminologie
- **AI-Formate**: How-To, FAQ, Definition Lists

### 🔑 Keyword-Insights
- Integration mit Google Ads API
- Suchvolumen, Wettbewerb & CPC-Daten
- Keyword-Vorschläge und Optimierungstipps

### 📧 E-Mail-Benachrichtigungen
- Automatische Benachrichtigung bei Analyse-Abschluss
- PDF-Report als Anhang
- Detaillierte Ergebnisübersicht

### 📄 PDF-Reports
- Professionelle PDF-Zusammenfassungen
- Alle SEO- und GEO-Scores
- Überschriften-Struktur und Empfehlungen
- Export als CSV oder PDF

### 💳 Stripe-Integration (Pay What You Want)
- Freiwillige Unterstützung via Stripe Checkout
- Voreingestellte Beträge oder eigener Betrag
- Sichere Zahlungsabwicklung

---

## 🏗️ Architektur

```
┌─────────────────────────────────────────────┐
│                  Frontend                    │
│  Next.js 14 · React · Tailwind CSS          │
│  ShadCN UI · Framer Motion                  │
├─────────────────────────────────────────────┤
│                  Backend                     │
│  Next.js API Routes · Prisma ORM            │
│  Cheerio (HTML-Parsing) · fast-xml-parser   │
├─────────────────────────────────────────────┤
│                 Services                     │
│  Google Ads API · Resend (E-Mail)           │
│  Stripe · NextAuth.js                       │
├─────────────────────────────────────────────┤
│                Datenbank                     │
│  PostgreSQL · Prisma Migrations             │
└─────────────────────────────────────────────┘
```

---

## 📁 Projektstruktur

```
nextjs_space/
├── app/
│   ├── page.tsx                 # Homepage mit URL-Eingabe
│   ├── layout.tsx               # Root Layout
│   ├── dashboard/               # Benutzer-Dashboard (Analysen verwalten)
│   ├── results/[sessionId]/     # Analyse-Ergebnisse
│   ├── admin/                   # Admin-Bereich (Benutzerverwaltung)
│   ├── auth/                    # Login & Registrierung
│   ├── payment/                 # Stripe PWYW-Zahlungsseite
│   ├── impressum/               # Impressum
│   ├── datenschutz/             # Datenschutzerklärung
│   ├── agb/                     # AGB
│   └── api/
│       ├── analyze/             # POST: Analyse starten, GET: Ergebnisse
│       ├── export/[sessionId]/  # CSV & PDF Export
│       ├── sitemap/             # Dynamische Sitemap
│       ├── user/sessions/       # Benutzer-Sessions (CRUD)
│       ├── admin/users/         # Admin: Benutzerverwaltung
│       ├── auth/                # NextAuth.js Endpoints
│       ├── create-checkout-session/  # Stripe Checkout
│       └── verify-payment/      # Stripe Zahlungsverifikation
├── components/
│   ├── url-analyzer.tsx         # Haupt-Analyse-Formular
│   ├── analysis-results.tsx     # Ergebnis-Darstellung
│   ├── progress-bar.tsx         # Fortschrittsanzeige
│   ├── background-animation.tsx # Animierter Hintergrund
│   ├── cookie-consent.tsx       # Cookie-Banner
│   ├── pay-what-you-want.tsx    # PWYW-Komponente
│   └── ui/                      # ShadCN UI Komponenten
├── lib/
│   ├── geo-analysis.ts          # GEO-Score Berechnung
│   ├── google-ads.ts            # Google Ads API Client
│   ├── email.ts                 # E-Mail-Versand (Resend)
│   ├── pdf-generator.ts         # PDF-Report Generator
│   ├── keyword-estimator.ts     # Keyword-Schätzung
│   ├── types.ts                 # TypeScript Interfaces
│   ├── db.ts                    # Prisma Client
│   └── auth/config.ts           # NextAuth Konfiguration
├── prisma/
│   └── schema.prisma            # Datenbank-Schema
└── .env                         # Umgebungsvariablen
```

---

## 🚀 Installation

### Voraussetzungen
- Node.js 18+
- PostgreSQL Datenbank
- Yarn Paketmanager

### Setup

```bash
# Repository klonen
git clone https://github.com/dietmarmoser/seofun.git
cd seofun/nextjs_space

# Abhängigkeiten installieren
yarn install

# Umgebungsvariablen konfigurieren
cp .env.example .env
# .env Datei mit eigenen Werten ausfüllen

# Datenbank initialisieren
yarn prisma generate
yarn prisma db push

# Entwicklungsserver starten
yarn dev
```

### Umgebungsvariablen

```env
# Datenbank
DATABASE_URL="postgresql://user:password@host:5432/dbname"

# Authentifizierung
NEXTAUTH_SECRET="your-secret-key"
APP_SECRET="your-app-secret"

# Google Ads API (optional)
GOOGLE_ADS_CLIENT_ID="..."
GOOGLE_ADS_CLIENT_SECRET="..."
GOOGLE_ADS_REFRESH_TOKEN="..."
GOOGLE_ADS_DEVELOPER_TOKEN="..."
GOOGLE_ADS_CUSTOMER_ID="..."

# E-Mail (Resend)
RESEND_API_KEY="re_..."

# Stripe (optional)
STRIPE_SECRET_KEY="sk_..."
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_..."

# Google OAuth (optional)
GOOGLE_OAUTH_CLIENT_ID="..."
GOOGLE_OAUTH_CLIENT_SECRET="..."
```

---

## 🔄 Analyse-Ablauf

```
1. Benutzer gibt URL ein
        │
2. Sitemap wird geladen & geparst
   (sitemap.xml / sitemap_index.xml)
        │
3. URLs werden extrahiert & validiert
   (nur gleiche Domain)
        │
4. Erste 5 URLs → sofort analysiert
   Restliche URLs → Hintergrund-Job
        │
5. Für jede URL:
   ├── HTML herunterladen
   ├── SEO-Analyse (Meta, Headings, Links, Keywords)
   ├── GEO-Analyse (Structured Data, E-E-A-T, AI-Formate)
   └── Ergebnisse in DB speichern
        │
6. Ergebnisse anzeigen + PDF generieren
        │
7. (Optional) E-Mail mit PDF senden
```

---

## 🛠️ Technologie-Stack

| Kategorie | Technologie |
|-----------|-------------|
| **Framework** | Next.js 14 (App Router) |
| **Sprache** | TypeScript |
| **Styling** | Tailwind CSS, ShadCN UI |
| **Animation** | Framer Motion |
| **Datenbank** | PostgreSQL + Prisma ORM |
| **Auth** | NextAuth.js (Credentials + Google OAuth) |
| **E-Mail** | Resend API |
| **PDF** | jsPDF |
| **HTML-Parsing** | Cheerio |
| **XML-Parsing** | fast-xml-parser |
| **Zahlungen** | Stripe |
| **Hosting** | Abacus.AI Platform |

---

## 📊 Datenbank-Schema

### Hauptmodelle
- **User** – Benutzerkonten mit Admin-Flag
- **AnalysisSession** – Analyse-Sitzungen mit Status-Tracking
- **AnalyzedUrl** – Einzelne analysierte URLs
- **SeoMetrics** – SEO-Score und Metriken
- **GEOMetrics** – GEO-Score für AI-Suchmaschinen
- **MetaProperty** – Meta-Tags der Seiten
- **HeaderTag** – Überschriften-Struktur
- **KeywordData** – Keyword-Analyse-Daten

---

## 🔐 Sicherheit

- Passwörter werden mit **bcrypt** gehasht
- API-Keys werden serverseitig geschützt
- Stripe-Zahlungen über sichere Checkout-Sessions
- CSRF-Schutz via NextAuth.js
- Benutzer können nur eigene Analysen einsehen und löschen

---

## 📝 API-Endpunkte

| Methode | Endpunkt | Beschreibung |
|---------|----------|-------------|
| `POST` | `/api/analyze` | Neue Analyse starten |
| `GET` | `/api/analyze/[sessionId]` | Analyse-Ergebnisse abrufen |
| `GET` | `/api/export/[sessionId]` | CSV-Export |
| `GET` | `/api/export/[sessionId]/pdf` | PDF-Export |
| `GET` | `/api/user/sessions` | Eigene Analysen auflisten |
| `DELETE` | `/api/user/sessions/[sessionId]` | Analyse löschen |
| `POST` | `/api/create-checkout-session` | Stripe Checkout erstellen |
| `POST` | `/api/verify-payment` | Zahlung verifizieren |
| `GET/POST` | `/api/auth/[...nextauth]` | Authentifizierung |
| `GET` | `/api/admin/users` | Admin: Benutzer auflisten |
| `POST` | `/api/admin/users` | Admin: Benutzer erstellen |
| `PUT` | `/api/admin/users/[userId]` | Admin: Benutzer bearbeiten |

---

## 👤 Autor

**Dietmar Moser** – [Sellerfun](https://sellerfun.eu)

---

## 📄 Lizenz

Dieses Projekt ist proprietär. Alle Rechte vorbehalten.

© 2025 Sellerfun – Dietmar Moser
