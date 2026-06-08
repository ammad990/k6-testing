import http from 'k6/http';
import { check } from 'k6';
import auth from './auth.js';

export const options = {
  vus: 1,
  duration: '5s',
};

export function setup() {
  console.log('=== Auth Demo Test Setup ===');
  
  // Test default company authentication
  const authResult = auth();
  
  console.log(`Auth successful - Company: ${authResult.companyName}`);
  console.log(`Company info keys: ${Object.keys(authResult.companyInfo || {}).join(', ')}`);
  
  return authResult;
}

function testEndpoint(name, url, headers, method = 'GET', body = null) {
  let response;
  if (method === 'POST') {
    response = http.post(url, body, { headers });
  } else {
    response = http.get(url, { headers });
  }
  
  check(response, {
    [`${name} status is 200`]: (r) => r.status === 200,
  });
  
  if (response.status === 200) {
    console.log(`✅ ${name}: ${response.status}`);
  } else {
    console.log(`❌ ${name}: ${response.status} - Body: ${response.body.substring(0, 150)}...`);
  }
  
  return response;
}

export default function ({ baseUrl, token, companyName, companyInfo }) {
  console.log(`=== Running comprehensive API test for company: ${companyName} ===`);
  
  // Determine if this is a staging/production environment
  const isHttps = baseUrl.startsWith('https://');
  
  // Create headers that match successful curl request
  const headers = {
    'Authorization': `Bearer ${token}`,
    'Accept': 'application/json',
    'Content-Type': 'application/json',
    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36',
  };
  
  // Add CORS headers for HTTPS environments (staging/production)
  if (isHttps) {
    headers['Origin'] = baseUrl.replace('api.', '');
    headers['Referer'] = baseUrl.replace('api.', '') + '/';
    headers['Accept-Language'] = 'en-US,en;q=0.9';
    headers['Cache-Control'] = 'no-cache';
    headers['Connection'] = 'keep-alive';
    headers['Pragma'] = 'no-cache';
    headers['Sec-Fetch-Dest'] = 'empty';
    headers['Sec-Fetch-Mode'] = 'cors';
    headers['Sec-Fetch-Site'] = 'same-site';
  }

  // Dashboard/Analytics Endpoints
  testEndpoint('AR Total Sum', `${baseUrl}/api/ar-total-sum`, headers);
  testEndpoint('AR Per Payer', `${baseUrl}/api/ar-per-payer`, headers);
  testEndpoint('AR Per Facility', `${baseUrl}/api/ar-per-facility`, headers);
  testEndpoint('Incomplete Tasks Per Staff', `${baseUrl}/api/incomplete-tasks-per-staff`, headers);
  testEndpoint('Count Notifications', `${baseUrl}/api/count-notifications`, headers);
  
  // Task Management Endpoints
  testEndpoint('Get Tasks (POST)', `${baseUrl}/api/get-tasks`, headers, 'POST', JSON.stringify({ page: 1, limit: 10 }));
  
  // Resident Management Endpoints
  testEndpoint('Residents List', `${baseUrl}/api/residents`, headers);
  
  // Balance Management Endpoints
  testEndpoint('Balances List', `${baseUrl}/api/balances`, headers);
  testEndpoint('Get Balances (POST)', `${baseUrl}/api/get-balances`, headers, 'POST', JSON.stringify({ page: 1, limit: 10 }));
  
  // User and System Endpoints
  testEndpoint('Users (all)', `${baseUrl}/api/users?all=1`, headers);
  testEndpoint('Users', `${baseUrl}/api/users`, headers);
  testEndpoint('Payers', `${baseUrl}/api/payers`, headers);
  testEndpoint('Workflows Name', `${baseUrl}/api/workflows-name?api=true`, headers);
  testEndpoint('Color Label', `${baseUrl}/api/color-label`, headers);
  testEndpoint('Imports', `${baseUrl}/api/imports`, headers);
  testEndpoint('Main Tasks Admin', `${baseUrl}/api/user/main-tasks-admin`, headers);
  testEndpoint('Filters (AR Aging)', `${baseUrl}/api/filters?type=ar-aging`, headers);
  
  // Company Endpoints
  testEndpoint('Company 24 Buckets', `${baseUrl}/api/company-24-buckets`, headers);
  
  console.log(`=== Completed API tests for company: ${companyName} ===`);
}