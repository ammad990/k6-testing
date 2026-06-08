#!/usr/bin/env node

/**
 * K6 Studio Script Converter
 * 
 * Converts K6 Studio generated scripts into clean, reusable tests that use our
 * authentication framework instead of hardcoded credentials and JWT tokens.
 * 
 * Usage: node scripts/convert-k6-script.js <input-file> [output-file]
 */

const fs = require('fs');
const path = require('path');

// Parse command line arguments
const args = process.argv.slice(2);
if (args.length === 0) {
  console.error('Usage: node scripts/convert-k6-script.js <input-file>');
  console.error('Example: node scripts/convert-k6-script.js tests-to-convert/color-filter-script.js');
  console.error('Output will be automatically generated as tests/color-filter-test.js');
  process.exit(1);
}

const inputFile = args[0];

// Auto-generate output filename
// Extract base name from input file (remove path and -script suffix)
const inputBaseName = path.basename(inputFile, '.js').replace('-script', '');
const outputFile = `tests/${inputBaseName}-test.js`;

if (!fs.existsSync(inputFile)) {
  console.error(`Error: Input file "${inputFile}" does not exist.`);
  process.exit(1);
}

console.log(`🔄 Converting K6 Studio script: ${inputFile}`);
console.log(`📝 Output file: ${outputFile}`);

// Read and parse the input script
const scriptContent = fs.readFileSync(inputFile, 'utf8');

// Extract API endpoints (ignoring OPTIONS requests and auth endpoints)
// Handle both single-line and multi-line request formats
const endpoints = new Map();

// Pattern 1: Single line format - url = http.url`...`; resp = http.request("METHOD", url, body?, params);
const singleLineRegex = /url = http\.url`([^`]+)`;\s*resp = http\.request\("(GET|POST|PUT|DELETE)", url(?:, ([^,]+))?(?:, params)?/g;

// Pattern 2: Multi-line format 
// url = http.url`...`;
// resp = http.request(
//   "METHOD",
//   url,
//   `body`,
//   params,
// );
const multiLineRegex = /url = http\.url`([^`]+)`;\s*resp = http\.request\(\s*"(GET|POST|PUT|DELETE)",\s*url,\s*(`[^`]*`),\s*params,?\s*\);/gs;

// Process single-line format
let match;
while ((match = singleLineRegex.exec(scriptContent)) !== null) {
  const [, url, method, body] = match;
  processEndpoint(url, method, body);
}

// Process multi-line format
while ((match = multiLineRegex.exec(scriptContent)) !== null) {
  const [, url, method, body] = match;
  processEndpoint(url, method, body);
}

function processEndpoint(url, method, body) {
  // Skip authentication endpoints (they're handled by our auth.js)
  if (url.includes('/api/login')) return;
  
  // Skip report-token endpoints (they require specific tokens)
  if (url.includes('/api/report-token/')) return;
  
  // Extract just the API path from the URL
  const apiPath = url.replace(/^https?:\/\/[^\/]+/, '');
  
  // Skip endpoints with dynamic UUIDs (they won't work without specific IDs)
  const uuidRegex = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;
  if (uuidRegex.test(apiPath)) {
    return;
  }
  
  // Create endpoint key for deduplication
  const key = `${method} ${apiPath}`;
  if (!endpoints.has(key)) {
    endpoints.set(key, {
      method,
      path: apiPath,
      name: generateEndpointName(apiPath),
      body: body && body !== 'null' && body !== 'null,' ? body : null,
      category: categorizeEndpoint(apiPath)
    });
  }
}

console.log(`📊 Found ${endpoints.size} unique API endpoints`);

// Group endpoints by category
const categories = {};
for (const endpoint of endpoints.values()) {
  if (!categories[endpoint.category]) {
    categories[endpoint.category] = [];
  }
  categories[endpoint.category].push(endpoint);
}

// Display endpoint summary
console.log('\n📋 Endpoint Summary:');
for (const [category, endpointList] of Object.entries(categories)) {
  console.log(`  ${category}: ${endpointList.length} endpoints`);
}

// Generate the converted test script
const convertedScript = generateTestScript(categories);

// Write the output file
fs.writeFileSync(outputFile, convertedScript);

console.log('\n✅ Conversion completed successfully!');
console.log(`📁 Generated file: ${outputFile}`);

// Extract test name from output file for runner guidance
const testName = path.basename(outputFile, '.js').replace('-test', '');
console.log('\nTo run the converted test:');
console.log(`  ./scripts/run-tests.sh ${testName}`);

/**
 * Generate a descriptive name for an API endpoint
 */
function generateEndpointName(apiPath) {
  // Remove /api/ prefix and clean up the path
  let name = apiPath.replace(/^\/api\//, '');
  
  // Handle query parameters
  if (name.includes('?')) {
    name = name.split('?')[0];
  }
  
  // Replace UUIDs and numeric IDs with placeholders for cleaner names
  name = name.replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, '{uuid}');
  name = name.replace(/\/\d+/g, '/{id}');
  
  // Convert kebab-case and snake_case to title case
  name = name
    .split(/[-_\/]/)
    .map(word => {
      // Don't capitalize placeholders
      if (word === '{uuid}' || word === '{id}') return word;
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ');
    
  // Handle special cases
  name = name.replace(/^Ar /, 'AR ');
  name = name.replace(/Api$/, '');
  name = name.replace(/24 Buckets/, '24 Buckets');
  name = name.replace(/{uuid}/g, '');
  name = name.replace(/{id}/g, '');
  
  return name.trim();
}

/**
 * Categorize an API endpoint based on its path
 */
function categorizeEndpoint(apiPath) {
  const path = apiPath.toLowerCase();
  
  if (path.includes('ar-') || path.includes('balance')) {
    return 'AR & Billing';
  } else if (path.includes('task') || path.includes('workflow')) {
    return 'Tasks & Workflows';
  } else if (path.includes('resident') || path.includes('patient')) {
    return 'Residents';
  } else if (path.includes('user') || path.includes('position') || path.includes('facility')) {
    return 'System & Users';
  } else if (path.includes('report') || path.includes('import') || path.includes('external')) {
    return 'Reports & Data';
  } else if (path.includes('filter') || path.includes('search')) {
    return 'Filters & Search';
  } else if (path.includes('setting') || path.includes('config') || path.includes('color') || path.includes('notification')) {
    return 'Configuration';
  } else {
    return 'General';
  }
}

/**
 * Generate the complete test script
 */
function generateTestScript(categories) {
  const totalEndpoints = Object.values(categories).reduce((sum, endpoints) => sum + endpoints.length, 0);
  
  return `import http from 'k6/http';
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
  
  console.log(\`Auth successful - Company: \${authResult.companyName}\`);
  console.log(\`Testing \${${totalEndpoints}} API endpoints across \${${Object.keys(categories).length}} categories\`);
  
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
    [\`\${name} status is 200\`]: (r) => r.status === 200,
  });
  
  if (response.status === 200) {
    console.log(\`✅ \${name}: \${response.status}\`);
  } else {
    console.log(\`❌ \${name}: \${response.status} - Body: \${response.body.substring(0, 100)}...\`);
  }
  
  return response;
}

export default function ({ baseUrl, token, companyName, companyInfo }) {
  console.log(\`=== Running converted K6 Studio test for company: \${companyName} ===\`);
  
  // Determine if this is a staging/production environment
  const isHttps = baseUrl.startsWith('https://');
  
  // Create headers that match our authentication framework
  const headers = {
    'Authorization': \`Bearer \${token}\`,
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

${Object.entries(categories).map(([category, endpoints]) => 
  `  // ${category} (${endpoints.length} endpoint${endpoints.length !== 1 ? 's' : ''})
${endpoints.map(endpoint => {
    const bodyParam = endpoint.body ? `, ${endpoint.body}` : '';
    return `  testEndpoint('${endpoint.name}', \`\${baseUrl}${endpoint.path}\`, headers, '${endpoint.method}'${bodyParam});`;
  }).join('\n')}`
).join('\n\n')}
  
  console.log(\`=== Completed \${${totalEndpoints}} API endpoint tests for company: \${companyName} ===\`);
}`;
}