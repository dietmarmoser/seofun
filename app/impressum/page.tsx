
import Link from 'next/link'

export const metadata = {
  title: 'Impressum | SEO Analyzer',
  description: 'Impressum und rechtliche Informationen von SEO Analyzer. Angaben gemäß § 5 TMG, Kontaktdaten und Unternehmensangaben.',
}

export default function ImpressumPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <main className="mx-auto max-w-3xl px-4 py-12">
        <div className="mb-6">
          <Link 
            href="/" 
            className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium inline-flex items-center gap-2"
          >
            ← Zurück zur Startseite
          </Link>
        </div>
        
        <h1 className="text-3xl font-extrabold mb-8 text-gray-900 dark:text-white">Impressum</h1>
        
        <article className="prose prose-slate max-w-none dark:prose-invert">
          <p>
            <strong>Verantwortlich gemäß § 5 TMG:</strong> Ewald‑Moser – Sellerfun GbR, vertreten durch Kristian Ewald und Dietmar Moser, Langestr. 10, D‑34590 Wabern
          </p>
          
          <p>
            <strong>E-Mail:</strong>{' '}
            <a href="mailto:info@sellerfun.de" className="text-blue-600 hover:underline dark:text-blue-400">
              info@sellerfun.de
            </a>{' '}
            · <strong>Telefon:</strong> — (Kein Kundensupport. Bitte Supporttickets nutzen.)
          </p>
          
          <h2 className="text-2xl font-bold mt-8 mb-4 text-gray-900 dark:text-white">Haftung für Inhalte</h2>
          <p>
            Als Diensteanbieter sind wir gemäß § 7 Abs. 1 TMG für eigene Inhalte verantwortlich. Nach §§ 8–10 TMG besteht keine Pflicht zur Überwachung übermittelter oder gespeicherter fremder Informationen.
          </p>
          
          <h2 className="text-2xl font-bold mt-8 mb-4 text-gray-900 dark:text-white">Haftung für Links</h2>
          <p>
            Für Inhalte externer Links ist stets der jeweilige Anbieter verantwortlich.
          </p>
          
          <h2 className="text-2xl font-bold mt-8 mb-4 text-gray-900 dark:text-white">Urheberrecht</h2>
          <p>
            Die durch die Seitenbetreiber erstellten Inhalte unterliegen dem deutschen Urheberrecht.
          </p>
        </article>
      </main>
    </div>
  )
}
