import http from 'k6/http';
import { check } from 'k6';
import auth from './auth.js';

export const options = {
  vus: 1,
  duration: '10s',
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

  // General (4 endpoints)
  testEndpoint('Company 24 Buckets', `${baseUrl}/api/company-24-buckets`, headers, 'GET');
  testEndpoint('Payers', `${baseUrl}/api/payers`, headers, 'GET');
  testEndpoint('Powerbi Payer Types', `${baseUrl}/api/powerbi-payer-types`, headers, 'GET');
  testEndpoint('Facilities', `${baseUrl}/api/facilities?enabled=1`, headers, 'GET');

  // Tasks & Workflows (6 endpoints)
  testEndpoint('User Main Tasks Admin', `${baseUrl}/api/user/main-tasks-admin`, headers, 'GET');
  testEndpoint('Workflows Name', `${baseUrl}/api/workflows-name?api=true`, headers, 'GET');
  testEndpoint('Task Statuses', `${baseUrl}/api/task-statuses?enabled=1`, headers, 'GET');
  testEndpoint('Incomplete Tasks Per Staff', `${baseUrl}/api/incomplete-tasks-per-staff`, headers, 'GET');
  testEndpoint('Tasks Count By Users', `${baseUrl}/api/tasks-count-by-users?roles[0]=staff&roles[1]=admin&period=week`, headers, 'GET');
  testEndpoint('Tasks Count By Users', `${baseUrl}/api/tasks-count-by-users?roles[0]=staff&roles[1]=admin&period=month`, headers, 'GET');

  // Configuration (3 endpoints)
  testEndpoint('Color Label', `${baseUrl}/api/color-label`, headers, 'GET');
  testEndpoint('Count Notifications', `${baseUrl}/api/count-notifications`, headers, 'GET');
  testEndpoint('Settings', `${baseUrl}/api/settings`, headers, 'GET');

  // AR & Billing (16 endpoints)
  testEndpoint('Balance Filters Payers', `${baseUrl}/api/balance-filters/payers`, headers, 'POST', `[]`);
  testEndpoint('AR Total Sum', `${baseUrl}/api/ar-total-sum`, headers, 'GET');
  testEndpoint('AR Per Incomplete Workflow', `${baseUrl}/api/ar-per-incomplete-workflow`, headers, 'GET');
  testEndpoint('AR Buckets Per Incomplete Workflow', `${baseUrl}/api/ar-buckets-per-incomplete-workflow`, headers, 'GET');
  testEndpoint('AR Incomplete Workflow Per Facility', `${baseUrl}/api/ar-incomplete-workflow-per-facility`, headers, 'GET');
  testEndpoint('AR Per Facility', `${baseUrl}/api/ar-per-facility`, headers, 'GET');
  testEndpoint('AR Per Payer', `${baseUrl}/api/ar-per-payer`, headers, 'GET');
  testEndpoint('AR Per Incomplete Task', `${baseUrl}/api/ar-per-incomplete-task`, headers, 'GET');
  testEndpoint('Workflows Name', `${baseUrl}/api/workflows-name?api=true&type=balance`, headers, 'GET');
  testEndpoint('Filters', `${baseUrl}/api/filters?type=ar-aging`, headers, 'GET');
  testEndpoint('Balance Filters Facilities', `${baseUrl}/api/balance-filters/facilities`, headers, 'POST', `[]`);
  testEndpoint('Balance Filters Insurance', `${baseUrl}/api/balance-filters/insurance`, headers, 'POST', `[]`);
  testEndpoint('Balance Filters Payer Types', `${baseUrl}/api/balance-filters/payer_types`, headers, 'POST', `[]`);
  testEndpoint('Get Balances', `${baseUrl}/api/get-balances?page=1&per_page=25&hiddenBuckets=`, headers, 'POST', `{"custom_filter":null,"discharge_date_in":[],"admit_date_in":[]}`);
  testEndpoint('Get Balances', `${baseUrl}/api/get-balances?page=1&per_page=25&facilities[0]=2077&hiddenBuckets=`, headers, 'POST', `{"custom_filter":null,"discharge_date_in":[],"admit_date_in":[]}`);
  testEndpoint('Get Balances', `${baseUrl}/api/get-balances?page=1&per_page=25&facilities[0]=2077&resident=Hines&hiddenBuckets=`, headers, 'POST', `{"custom_filter":null,"discharge_date_in":[],"admit_date_in":[]}`);

  // Reports & Data (2 endpoints)
  testEndpoint('Imports', `${baseUrl}/api/imports`, headers, 'GET');
  testEndpoint('External Reports', `${baseUrl}/api/external-reports`, headers, 'GET');

  // System & Users (2 endpoints)
  testEndpoint('Users', `${baseUrl}/api/users?all=1`, headers, 'GET');
  testEndpoint('Positions', `${baseUrl}/api/positions`, headers, 'GET');
  
  console.log(`=== Completed ${33} API endpoint tests for company: ${companyName} ===`);
}