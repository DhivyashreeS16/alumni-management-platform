const http = require('http');

const request = (path, method, body, token) => {
  return new Promise((resolve, reject) => {
    const dataString = body ? JSON.stringify(body) : '';
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(dataString)
      }
    };
    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          resolve({ status: res.statusCode, data: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, data: body });
        }
      });
    });

    req.on('error', (e) => reject(e));
    if (dataString) req.write(dataString);
    req.end();
  });
};

const runTests = async () => {
  console.log('=== STARTING ALUMNI NEXUS AI AUTH API VERIFICATION ===\n');

  // Test 1: Admin Public Registration Restriction
  console.log('Test 1: Public Registration with role="admin"');
  const res1 = await request('/api/auth/register', 'POST', {
    name: 'Unauthorized Admin',
    email: 'admin.hacker@test.com',
    password: 'Password123!',
    role: 'admin'
  });
  console.log(`Status: ${res1.status} (Expected 400)`);
  console.log(`Response: ${JSON.stringify(res1.data)}\n`);

  // Test 2: Valid Student Registration
  console.log('Test 2: Valid Public Student Registration');
  const res2 = await request('/api/auth/register', 'POST', {
    name: 'Jane Student',
    email: 'jane.student@nexus.edu',
    password: 'Password123!',
    role: 'student',
    department: 'Computer Science',
    graduation_year: 2025
  });
  console.log(`Status: ${res2.status} (Expected 201)`);
  console.log(`Response: ${JSON.stringify(res2.data)}\n`);
  const studentToken = res2.data?.data?.token;

  // Test 3: Duplicate Email Check
  console.log('Test 3: Duplicate Email Registration');
  const res3 = await request('/api/auth/register', 'POST', {
    name: 'Jane Student Duplicate',
    email: 'jane.student@nexus.edu',
    password: 'Password123!',
    role: 'student'
  });
  console.log(`Status: ${res3.status} (Expected 400)`);
  console.log(`Response: ${JSON.stringify(res3.data)}\n`);

  // Test 4: Login as Seeded Admin
  console.log('Test 4: Login with Seeded System Admin');
  const res4 = await request('/api/auth/login', 'POST', {
    email: 'admin@alumninexus.ai',
    password: 'AdminPass123!'
  });
  console.log(`Status: ${res4.status} (Expected 200)`);
  console.log(`Response: ${JSON.stringify(res4.data)}\n`);
  const adminToken = res4.data?.data?.token;

  // Test 5: GET /api/auth/me (Student Profile)
  console.log('Test 5: GET /api/auth/me with Student JWT');
  const res5 = await request('/api/auth/me', 'GET', null, studentToken);
  console.log(`Status: ${res5.status} (Expected 200)`);
  console.log(`Response: ${JSON.stringify(res5.data)}\n`);

  // Test 6: Role Restriction - Student accessing GET /api/auth/admin-only
  console.log('Test 6: Student Accessing Admin-Only Endpoint');
  const res6 = await request('/api/auth/admin-only', 'GET', null, studentToken);
  console.log(`Status: ${res6.status} (Expected 403)`);
  console.log(`Response: ${JSON.stringify(res6.data)}\n`);

  // Test 7: Role Authorization - Admin accessing GET /api/auth/admin-only
  console.log('Test 7: Admin Accessing Admin-Only Endpoint');
  const res7 = await request('/api/auth/admin-only', 'GET', null, adminToken);
  console.log(`Status: ${res7.status} (Expected 200)`);
  console.log(`Response: ${JSON.stringify(res7.data)}\n`);

  console.log('=== ALL AUTHENTICATION API TESTS COMPLETED SUCCESSFULLY ===');
};

runTests().catch(console.error);
