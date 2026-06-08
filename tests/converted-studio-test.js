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
  console.log(`Testing ${47} API endpoints across ${8} categories`);
  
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

  // General (5 endpoints)
  testEndpoint('Company 24 Buckets', `${baseUrl}/api/company-24-buckets`, headers, 'GET');
  testEndpoint('Payers', `${baseUrl}/api/payers`, headers, 'GET');
  testEndpoint('Payers Type', `${baseUrl}/api/payers-type`, headers, 'GET');
  testEndpoint('Facilities', `${baseUrl}/api/facilities?enabled=1`, headers, 'GET');
  testEndpoint('Facilities', `${baseUrl}/api/facilities`, headers, 'GET');

  // Tasks & Workflows (15 endpoints)
  testEndpoint('User Main Tasks Admin', `${baseUrl}/api/user/main-tasks-admin`, headers, 'GET');
  testEndpoint('Workflows Name', `${baseUrl}/api/workflows-name?api=true`, headers, 'GET');
  testEndpoint('Task Statuses', `${baseUrl}/api/task-statuses`, headers, 'GET');
  testEndpoint('Incomplete Tasks Per Staff', `${baseUrl}/api/incomplete-tasks-per-staff`, headers, 'GET');
  testEndpoint('Tasks Count By Users', `${baseUrl}/api/tasks-count-by-users?roles[0]=staff&roles[1]=admin&period=week`, headers, 'GET');
  testEndpoint('Tasks Count By Users', `${baseUrl}/api/tasks-count-by-users?roles[0]=staff&roles[1]=admin&period=month`, headers, 'GET');
  testEndpoint('Task Amount', `${baseUrl}/api/task-amount?update=true&filters[owner_in]=[3275]&filters[status_code][0]=1&filters[status_code][1]=2`, headers, 'GET');
  testEndpoint('Filters', `${baseUrl}/api/filters?type=workflows`, headers, 'GET');
  testEndpoint('Workflows Name', `${baseUrl}/api/workflows-name?api=true&attach_association=1`, headers, 'GET');
  testEndpoint('Workflows Name', `${baseUrl}/api/workflows-name?api=true&filter_by_exist=1&attach_association=1`, headers, 'GET');
  testEndpoint('Workflows', `${baseUrl}/api/workflows?page=1&per_page=25&workflow_name=Humana%20Navi%20Adjustment&workflow_name=Humana%20Navi%20Adjustment&workflow_id=1321&statuses[0]=-2&statuses[1]=1&statuses[2]=2`, headers, 'GET');
  testEndpoint('Workflow Template Development Rules', `${baseUrl}/api/workflow-template/development-rules`, headers, 'GET');
  testEndpoint('Workflow Templates', `${baseUrl}/api/workflow-templates`, headers, 'GET');
  testEndpoint('Report Workflow Reports', `${baseUrl}/api/report/workflow-reports`, headers, 'GET');
  testEndpoint('Task Owner Rules', `${baseUrl}/api/task-owner-rules`, headers, 'GET');

  // Configuration (3 endpoints)
  testEndpoint('Color Label', `${baseUrl}/api/color-label`, headers, 'GET');
  testEndpoint('Count Notifications', `${baseUrl}/api/count-notifications`, headers, 'GET');
  testEndpoint('Settings', `${baseUrl}/api/settings`, headers, 'GET');

  // AR & Billing (13 endpoints)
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

  // Reports & Data (4 endpoints)
  testEndpoint('Imports', `${baseUrl}/api/imports`, headers, 'GET');
  testEndpoint('External Reports', `${baseUrl}/api/external-reports`, headers, 'GET');
  testEndpoint('Reports', `${baseUrl}/api/reports`, headers, 'GET');

  // Filters & Search (1 endpoint)
  testEndpoint('Filters', `${baseUrl}/api/filters?type=inbox`, headers, 'GET');

  // System & Users (5 endpoints)
  testEndpoint('Users', `${baseUrl}/api/users`, headers, 'GET');
  testEndpoint('Positions', `${baseUrl}/api/positions`, headers, 'GET');
  testEndpoint('Users', `${baseUrl}/api/users?all=1`, headers, 'GET');
  testEndpoint('Users', `${baseUrl}/api/users?with_deleted=1`, headers, 'GET');
  testEndpoint('Users', `${baseUrl}/api/users?all=1&with_deleted=1`, headers, 'GET');

  // Residents (1 endpoint)
  testEndpoint('Residents', `${baseUrl}/api/residents?page=1&per_page=25`, headers, 'GET');
  
  console.log(`=== Completed ${47} API endpoint tests for company: ${companyName} ===`);
}