import dotenv from 'dotenv';
import { getKeywordMetrics } from './lib/google-ads';

dotenv.config();

async function test() {
  try {
    console.log('Testing Google Ads API...');
    console.log('Credentials loaded:', {
      developer_token: process.env.GOOGLE_ADS_DEVELOPER_TOKEN ? 'Yes' : 'No',
      client_id: process.env.GOOGLE_ADS_CLIENT_ID ? 'Yes' : 'No',
      client_secret: process.env.GOOGLE_ADS_CLIENT_SECRET ? 'Yes' : 'No',
      refresh_token: process.env.GOOGLE_ADS_REFRESH_TOKEN ? 'Yes' : 'No',
      customer_id: process.env.GOOGLE_ADS_CUSTOMER_ID ? 'Yes' : 'No',
    });
    
    const testKeywords = ['seo', 'marketing'];
    console.log('\nFetching metrics for:', testKeywords);
    
    const results = await getKeywordMetrics(testKeywords);
    
    console.log('\n✅ SUCCESS! Results:');
    results.forEach((value, key) => {
      console.log(`- ${key}: ${value.avgMonthlySearches.toLocaleString()} searches/month`);
      console.log(`  Competition: ${value.competition}, Index: ${value.competitionIndex}`);
    });
    
  } catch (error: any) {
    console.error('❌ Error:', error.message);
  }
}

test();
