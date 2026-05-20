
# Admin Setup Guide

## Einen User zum Admin machen

Um sich selbst oder einen anderen User Admin-Rechte zu geben, führen Sie folgendes Kommando aus:

```bash
cd /home/ubuntu/seo_analyzer/nextjs_space
yarn tsx scripts/make-admin.ts <email>
```

### Beispiel:

```bash
yarn tsx scripts/make-admin.ts ihr@email.de
```

## Admin-Funktionen

Sobald Sie Admin-Rechte haben, können Sie:

1. **Alle User anzeigen** - Sehen Sie eine Liste aller registrierten User
2. **User löschen** - Entfernen Sie User-Accounts (außer Ihren eigenen)
3. **Admin-Status ändern** - Machen Sie andere User zu Admins oder entziehen Sie Admin-Rechte
4. **Statistiken anzeigen** - Sehen Sie, wie viele Analysen jeder User durchgeführt hat

## Zugriff auf den Admin-Bereich

Nach dem Login finden Sie den Admin-Bereich:
- Im User-Menü (oben rechts) → "Admin-Bereich"
- Direkt unter: `/admin`

## Sicherheit

- Nur User mit `isAdmin = true` können auf den Admin-Bereich zugreifen
- Admins können sich nicht selbst löschen
- Admins können ihren eigenen Admin-Status nicht ändern
- Alle Admin-Aktionen werden serverseitig validiert
