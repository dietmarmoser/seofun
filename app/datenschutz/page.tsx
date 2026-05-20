
import Link from 'next/link'

export const metadata = {
  title: 'Datenschutzerklärung | SEO Analyzer',
  description: 'Datenschutzerklärung von SEO Analyzer. Informationen zur Datenverarbeitung, Cookies und Ihren Rechten gemäß DSGVO.',
}

export default function DatenschutzPage() {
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
        
        <h1 className="text-3xl font-extrabold mb-8 text-gray-900 dark:text-white">Datenschutzerklärung</h1>
        
        <article className="prose prose-slate max-w-none dark:prose-invert">
          <p>
            In dieser Datenschutzerklärung erläutern wir, wie wir personenbezogene Daten verarbeiten, wenn Sie unsere Website besuchen oder unsere Dienste nutzen. Sie können Ihre Datenschutzeinstellungen jederzeit anpassen oder widerrufen. Bei Fragen wenden Sie sich gerne an uns.
          </p>
          
          <h2 className="text-2xl font-bold mt-8 mb-4 text-gray-900 dark:text-white">Verantwortlicher</h2>
          <p>
            <strong>Sellerfun</strong> – Ewald‑Moser – Sellerfun GbR – E‑Mail:{' '}
            <a href="mailto:info@sellerfun.de" className="text-blue-600 hover:underline dark:text-blue-400">
              info@sellerfun.de
            </a>
          </p>
          
          <h2 className="text-2xl font-bold mt-8 mb-4 text-gray-900 dark:text-white">Hosting</h2>
          <p>
            Unsere Website wird von der <strong>ispOne business GmbH</strong> in Deutschland gehostet. Der Hoster verarbeitet Verbindungsdaten, um die technische Funktion zu gewährleisten und die Betriebssicherheit zu erhöhen. Rechtsgrundlage ist unser berechtigtes Interesse an einer sicheren und effizienten Bereitstellung unseres Angebots gemäß Art. 6 Abs. 1 lit. f DSGVO.
          </p>
          
          <h2 className="text-2xl font-bold mt-8 mb-4 text-gray-900 dark:text-white">Server Log Files</h2>
          <p>
            Beim Aufruf unserer Website werden bestimmte Daten wie IP‑Adresse, Zeitpunkt des Zugriffs, aufgerufene Ressource, Referrer und Browser‑Informationen erfasst und in Server‑Logfiles gespeichert. Diese Daten dienen der Fehleranalyse und Sicherheit, werden nicht personenbezogen ausgewertet und nach 30 Tagen gelöscht. Rechtsgrundlage ist das berechtigte Interesse an der Funktionsfähigkeit der Website.
          </p>
          
          <h2 className="text-2xl font-bold mt-8 mb-4 text-gray-900 dark:text-white">Kontaktformular</h2>
          <p>
            Wenn Sie unser Kontaktformular nutzen, verarbeiten wir die von Ihnen eingegebenen Daten (z. B. Name, E‑Mail‑Adresse, Nachricht) ausschließlich zur Bearbeitung Ihrer Anfrage. Die Verarbeitung erfolgt mit Ihrer Einwilligung (Art. 6 Abs. 1 lit. a DSGVO) und kann von Ihnen jederzeit widerrufen werden. Ohne Angabe Ihrer Daten können wir Ihre Anfrage nicht beantworten.
          </p>
          
          <h2 className="text-2xl font-bold mt-8 mb-4 text-gray-900 dark:text-white">Registrierung / Testzugang</h2>
          <p>
            Sofern Sie sich für einen Testzugang registrieren oder einen Vertrag mit uns abschließen möchten, verarbeiten wir die hierfür erforderlichen Daten (z. B. Name, Kontaktdaten, Firmeninformationen). Die Verarbeitung dient der Anbahnung oder Erfüllung eines Vertragsverhältnisses gemäß Art. 6 Abs. 1 lit. b DSGVO.
          </p>
          
          <h2 className="text-2xl font-bold mt-8 mb-4 text-gray-900 dark:text-white">Cookies und Tools</h2>
          <p>
            Unsere Website setzt technisch erforderliche Cookies ein, um grundlegende Funktionen wie die Navigation zu gewährleisten. Darüber hinaus nutzen wir optionale Tools (z. B. Analyse‑ oder Marketing‑Cookies) nur mit Ihrer ausdrücklichen Einwilligung. Rechtsgrundlage hierfür ist Art. 6 Abs. 1 lit. a DSGVO in Verbindung mit § 25 TTDSG. Sie können Ihre Auswahl jederzeit anpassen.
          </p>
          
          <h2 className="text-2xl font-bold mt-8 mb-4 text-gray-900 dark:text-white">Sicherheitsdienste (reCAPTCHA)</h2>
          <p>
            Zur Vermeidung von Spam und automatisierten Eingaben setzen wir Sicherheitsdienste wie<strong> Google reCAPTCHA</strong> ein. Hierbei können Cookies gesetzt, Verbindungsdaten erhoben und eine User‑ID berechnet werden. Daten können auf Servern in den USA gespeichert werden. Rechtsgrundlage ist Ihre Einwilligung; ohne diese Einwilligung können manche Formulare nicht genutzt werden.
          </p>
          
          <h2 className="text-2xl font-bold mt-8 mb-4 text-gray-900 dark:text-white">Widerspruchsrecht</h2>
          <p>
            Wenn wir Ihre Daten auf Grundlage unseres berechtigten Interesses verarbeiten, haben Sie das Recht, dieser Verarbeitung zu widersprechen. Bei begründetem Widerspruch stellen wir die Verarbeitung ein. Sie können auch der Verarbeitung Ihrer Daten für Zwecke der Direktwerbung jederzeit widersprechen; in diesem Fall werden Ihre Daten nicht mehr zu diesem Zweck verwendet.
          </p>
          
          <h2 className="text-2xl font-bold mt-8 mb-4 text-gray-900 dark:text-white">Widerrufsrecht</h2>
          <p>
            Sie haben das Recht, eine bereits erteilte Einwilligung jederzeit mit Wirkung für die Zukunft zu widerrufen. Nach dem Widerruf werden Ihre Daten nicht mehr auf Grundlage dieser Einwilligung verarbeitet, sofern keine andere Rechtsgrundlage besteht.
          </p>
          
          <h2 className="text-2xl font-bold mt-8 mb-4 text-gray-900 dark:text-white">Rechte der betroffenen Personen</h2>
          <p>
            Sie haben das Recht auf Auskunft über Ihre bei uns gespeicherten personenbezogenen Daten, das Recht auf Berichtigung, Löschung oder Einschränkung der Verarbeitung sowie auf Datenübertragbarkeit. Zudem können Sie sich bei der zuständigen Aufsichtsbehörde beschweren, wenn Sie der Ansicht sind, dass die Verarbeitung Ihrer Daten nicht rechtmäßig erfolgt.
          </p>
        </article>
      </main>
    </div>
  )
}
