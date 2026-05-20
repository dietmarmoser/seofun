import { estimateKeywords } from './lib/keyword-estimator';

const testHtml = `
<!DOCTYPE html>
<html>
<head>
  <title>SEO Optimierung für bessere Rankings</title>
  <meta name="description" content="Professionelle SEO Analyse und Optimierung für Ihre Website. Verbessern Sie Ihre Google Rankings.">
</head>
<body>
  <h1>SEO Optimierung Services</h1>
  <h2>Website Analyse</h2>
  <h2>Google Rankings verbessern</h2>
  <p>Wir bieten professionelle SEO Optimierung für Ihre Website. Unsere Experten analysieren Ihre Seite und optimieren sie für bessere Google Rankings.</p>
</body>
</html>
`;

async function test() {
  console.log('🧪 Testing AI Keyword Estimator...\n');
  
  const keywords = await estimateKeywords(testHtml, 'https://example.com/seo-services');
  
  console.log(`✅ Found ${keywords.length} keywords:\n`);
  
  keywords.forEach((kw, idx) => {
    console.log(`${idx + 1}. "${kw.keyword}"`);
    console.log(`   Suchvolumen: ${kw.searchVolume.toLocaleString()}/Monat`);
    console.log(`   Wettbewerb: ${kw.competition}`);
    console.log(`   CPC: €${kw.cpc.toFixed(2)}`);
    console.log('');
  });
}

test();
