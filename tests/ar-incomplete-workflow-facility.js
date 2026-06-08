import http from 'k6/http';
import { check } from 'k6';
import auth from './auth.js';

export const options = {
    vus: 1,          // Virtual Users
    iterations: 3,   // Number of times the test runs
};

export function setup() {
    console.log('=== AR Incomplete Workflow Per Facility Test Setup ===');

    // Authenticate and get token + company info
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
    console.log(`=== Running AR Incomplete Workflow Per Facility API test for company: ${companyName} ===`);

    // Determine if HTTPS environment
    const isHttps = baseUrl.startsWith('https://');

    // Create headers for authentication
    const headers = {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36',
    };

    // Optional CORS headers for HTTPS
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

    // API endpoint to test
    const url = `${baseUrl}/api/ar-incomplete-workflow-per-facility`;

    // Run the test
    testEndpoint('AR Incomplete Workflow Per Facility', url, headers);

    console.log(`=== Completed AR Incomplete Workflow Per Facility API test for company: ${companyName} ===`);
}
