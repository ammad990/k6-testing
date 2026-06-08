import http from 'k6/http';
import { check } from 'k6';
import auth from './auth.js';

export const options = {
    vus: 1,
    duration: '5s',
};

export function setup() {
    console.log('=== Task Details Modal Test Setup ===');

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
        console.log(`❌ ${name}: ${response.status} - Body: ${response.body.substring(0, 150)}...`);
    }

    return response;
}
export default function ({ baseUrl, token, companyName, companyInfo }) {
    const taskId = __ENV.TASK_ID || '3911770';
    const facilityId = __ENV.FACILITY_ID || '2248';

    console.log(`=== Running Task Details Modal tests for company: ${companyName} ===`);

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

    let url = `${baseUrl}/api`;
    // Task Details Modal Endpoints
    testEndpoint('Users', `${url}/users?facility_id=${facilityId}`, headers);
    testEndpoint('Task Statuses', `${url}/task-statuses`, headers);
    testEndpoint('Task', `${url}/tasks/${taskId}?categories[0]=Task%20Notes&categories[1]=Task%20Logs&categories[2]=Task%20Attachments&search=`, headers);
    testEndpoint('Task Association', `${url}/task-association/${taskId}`, headers);
    testEndpoint('Task Watched', `${url}/task-watched/${taskId}`, headers, 'PUT');
    
    console.log(`=== Completed Task Details Modal tests for company: ${companyName} ===`);
}