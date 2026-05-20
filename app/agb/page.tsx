
import Link from 'next/link'

export const metadata = {
  title: 'Allgemeine Geschäftsbedingungen (AGB) | SEO Analyzer',
  description: 'Allgemeine Geschäftsbedingungen von SEO Analyzer. Nutzungsbedingungen, Vertragsgegenstand, Nutzungsrechte und rechtliche Hinweise.',
}

export default function AGBPage() {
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
        
        <h1 className="text-3xl font-extrabold mb-8 text-gray-900 dark:text-white">Allgemeine Geschäftsbedingungen (AGB)</h1>
        
        <article className="prose prose-slate max-w-none dark:prose-invert">
          <p>
            Die Nutzung dieser Website und der angebotenen Dienste unterliegt bestimmten Bedingungen. Bitte lesen Sie die folgenden Abschnitte sorgfältig durch. Mit der Nutzung der Website stimmen Sie den Bedingungen zu; bei Nichteinverständnis dürfen Sie die Inhalte nicht verwenden.
          </p>
          
          <h2 className="text-2xl font-bold mt-8 mb-4 text-gray-900 dark:text-white">
            Haftungsausschluss & Nutzungsbedingungen
          </h2>
          <p>
            Sämtliche Inhalte von Sellerfun (Texte, Bilder, Quellcode) sind urheberrechtlich geschützt. Eine Veränderung oder Nutzung für offizielle oder kommerzielle Zwecke ohne vorherige schriftliche Genehmigung ist untersagt. Bei Verstößen erlischt Ihre Nutzungsberechtigung, und Sie sind verpflichtet, heruntergeladene oder gedruckte Inhalte zu vernichten. Die angebotenen Inhalte und Services werden ohne Gewähr und Haftung bereitgestellt; Sellerfun übernimmt keine Verantwortung für Vollständigkeit, Aktualität oder Eignung für einen bestimmten Zweck. Nutzen Sie die Inhalte auf eigene Gefahr; für Schäden haftet Sellerfun nur bei Vorsatz oder gesetzlich zwingender Haftung.
          </p>
          
          <h2 className="text-2xl font-bold mt-8 mb-4 text-gray-900 dark:text-white">
            Haftung für Links & Urheberrecht
          </h2>
          <p>
            Externe Links liegen außerhalb unseres Einflussbereichs; für Inhalte verlinkter Seiten sind deren Betreiber verantwortlich. Rechtswidrige Inhalte waren zum Zeitpunkt der Verlinkung nicht erkennbar. Bei Bekanntwerden von Rechtsverletzungen werden wir entsprechende Links entfernen. Die auf dieser Website erstellten Inhalte unterliegen dem deutschen Urheberrecht; Vervielfältigung oder Verwertung außerhalb der gesetzlichen Grenzen bedarf der Zustimmung des jeweiligen Autors. Kopien sind nur für den privaten, nicht‑kommerziellen Gebrauch gestattet.
          </p>
          
          <h2 className="text-2xl font-bold mt-8 mb-4 text-gray-900 dark:text-white">
            Datenschutzerklärung (Auszug)
          </h2>
          <p>
            Die Bereitstellung Ihrer personenbezogenen Daten ist grundsätzlich freiwillig und nicht für einen Vertragsabschluss erforderlich. Beim Besuch der Website werden Nutzungsdaten wie aufgerufene Seite, Datum/Uhrzeit und übertragene Datenmenge anonym in Server‑Logfiles gespeichert, um einen störungsfreien Betrieb zu gewährleisten. Nutzen Sie das Kontaktformular, erheben wir nur die von Ihnen eingegebenen Daten (Name, E‑Mail, Nachricht) zur Bearbeitung Ihrer Anfrage; sie werden nach Abschluss gelöscht.
          </p>
          
          <p>
            Zum Schutz vor Spam verwenden wir Google reCAPTCHA; dabei kann Ihre IP‑Adresse an Google übertragen und verkürzt gespeichert werden. Sie können Ihre Einwilligung jederzeit widerrufen. Bei der Bestellung von Leistungen werden personenbezogene Daten ausschließlich zum Vertragsabschluss und zur Abwicklung verwendet; eine Weitergabe an Dienstleister (z. B. Versand‑ oder Zahlungsdienstleister) erfolgt nur im notwendigen Umfang. E‑Mail‑Adressen werden nur für unseren Newsletter genutzt, wenn Sie dem ausdrücklich zugestimmt haben; ein Widerruf ist jederzeit möglich.
          </p>
          
          <p>
            Wir setzen Cookies und Analysetools wie Google Analytics und PHP Web Stat ein, um unsere Website zu optimieren und Besucherstatistiken zu erstellen. Sie können der Datenverarbeitung widersprechen oder entsprechende Browser‑Einstellungen nutzen, müssen dann aber möglicherweise mit Funktionseinschränkungen rechnen. Weitere Dienste wie Google Ads, Google AdSense und Google Maps können zum Einsatz kommen; nähere Informationen finden Sie in den Verweisen auf die Datenschutzerklärungen von Google.
          </p>
          
          <p>
            Ihre Daten werden nach Abschluss eines Vertrags nach Ablauf gesetzlicher Aufbewahrungsfristen gelöscht, sofern Sie keiner weitergehenden Nutzung zugestimmt haben. Sie haben das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung und Datenübertragbarkeit sowie ein Widerspruchsrecht gegen die Verarbeitung zu Werbezwecken. Zudem können Sie sich bei der zuständigen Aufsichtsbehörde beschweren, wenn Sie der Ansicht sind, dass die Verarbeitung Ihrer Daten rechtswidrig ist.
          </p>
          
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-4">
            Letzte Aktualisierung dieser Datenschutzhinweise: 03.01.2023
          </p>
        </article>
      </main>
    </div>
  )
}
