
import 'dotenv/config'
import { prisma } from './lib/db'
import { generateAnalysisPDF } from './lib/pdf-generator'
import fs from 'fs'

async function testPDFGeneration() {
  console.log('\n🧪 Teste PDF-Generierung...\n')
  
  try {
    // Finde die neueste Analyse-Session
    const session = await prisma.analysisSession.findFirst({
      orderBy: { createdAt: 'desc' },
      include: {
        urls: {
          include: {
            geoMetrics: true,
            seoMetrics: true,
            metaProperties: true,
            headerTags: true,
            keywords: true,
          },
        },
      },
    })

    if (!session) {
      console.error('❌ Keine Analyse-Session gefunden!')
      console.log('💡 Bitte führe zuerst eine Analyse durch.')
      process.exit(1)
    }

    console.log('✅ Session gefunden:', session.id)
    console.log('   Base URL:', session.baseUrl)
    console.log('   URLs:', session.urls.length)
    
    if (session.urls.length === 0) {
      console.error('❌ Session hat keine analysierten URLs!')
      process.exit(1)
    }

    // Berechne Durchschnittswerte
    const avgSeoScore = session.urls.reduce((sum, url) => sum + (url.seoMetrics?.seoScore || 0), 0) / session.urls.length
    const avgGeoScore = session.urls.reduce((sum, url) => sum + (url.geoMetrics?.overallScore || 0), 0) / session.urls.length

    console.log('   Avg SEO Score:', avgSeoScore.toFixed(1))
    console.log('   Avg GEO Score:', avgGeoScore.toFixed(1))
    console.log('\n📄 Generiere PDF...')

    // Bereite Daten für PDF vor
    const pdfData = {
      sessionId: session.id,
      baseUrl: session.baseUrl,
      totalUrls: session.totalUrls,
      processedUrls: session.processedUrls,
      avgSeoScore,
      avgGeoScore,
      urls: session.urls.map((url) => {
        const descriptionMeta = url.metaProperties.find(
          (meta) => meta.name === 'description' || meta.property === 'og:description'
        )
        
        return {
          url: url.url,
          title: url.title,
          description: descriptionMeta?.content || null,
          seoScore: url.seoMetrics?.seoScore || 0,
          geoMetrics: url.geoMetrics ? {
            overallScore: url.geoMetrics.overallScore,
            structuredData: { score: url.geoMetrics.structuredDataScore },
            contentStructure: { score: url.geoMetrics.contentStructureScore },
            eeatSignals: { score: url.geoMetrics.eeatScore },
            entityClarity: { score: url.geoMetrics.entityClarityScore },
            aiFormats: { score: url.geoMetrics.aiFormatsScore },
          } : null,
          headings: url.headerTags.map((h) => ({ level: parseInt(h.tag.replace('h', '')), text: h.content })),
          keywords: url.keywords.map((kw) => ({ keyword: kw.keyword, count: 1 })),
        }
      }),
    }

    // Generiere PDF
    const pdfBuffer = await generateAnalysisPDF(pdfData)

    // Speichere PDF zu Testzwecken
    const fileName = `test-pdf-${session.id}.pdf`
    fs.writeFileSync(fileName, pdfBuffer)

    console.log('✅ PDF erfolgreich generiert!')
    console.log('   Dateigröße:', (pdfBuffer.length / 1024).toFixed(2), 'KB')
    console.log('   Datei:', fileName)
    console.log('\n🎉 Test erfolgreich! PDF-Generierung funktioniert.')
    
  } catch (error) {
    console.error('\n❌ Fehler bei PDF-Generierung:', error)
    if (error instanceof Error) {
      console.error('   Fehlermeldung:', error.message)
      console.error('   Stack:', error.stack)
    }
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

testPDFGeneration()
