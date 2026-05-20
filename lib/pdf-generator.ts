
import { jsPDF } from 'jspdf'

interface PDFGenerationData {
  sessionId: string
  baseUrl: string
  totalUrls: number
  processedUrls: number
  avgSeoScore: number
  avgGeoScore: number
  urls: Array<{
    url: string
    title: string | null
    description: string | null
    seoScore: number
    geoMetrics?: {
      overallScore: number
      structuredData: { score: number }
      contentStructure: { score: number }
      eeatSignals: { score: number }
      entityClarity: { score: number }
      aiFormats: { score: number }
    } | null
    headings: Array<{ level: number; text: string }>
    keywords: Array<{ keyword: string; count: number }>
  }>
}

export async function generateAnalysisPDF(data: PDFGenerationData): Promise<Buffer> {
  try {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    })

    const pageWidth = doc.internal.pageSize.getWidth()
    const pageHeight = doc.internal.pageSize.getHeight()
    const margin = 15
    let y = margin

    // Helper function to check if we need a new page
    const checkPageBreak = (requiredSpace: number) => {
      if (y + requiredSpace > pageHeight - margin) {
        doc.addPage()
        y = margin
        return true
      }
      return false
    }

    // Helper function to add text with line wrapping
    const addText = (text: string, fontSize: number, color: string = '0,0,0', isBold: boolean = false) => {
      doc.setFontSize(fontSize)
      doc.setFont('helvetica', isBold ? 'bold' : 'normal')
      const rgb = color.split(',').map(Number)
      doc.setTextColor(rgb[0], rgb[1], rgb[2])
      
      const lines = doc.splitTextToSize(text, pageWidth - 2 * margin)
      lines.forEach((line: string) => {
        checkPageBreak(fontSize / 3)
        doc.text(line, margin, y)
        y += fontSize / 3
      })
    }

    // Header
    doc.setFillColor(37, 99, 235) // Blue gradient start
    doc.rect(0, 0, pageWidth, 40, 'F')
    
    doc.setTextColor(255, 255, 255)
    doc.setFontSize(22)
    doc.setFont('helvetica', 'bold')
    doc.text('SEO Analyzer', pageWidth / 2, 20, { align: 'center' })
    
    doc.setFontSize(12)
    doc.setFont('helvetica', 'normal')
    doc.text('Professionelle SEO & GEO Analyse', pageWidth / 2, 28, { align: 'center' })
    
    y = 50

    // Analysis Summary
    addText('Analyse-Zusammenfassung', 16, '31,41,55', true)
    y += 5
    
    doc.setFontSize(10)
    doc.setTextColor(55, 65, 81)
    doc.setFont('helvetica', 'normal')
    
    const summaryData = [
      ['Website:', data.baseUrl],
      ['Analysiert am:', new Date().toLocaleDateString('de-DE', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })],
      ['URLs analysiert:', `${data.processedUrls} von ${data.totalUrls}`],
      ['Durchschnittlicher SEO-Score:', `${data.avgSeoScore.toFixed(1)} / 100`],
      ['Durchschnittlicher GEO-Score:', `${data.avgGeoScore.toFixed(1)} / 100`],
    ]

    summaryData.forEach(([label, value]) => {
      checkPageBreak(7)
      doc.setFont('helvetica', 'normal')
      doc.setTextColor(107, 114, 128)
      doc.text(label, margin, y)
      doc.setTextColor(55, 65, 81)
      doc.text(value, margin + 60, y)
      y += 7
    })

    y += 10

    // Score interpretation
    addText('Score-Bewertung', 14, '31,41,55', true)
    y += 5

    const addScoreInterpretation = (score: number, type: string) => {
      let interpretation = ''
      let color = '55,65,81'

      if (score >= 80) {
        interpretation = `${type}: Hervorragend! Ihre Website ist sehr gut optimiert.`
        color = '5,150,105'
      } else if (score >= 60) {
        interpretation = `${type}: Gut. Es gibt noch Verbesserungspotenzial.`
        color = '217,119,6'
      } else if (score >= 40) {
        interpretation = `${type}: Befriedigend. Mehrere Optimierungen empfohlen.`
        color = '234,88,12'
      } else {
        interpretation = `${type}: Verbesserungswürdig. Dringende Optimierung erforderlich.`
        color = '220,38,38'
      }

      addText(`• ${interpretation}`, 10, color)
      y += 3
    }

    addScoreInterpretation(data.avgSeoScore, 'SEO')
    addScoreInterpretation(data.avgGeoScore, 'GEO')

    y += 10

    // Detailed URL Analysis
    doc.addPage()
    y = margin
    addText('Detaillierte URL-Analyse', 16, '31,41,55', true)
    y += 10

    data.urls.forEach((url, index) => {
      checkPageBreak(30)

      // URL
      doc.setFontSize(12)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(37, 99, 235)
      const urlText = `${index + 1}. ${url.url}`
      const lines = doc.splitTextToSize(urlText, pageWidth - 2 * margin)
      lines.forEach((line: string) => {
        doc.text(line, margin, y)
        y += 5
      })

      // Title
      if (url.title) {
        doc.setFontSize(10)
        doc.setFont('helvetica', 'normal')
        doc.setTextColor(55, 65, 81)
        doc.text('Titel:', margin, y)
        
        // Wrap title if too long
        const titleLines = doc.splitTextToSize(url.title, pageWidth - margin - 30)
        let titleY = y
        titleLines.forEach((line: string, idx: number) => {
          if (idx === 0) {
            doc.text(line, margin + 20, titleY)
          } else {
            checkPageBreak(5)
            titleY += 5
            doc.text(line, margin + 20, titleY)
          }
        })
        y = titleY + 6
      }

      // Meta Description
      if (url.description) {
        checkPageBreak(15)
        doc.setFontSize(10)
        doc.setFont('helvetica', 'normal')
        doc.setTextColor(55, 65, 81)
        doc.text('Meta-Beschreibung:', margin, y)
        y += 5
        
        // Wrap description
        doc.setFontSize(9)
        doc.setTextColor(107, 114, 128)
        const descLines = doc.splitTextToSize(url.description, pageWidth - 2 * margin - 4)
        descLines.forEach((line: string) => {
          checkPageBreak(4)
          doc.text(line, margin + 2, y)
          y += 4
        })
        y += 2
      }

      // SEO Score
      checkPageBreak(8)
      doc.setFontSize(10)
      doc.setTextColor(55, 65, 81)
      doc.text('SEO-Score:', margin, y)
      doc.text(`${url.seoScore} / 100`, margin + 25, y)
      y += 6

      // GEO Metrics
      if (url.geoMetrics) {
        y += 2
        doc.setFontSize(11)
        doc.setFont('helvetica', 'bold')
        doc.setTextColor(124, 58, 237)
        doc.text('GEO-Metriken:', margin, y)
        y += 5

        doc.setFontSize(9)
        doc.setFont('helvetica', 'normal')
        doc.setTextColor(55, 65, 81)

        const geoMetrics = [
          ['Gesamt:', `${url.geoMetrics.overallScore} / 100`],
          ['Strukturierte Daten:', `${url.geoMetrics.structuredData.score} / 100`],
          ['Content-Struktur:', `${url.geoMetrics.contentStructure.score} / 100`],
          ['E-E-A-T Signale:', `${url.geoMetrics.eeatSignals.score} / 100`],
          ['Entity Clarity:', `${url.geoMetrics.entityClarity.score} / 100`],
          ['KI-Formate:', `${url.geoMetrics.aiFormats.score} / 100`],
        ]

        geoMetrics.forEach(([label, value]) => {
          checkPageBreak(5)
          doc.text(`  • ${label}`, margin + 2, y)
          doc.text(value, margin + 50, y)
          y += 4
        })
      }

      // H-Tags (Überschriften-Struktur)
      if (url.headings && url.headings.length > 0) {
        y += 3
        checkPageBreak(20)
        doc.setFontSize(11)
        doc.setFont('helvetica', 'bold')
        doc.setTextColor(249, 115, 22) // Orange
        doc.text('Überschriften-Struktur:', margin, y)
        y += 6

        doc.setFontSize(9)
        doc.setFont('helvetica', 'normal')
        doc.setTextColor(55, 65, 81)

        // Group by heading level
        const headingsByLevel: { [key: number]: string[] } = {}
        url.headings.forEach(h => {
          if (!headingsByLevel[h.level]) {
            headingsByLevel[h.level] = []
          }
          if (headingsByLevel[h.level].length < 3) { // Max 3 per level
            headingsByLevel[h.level].push(h.text)
          }
        })

        // Display H1-H3 only (most important)
        for (let level = 1; level <= 3; level++) {
          const headings = headingsByLevel[level]
          const totalAtLevel = url.headings.filter(h => h.level === level).length
          
          if (totalAtLevel > 0) {
            checkPageBreak(12)
            doc.setFont('helvetica', 'bold')
            doc.setTextColor(55, 65, 81)
            doc.text(`  H${level} (${totalAtLevel} gesamt):`, margin + 2, y)
            y += 6
            
            doc.setFont('helvetica', 'normal')
            // Show max 2 examples per level
            const maxToShow = Math.min(2, headings?.length || 0)
            
            if (maxToShow > 0 && headings) {
              for (let idx = 0; idx < maxToShow; idx++) {
                const text = headings[idx]
                checkPageBreak(10)
                
                // Truncate and wrap text properly
                const maxWidth = pageWidth - margin - 12
                const truncated = text.substring(0, 65) + (text.length > 65 ? '...' : '')
                const lines = doc.splitTextToSize(`• ${truncated}`, maxWidth)
                
                lines.forEach((line: string, lineIdx: number) => {
                  if (lineIdx > 0) checkPageBreak(5)
                  doc.text(line, margin + 6, y)
                  y += 4.5
                })
                y += 2 // Extra space between items
              }
            }
            
            // Show "weitere" message if there are more
            if (totalAtLevel > maxToShow) {
              checkPageBreak(5)
              doc.setTextColor(107, 114, 128)
              doc.setFontSize(8)
              doc.text(`      ... und ${totalAtLevel - maxToShow} weitere`, margin + 6, y)
              doc.setFontSize(9)
              doc.setTextColor(55, 65, 81)
              y += 6
            } else {
              y += 3
            }
            
            // Extra space after each level
            y += 2
          }
        }
        
        // Summary for H4-H6
        const h4h6Count = url.headings.filter(h => h.level >= 4 && h.level <= 6).length
        if (h4h6Count > 0) {
          checkPageBreak(6)
          doc.setFont('helvetica', 'normal')
          doc.setTextColor(107, 114, 128)
          doc.setFontSize(8)
          doc.text(`  + ${h4h6Count} weitere Unterüberschriften (H4-H6)`, margin + 2, y)
          doc.setFontSize(9)
          doc.setTextColor(55, 65, 81)
          y += 6
        }
      }

      // Top Keywords
      if (url.keywords && url.keywords.length > 0) {
        y += 2
        checkPageBreak(15)
        doc.setFontSize(11)
        doc.setFont('helvetica', 'bold')
        doc.setTextColor(5, 150, 105)
        doc.text('Top Keywords:', margin, y)
        y += 5

        doc.setFontSize(9)
        doc.setFont('helvetica', 'normal')
        doc.setTextColor(55, 65, 81)

        const topKeywords = url.keywords.slice(0, 10)
        topKeywords.forEach((kw) => {
          checkPageBreak(4)
          doc.text(`  • ${kw.keyword} (${kw.count}x)`, margin + 2, y)
          y += 4
        })
      }

      y += 8
    })

    // Recommendations
    doc.addPage()
    y = margin
    addText('Empfehlungen', 16, '31,41,55', true)
    y += 10

    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')

    // SEO Recommendations
    if (data.avgSeoScore < 70) {
      doc.setFontSize(11)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(220, 38, 38)
      doc.text('⚠  SEO-Optimierungsbedarf:', margin, y)
      y += 6

      doc.setFontSize(9)
      doc.setFont('helvetica', 'normal')
      doc.setTextColor(55, 65, 81)

      const seoRecs = [
        'Optimieren Sie Meta-Tags (Title, Description)',
        'Verbessern Sie die Überschriften-Struktur (H1-H6)',
        'Reduzieren Sie die Ladezeit der Seite',
        'Fügen Sie relevante Keywords hinzu',
      ]

      seoRecs.forEach((rec) => {
        checkPageBreak(5)
        doc.text(`  • ${rec}`, margin + 2, y)
        y += 5
      })
      y += 5
    }

    // GEO Recommendations
    if (data.avgGeoScore < 70) {
      doc.setFontSize(11)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(220, 38, 38)
      doc.text('⚠  GEO-Optimierungsbedarf:', margin, y)
      y += 6

      doc.setFontSize(9)
      doc.setFont('helvetica', 'normal')
      doc.setTextColor(55, 65, 81)

      const geoRecs = [
        'Implementieren Sie strukturierte Daten (Schema.org)',
        'Fügen Sie FAQ-Sektionen hinzu',
        'Verbessern Sie die Content-Struktur (Listen, Tabellen)',
        'Stärken Sie E-E-A-T Signale (Autorität, Vertrauen)',
      ]

      geoRecs.forEach((rec) => {
        checkPageBreak(5)
        doc.text(`  • ${rec}`, margin + 2, y)
        y += 5
      })
      y += 5
    }

    // Success indicators
    if (data.avgSeoScore >= 80) {
      doc.setFontSize(11)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(5, 150, 105)
      doc.text('✓  Sehr gute SEO-Performance!', margin, y)
      y += 7
    }

    if (data.avgGeoScore >= 80) {
      doc.setFontSize(11)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(5, 150, 105)
      doc.text('✓  Hervorragende GEO-Optimierung!', margin, y)
      y += 7
    }

    // Footer
    y = pageHeight - 20
    doc.setFontSize(8)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(156, 163, 175)
    doc.text('_____________________________________________________________________________', pageWidth / 2, y, { align: 'center' })
    y += 4
    doc.text('Erstellt mit SEO Analyzer • https://seo-analyze.abacusai.app', pageWidth / 2, y, { align: 'center' })
    y += 4
    doc.text('Kostenlose SEO & GEO Analyse für bessere Rankings', pageWidth / 2, y, { align: 'center' })

    // Convert to buffer
    const pdfOutput = doc.output('arraybuffer')
    return Buffer.from(pdfOutput)
  } catch (error) {
    console.error('Error generating PDF:', error)
    throw error
  }
}
