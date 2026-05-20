// Simple script to generate a new refresh token
require('dotenv').config();

const CLIENT_ID = process.env.GOOGLE_ADS_CLIENT_ID;
const CLIENT_SECRET = process.env.GOOGLE_ADS_CLIENT_SECRET;
const REDIRECT_URI = 'urn:ietf:wg:oauth:2.0:oob';

const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
  `client_id=${CLIENT_ID}&` +
  `redirect_uri=${encodeURIComponent(REDIRECT_URI)}&` +
  `response_type=code&` +
  `scope=${encodeURIComponent('https://www.googleapis.com/auth/adwords')}&` +
  `access_type=offline&` +
  `prompt=consent`;

console.log('╔══════════════════════════════════════════════════════════════╗');
console.log('║  Neues Refresh Token für DIESE App erstellen                ║');
console.log('╚══════════════════════════════════════════════════════════════╝\n');
console.log('📍 SCHRITT 1: Öffnen Sie diese URL im Browser:\n');
console.log(authUrl);
console.log('\n📍 SCHRITT 2: Melden Sie sich an und erlauben Sie den Zugriff');
console.log('📍 SCHRITT 3: Kopieren Sie den Authorization Code');
console.log('📍 SCHRITT 4: Führen Sie aus: node refresh_google_token.js\n');
