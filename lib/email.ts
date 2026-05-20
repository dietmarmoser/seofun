
import { Resend } from 'resend';
import { generateAnalysisPDF } from './pdf-generator';

const resend = new Resend(process.env.RESEND_API_KEY);

interface SessionSummary {
  id: string;
  baseUrl: string;
  totalUrls: number;
  processedUrls: number;
  errorCount: number;
  urls: Array<{
    url: string;
    title: string | null;
    description: string | null;
    seoScore: number | null;
    seoMetrics?: {
      seoScore: number;
    } | null;
    geoMetrics?: {
      overallScore: number;
      structuredDataScore?: number;
      contentStructureScore?: number;
      eeatScore?: number;
      eeatSignalsScore?: number;
      entityClarityScore?: number;
      aiFormatsScore?: number;
    } | null;
    headings?: any;
    keywords?: any;
  }>;
}

export async function sendCompletionEmail(email: string, session: SessionSummary) {
  console.log(`📧 Attempting to send email to: ${email} for session: ${session.id}`);
  
  // Calculate average scores
  const seoScores = session.urls
    .map(url => url.seoMetrics?.seoScore)
    .filter((score): score is number => score !== undefined && score !== null);
  
  const geoScores = session.urls
    .map(url => url.geoMetrics?.overallScore)
    .filter((score): score is number => score !== undefined && score !== null);
  
  const avgSeoScore = seoScores.length > 0
    ? Math.round(seoScores.reduce((a, b) => a + b, 0) / seoScores.length)
    : 0;
  
  const avgGeoScore = geoScores.length > 0
    ? Math.round(geoScores.reduce((a, b) => a + b, 0) / geoScores.length)
    : 0;
  
  const resultsUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'https://seo-analyze.abacusai.app'}/results/${session.id}`;
  
  console.log(`📊 Email stats: SEO Score: ${avgSeoScore}, GEO Score: ${avgGeoScore}, URLs: ${session.processedUrls}/${session.totalUrls}`);
  
  const fromEmail = process.env.EMAIL_FROM || 'Ihr SEO-Analyser <seo@seo.sellerfun.eu>';
  
  // Generate PDF attachment
  let pdfAttachment = null;
  try {
    console.log('📄 Generating PDF attachment...');
    const pdfData = {
      sessionId: session.id,
      baseUrl: session.baseUrl,
      totalUrls: session.totalUrls,
      processedUrls: session.processedUrls,
      avgSeoScore,
      avgGeoScore,
      urls: session.urls.map((url) => ({
        url: url.url,
        title: url.title,
        description: url.description,
        seoScore: url.seoScore || 0,
        geoMetrics: url.geoMetrics ? {
          overallScore: url.geoMetrics.overallScore,
          structuredData: { score: url.geoMetrics.structuredDataScore || 0 },
          contentStructure: { score: url.geoMetrics.contentStructureScore || 0 },
          eeatSignals: { score: url.geoMetrics.eeatScore || url.geoMetrics.eeatSignalsScore || 0 },
          entityClarity: { score: url.geoMetrics.entityClarityScore || 0 },
          aiFormats: { score: url.geoMetrics.aiFormatsScore || 0 },
        } : null,
        headings: url.headings || [],
        keywords: url.keywords || [],
      })),
    };
    
    const pdfBuffer = await generateAnalysisPDF(pdfData);
    const fileName = `seo-analyse-${session.baseUrl.replace(/[^a-z0-9]/gi, '-')}-${new Date().toISOString().split('T')[0]}.pdf`;
    
    pdfAttachment = {
      filename: fileName,
      content: pdfBuffer.toString('base64'),
    };
    
    console.log(`✅ PDF generated: ${fileName} (${(pdfBuffer.length / 1024).toFixed(2)} KB)`);
  } catch (pdfError) {
    console.error('⚠️ Failed to generate PDF attachment:', pdfError);
    // Continue with email without PDF
  }
  
  try {
    const emailOptions: any = {
      from: fromEmail,
      to: email,
      subject: '✅ Ihre SEO-Analyse ist abgeschlossen!',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
            }
            .header {
              background: linear-gradient(to right, #2563eb, #16a34a);
              color: white;
              padding: 30px 20px;
              border-radius: 8px 8px 0 0;
              text-align: center;
            }
            .content {
              background: #f9fafb;
              padding: 30px 20px;
              border-radius: 0 0 8px 8px;
            }
            .stats {
              background: white;
              padding: 20px;
              border-radius: 8px;
              margin: 20px 0;
            }
            .stat-row {
              display: flex;
              justify-content: space-between;
              padding: 10px 0;
              border-bottom: 1px solid #e5e7eb;
            }
            .stat-row:last-child {
              border-bottom: none;
            }
            .stat-label {
              color: #6b7280;
            }
            .stat-value {
              font-weight: bold;
              color: #1f2937;
            }
            .cta-button {
              display: inline-block;
              background: linear-gradient(to right, #2563eb, #16a34a);
              color: white;
              padding: 14px 32px;
              text-decoration: none;
              border-radius: 6px;
              font-weight: 600;
              margin: 20px 0;
            }
            .footer {
              text-align: center;
              color: #6b7280;
              font-size: 14px;
              margin-top: 30px;
              padding-top: 20px;
              border-top: 1px solid #e5e7eb;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1 style="margin: 0; font-size: 24px;">✅ Analyse abgeschlossen!</h1>
          </div>
          
          <div class="content">
            <p>Hallo,</p>
            
            <p>Ihre SEO-Analyse für <strong>${session.baseUrl}</strong> ist fertig!</p>
            
            <div class="stats">
              <h3 style="margin-top: 0; color: #1f2937;">📊 Ergebnisse im Überblick</h3>
              
              <div class="stat-row">
                <span class="stat-label">URLs analysiert:</span>
                <span class="stat-value">${session.processedUrls} von ${session.totalUrls}</span>
              </div>
              
              ${avgSeoScore > 0 ? `
              <div class="stat-row">
                <span class="stat-label">Durchschnittlicher SEO-Score:</span>
                <span class="stat-value">${avgSeoScore}/100</span>
              </div>
              ` : ''}
              
              ${avgGeoScore > 0 ? `
              <div class="stat-row">
                <span class="stat-label">Durchschnittlicher GEO-Score:</span>
                <span class="stat-value">${avgGeoScore}/100</span>
              </div>
              ` : ''}
              
              ${session.errorCount > 0 ? `
              <div class="stat-row">
                <span class="stat-label">Fehler:</span>
                <span class="stat-value" style="color: #dc2626;">${session.errorCount}</span>
              </div>
              ` : ''}
            </div>
            
            <div style="text-align: center;">
              <a href="${resultsUrl}" class="cta-button">
                🔍 Ergebnisse jetzt anzeigen
              </a>
            </div>
            
            <p style="font-size: 14px; color: #6b7280; margin-top: 20px;">
              💡 <strong>Tipp:</strong> Nutzen Sie die detaillierten Empfehlungen, um Ihre Website für 
              Suchmaschinen und AI-Plattformen (ChatGPT, Perplexity, Gemini) zu optimieren.
            </p>
            
            ${pdfAttachment ? `
            <p style="font-size: 14px; color: #2563eb; margin-top: 15px; padding: 15px; background: #eff6ff; border-radius: 6px;">
              📎 <strong>PDF-Zusammenfassung im Anhang</strong><br>
              Eine vollständige Analyse-Zusammenfassung finden Sie als PDF im Anhang dieser E-Mail.
            </p>
            ` : ''}
          </div>
          
          <div class="footer">
            <p>
              <strong>SEO Analyzer</strong><br>
              Powered by Abacus.AI
            </p>
            <p style="font-size: 12px; margin-top: 10px;">
              Diese E-Mail wurde automatisch generiert. Bitte antworten Sie nicht darauf.
            </p>
          </div>
        </body>
        </html>
      `,
    };
    
    // Add PDF attachment if generated successfully
    if (pdfAttachment) {
      emailOptions.attachments = [pdfAttachment];
    }
    
    const result = await resend.emails.send(emailOptions);
    
    console.log(`✅ Email sent successfully!`, result);
    console.log(`📬 Email ID: ${result.data?.id}, To: ${email}, Session: ${session.id}, PDF attached: ${!!pdfAttachment}`);
  } catch (error) {
    console.error('❌ Failed to send email:', error);
    if (error instanceof Error) {
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
    }
    throw error;
  }
}
