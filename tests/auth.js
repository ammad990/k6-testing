import http from 'k6/http';
import { check } from 'k6';

// 2-step authentication: login + company selection
export default function auth(companyName = null) {
  const baseUrl = __ENV.BASE_URL
  const email = __ENV.TEST_USER_EMAIL
  const password = __ENV.TEST_USER_PASSWORD
  const defaultCompanyName = __ENV.COMPANY_NAME || 'Testing Company for QA'

  // Check if the baseUrl is set
  if (!baseUrl) {
    throw new Error('BASE_URL is not set');
  }
  // Check if the email is set
  if (!email) {
    throw new Error('TEST_USER_EMAIL is not set');
  }
  // Check if the password is set
  if (!password) {
    throw new Error('TEST_USER_PASSWORD is not set');
  }

  console.log(`Step 1: Logging in at: ${baseUrl}`);
  const loginData = {
    email: email,
    password: password,
  };
  
  // Determine if this is a staging/production environment
  const isHttps = baseUrl.startsWith('https://');
  const domain = baseUrl.replace('https://api.', '').replace('http://api.', '');
  
  // Create headers that match successful curl request
  const loginHeaders = {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36',
  };
  
  // Add CORS headers for HTTPS environments (staging/production)
  if (isHttps) {
    loginHeaders['Origin'] = baseUrl.replace('api.', '');
    loginHeaders['Referer'] = baseUrl.replace('api.', '') + '/';
    loginHeaders['Accept-Language'] = 'en-US,en;q=0.9';
    loginHeaders['Cache-Control'] = 'no-cache';
    loginHeaders['Connection'] = 'keep-alive';
    loginHeaders['Pragma'] = 'no-cache';
    loginHeaders['Sec-Fetch-Dest'] = 'empty';
    loginHeaders['Sec-Fetch-Mode'] = 'cors';
    loginHeaders['Sec-Fetch-Site'] = 'same-site';
  }
  
  const loginResponse = http.post(`${baseUrl}/api/login`, JSON.stringify(loginData), {
    headers: loginHeaders,
  });
  console.log(`Login response status: ${loginResponse.status}`);
  console.log(`Login response body: ${loginResponse.body.substring(0, 200)}...`);

  check(loginResponse, {
    'login status is 200': (r) => r.status === 200,
    'login returns JSON': (r) => r.headers['Content-Type'] && r.headers['Content-Type'].includes('application/json'),
  });

  if (loginResponse.status !== 200) {
    throw new Error('Initial login failed, cannot proceed with test');
  }

  let token;
  try {
    const loginBody = JSON.parse(loginResponse.body);
    token = loginBody.data?.token;
    if (!token) {
      throw new Error('No token found in login response');
    }
    console.log('Step 1: Token obtained successfully!');
  } catch (e) {
    console.error('Failed to parse login response:', e);
    throw new Error('Failed to parse login response');
  }

  // Step 2: Select company
  const targetCompany = companyName || defaultCompanyName;
  console.log(`Step 2: Selecting company: ${targetCompany}`);
  
  const companyData = {
    company_name: targetCompany
  };
  
  // Create headers for company selection (include auth token)
  const companyHeaders = {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36',
  };
  
  // Add CORS headers for HTTPS environments (staging/production)
  if (isHttps) {
    companyHeaders['Origin'] = baseUrl.replace('api.', '');
    companyHeaders['Referer'] = baseUrl.replace('api.', '') + '/';
    companyHeaders['Accept-Language'] = 'en-US,en;q=0.9';
    companyHeaders['Cache-Control'] = 'no-cache';
    companyHeaders['Connection'] = 'keep-alive';
    companyHeaders['Pragma'] = 'no-cache';
    companyHeaders['Sec-Fetch-Dest'] = 'empty';
    companyHeaders['Sec-Fetch-Mode'] = 'cors';
    companyHeaders['Sec-Fetch-Site'] = 'same-site';
  }
  
  const companyResponse = http.post(`${baseUrl}/api/login/sub-company`, JSON.stringify(companyData), {
    headers: companyHeaders,
  });
  
  console.log(`Company selection response status: ${companyResponse.status}`);
  console.log(`Company selection response body: ${companyResponse.body.substring(0, 200)}...`);

  check(companyResponse, {
    'company selection status is 200': (r) => r.status === 200,
    'company selection returns JSON': (r) => r.headers['Content-Type'] && r.headers['Content-Type'].includes('application/json'),
  });

  if (companyResponse.status !== 200) {
    throw new Error(`Company selection failed for: ${targetCompany}`);
  }

  let companyInfo;
  try {
    companyInfo = JSON.parse(companyResponse.body);
    console.log(`Step 2: Company selected successfully: ${targetCompany}`);
  } catch (e) {
    console.error('Failed to parse company response:', e);
    throw new Error('Failed to parse company response');
  }

  return { 
    baseUrl, 
    token, 
    companyName: targetCompany,
    companyInfo: companyInfo
  };
}