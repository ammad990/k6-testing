import http from 'k6/http';
import { check } from 'k6';
import auth from './auth.js';

export const options = {
    vus: 1,
    duration: '5s',
};

export function setup() {
    console.log('=== Workflows Page Test Setup ===');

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
    let workflowName = __ENV.WORKFLOW_NAME
    const workflowId = __ENV.WORKFLOW_ID
    const perPage = __ENV.PER_PAGE || 25
    const page = __ENV.PAGE || 1

    // Check if the workflow name is set
    if (!workflowName || !workflowId) {
        throw new Error('WORKFLOW_NAME or WORKFLOW_ID is not set');
    }

    workflowName = encodeURIComponent(workflowName)

    console.log(`=== Running Workflows Page APIs for company: ${companyName} ===`);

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
    // Workflow Page Endpoints
    testEndpoint('Workflows Names', `${url}/workflows-name?api=true&attach_association=1`, headers);
    testEndpoint('Facilities (All)', `${url}/facilities?enabled=1`, headers);
    testEndpoint('Filters (Workflows)', `${url}/filters?type=workflows`, headers);
    testEndpoint('Filters (Due Date)', `${url}/workflow-filters/due_date`, headers, 'POST');
    testEndpoint('Filters (Workflows Names)', `${url}/workflows-name?api=true&filter_by_exist=1&attach_association=1`, headers);
    testEndpoint('Task Statuses', `${url}/task-statuses?enabled=1`, headers);
    testEndpoint('Facilities', `${url}/facilities?enabled=1`, headers);
    testEndpoint('Workflows', `${url}/workflows?page=${page}&per_page=${perPage}&workflow_name=${workflowName}&workflow_id=${workflowId}&statuses[0]=2&statuses[1]=1&statuses[2]=0`, headers);
    
    console.log(`=== Completed Workflows Page API tests for company: ${companyName} ===`);
}