
# 🔑 Google Keyword Planner API - Setup & Token Erneuerung

## ✅ Status der Integration

Die Google Ads API ist **vollständig integriert** und technisch funktionsfähig.

**Was funktioniert:**
- ✅ Alle Credentials sind konfiguriert
- ✅ API-Client ist implementiert  
- ✅ Automatische Keyword-Datenabfrage bei SEO-Analysen
- ✅ Fehlerbehandlung & Graceful Degradation
- ✅ Deutsche Sprache & Deutschland-Location als Standard

**Was aktuell nicht funktioniert:**
- ⚠️ **Refresh Token ist abgelaufen** (`invalid_grant` Fehler)

---

## 🔄 Refresh Token erneuern (5 Minuten)

Der Google Ads Refresh Token läuft nach einiger Zeit ab und muss erneuert werden.

### Schritt-für-Schritt Anleitung:

#### 1. **OAuth Playground öffnen**
Gehe zu: https://developers.google.com/oauthplayground

#### 2. **Eigene OAuth Credentials verwenden**
- Klicke rechts oben auf das **Zahnrad-Symbol** (⚙️)
- Aktiviere: **"Use your own OAuth credentials"**
- Gib ein:
  ```
  OAuth Client ID: <DEINE_CLIENT_ID>.apps.googleusercontent.com
  OAuth Client secret: <DEIN_CLIENT_SECRET>
  ```

#### 3. **API Scope auswählen**
- Scrolle in der linken Sidebar zu **"Google Ads API v21"**
- Wähle: `https://www.googleapis.com/auth/adwords`
- Klicke: **"Authorize APIs"**

#### 4. **Google Account auswählen**
- Wähle deinen Google Account (der mit dem Google Ads Konto verknüpft ist)
- Akzeptiere die Berechtigungen

#### 5. **Token generieren**
- Klicke: **"Exchange authorization code for tokens"**
- Kopiere den **"Refresh token"** (beginnt mit `1//...`)

#### 6. **Token in .env einfügen**
Ersetze den alten Token in `/home/ubuntu/seo_analyzer/nextjs_space/.env`:

```bash
GOOGLE_ADS_REFRESH_TOKEN=DEIN_NEUER_TOKEN_HIER
```

#### 7. **Server neu starten**
```bash
# Falls der Dev-Server läuft, neu starten
cd /home/ubuntu/seo_analyzer/nextjs_space
yarn dev
```

#### 8. **Test durchführen**
```bash
yarn tsx test-google-ads-api.ts
```

**Erwartete Ausgabe:**
```
✅ Erfolgreiche Abfrage! 3 Keyword(s) gefunden

📊 Ergebnisse:
🔍 Keyword: seo optimierung
   📈 Suchvolumen: 1,200 pro Monat
   🎯 Wettbewerb: MEDIUM
   📊 Wettbewerbsindex: 65
   💰 CPC (niedrig): 1.20 €
   💰 CPC (hoch): 3.50 €
```

---

## 📊 Wie die Integration funktioniert

### Automatische Keyword-Datenabfrage

Bei jeder SEO-Analyse:

1. **Keyword-Extraktion**
   - System extrahiert relevante Keywords aus Title, Headers, Meta-Tags

2. **API-Abfrage** (wenn Token gültig)
   - Holt Suchvolumen, Wettbewerb, CPC-Daten von Google Ads API
   - Nutzt deutsche Sprache & Deutschland als Zielregion

3. **Datenspeicherung**
   - Keywords + Metriken werden in Datenbank gespeichert
   - Werden auf Results-Seite angezeigt

4. **Graceful Degradation** (wenn Token abgelaufen)
   - SEO-Analyse läuft normal weiter
   - Keyword-Sektion zeigt Hinweis statt Daten
   - Keine Fehlermeldung für Enduser

### API-Konfiguration

**Aktuelle Settings:**
- **Sprache:** German (languageConstants/1001)
- **Region:** Germany (geoTargetConstants/2276)
- **Netzwerk:** Google Search
- **Rate-Limit:** 1 Request/Sekunde (für Batch-Abfragen)
- **API-Limit:** 15.000 Requests/Tag

---

## 🧪 Test-Optionen

### 1. Direkter API-Test
```bash
cd /home/ubuntu/seo_analyzer/nextjs_space
yarn tsx test-google-ads-api.ts
```

### 2. Test über SEO-Analyse
1. Starte Dev-Server: `yarn dev`
2. Öffne: http://localhost:3000
3. Analysiere eine URL
4. Prüfe die Results-Seite → "Keyword-Daten" Sektion

### 3. Backend-Logs prüfen
```bash
# Server-Logs anschauen
tail -f /tmp/nextjs.log | grep -i "keyword"
```

---

## ❓ Troubleshooting

### Problem: "invalid_grant" Fehler
**Ursache:** Refresh Token abgelaufen  
**Lösung:** Token erneuern (siehe oben)

### Problem: "RESOURCE_EXHAUSTED"
**Ursache:** API-Limit (15.000/Tag) erreicht  
**Lösung:** 24h warten oder Rate-Limiting verbessern

### Problem: Keine Daten für bestimmte Keywords
**Ursache:** Keywords haben zu geringes Suchvolumen  
**Lösung:** Normal - Google Ads API liefert nur Daten für Keywords mit ausreichend Volumen

### Problem: API antwortet langsam
**Ursache:** Google Ads API kann manchmal langsam sein  
**Lösung:** Bereits implementiert - Timeouts & Background-Processing

---

## 🔒 Sicherheit

**Credentials-Speicherung:**
- ✅ Alle Credentials in `.env` (nicht in Git)
- ✅ Server-seitige Verwendung (nicht im Frontend)
- ✅ Automatische Fehlerbehandlung ohne Secrets-Leakage

**Best Practices:**
- Token regelmäßig erneuern (alle 6 Monate empfohlen)
- Nie Credentials in Git committen
- API-Limits im Auge behalten

---

## 📚 Nützliche Links

- **Google Ads API Docs:** https://developers.google.com/google-ads/api
- **OAuth Playground:** https://developers.google.com/oauthplayground
- **Keyword Planning API:** https://developers.google.com/google-ads/api/docs/keyword-planning
- **API-Limits:** https://developers.google.com/google-ads/api/docs/best-practices/quotas

---

## 🎯 Zusammenfassung

**Aktueller Status:**
- ✅ Technische Integration vollständig
- ✅ Code production-ready
- ⚠️ **Refresh Token muss erneuert werden**

**Nach Token-Erneuerung:**
- ✅ Keyword-Daten werden automatisch bei Analysen abgerufen
- ✅ Suchvolumen, Wettbewerb & CPC-Daten verfügbar
- ✅ Deutsche Keywords & Deutschland-Fokus

**Nächster Schritt:**
→ Refresh Token erneuern (siehe Anleitung oben)
