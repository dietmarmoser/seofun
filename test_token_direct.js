require('dotenv').config();
const { google } = require('googleapis');

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_ADS_CLIENT_ID,
  process.env.GOOGLE_ADS_CLIENT_SECRET,
  'urn:ietf:wg:oauth:2.0:oob'
);

oauth2Client.setCredentials({
  refresh_token: process.env.GOOGLE_ADS_REFRESH_TOKEN
});

async function testToken() {
  try {
    console.log('Testing token refresh...');
    const { credentials } = await oauth2Client.refreshAccessToken();
    console.log('✅ Token is valid! Access token obtained:');
    console.log('Access Token (first 50 chars):', credentials.access_token?.substring(0, 50) + '...');
    console.log('Expires in:', credentials.expiry_date);
  } catch (error) {
    console.error('❌ Token refresh failed:', error.message);
  }
}

testToken();
