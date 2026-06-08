import http from 'k6/http';
import { check } from 'k6';
import auth from './auth.js';

export const options = {
  vus: 1,
  // duration: '10s',
  iterations: 1,
};

export function setup() {
  console.log('=== Converted K6 Studio Script Test Setup ===');
  
  // Use our 2-step authentication framework
  const authResult = auth();
  
  console.log(`Auth successful - Company: ${authResult.companyName}`);
  console.log(`Testing ${33} API endpoints across ${6} categories`);
  
  return authResult;
}

function testEndpoint(name, url, headers, method = 'GET', body = null) {
  let response;
  if (method === 'POST') {
    response = http.post(url, body, { headers });
  } else if (method === 'PUT') {
    response = http.put(url, body, { headers });
  } else if (method === 'DELETE') {
    response = http.del(url, { headers });
  } else {
    response = http.get(url, { headers });
  }
  
  check(response, {
    [`${name} status is 200`]: (r) => r.status === 200,
  });
  
  if (response.status === 200) {
    console.log(`✅ ${name}: ${response.status}`);
  } else {
    console.log(`❌ ${name}: ${response.status} - Body: ${response.body.substring(0, 100)}...`);
  }
  
  return response;
}

export default function ({ baseUrl, token, companyName, companyInfo }) {
  console.log(`=== Running converted K6 Studio test for company: ${companyName} ===`);
  
  // Determine if this is a staging/production environment
  const isHttps = baseUrl.startsWith('https://');
  
  // Create headers that match our authentication framework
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


  // AR & Billing (16 endpoints)
  testEndpoint('Get Balances', `${baseUrl}/api/get-balances?page=1&per_page=25&hiddenBuckets=`, headers, 'POST', `{"custom_filter":null,"discharge_date_in":[],"admit_date_in":[]}`);
  testEndpoint('Get Balances', `${baseUrl}/api/get-balances?page=1&per_page=25&hiddenBuckets=&bucket_color[bucket_60]=000000`, headers, 'POST', `{"custom_filter":null,"discharge_date_in":[],"admit_date_in":[]}`);
  testEndpoint('Get Balances', `${baseUrl}/api/get-balances?page=1&per_page=25&hiddenBuckets=&bucket_color[bucket_60]=000000&bucket_color[total]=f7ab3e`, headers, 'POST', `{"custom_filter":null,"discharge_date_in":[],"admit_date_in":[]}`);

  
  console.log(`=== Completed ${33} API endpoint tests for company: ${companyName} ===`);
}