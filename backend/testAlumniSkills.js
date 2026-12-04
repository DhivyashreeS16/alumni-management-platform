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
      let responseBody = '';
      res.on('data', (chunk) => (responseBody += chunk));
      res.on('end', () => {
        try {
          const parsed = JSON.parse(responseBody);
          resolve({ status: res.statusCode, data: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, data: responseBody });
        }
      });
    });

    req.on('error', (e) => reject(e));
    if (dataString) req.write(dataString);
    req.end();
  });
};

const runVerification = async () => {
  console.log('================================================================');
  console.log('       STEP 1: ALUMNI SKILLS MANAGEMENT API VERIFICATION       ');
  console.log('================================================================\n');

  const testAlumniEmail = `alumni.test.${Date.now()}@example.com`;
  const testStudentEmail = `student.test.${Date.now()}@example.com`;

  // Step 1: Register real alumni
  console.log('1. Registering a real Alumni user...');
  const regAlumniRes = await request('/api/auth/register', 'POST', {
    name: 'Dr. Alex Vance',
    email: testAlumniEmail,
    password: 'AlumniPassword123!',
    role: 'alumni',
    department: 'Computer Science',
    graduation_year: 2018,
    company: 'Quantum Tech'
  });
  console.log(`Status: ${regAlumniRes.status}`);
  const alumniToken = regAlumniRes.data?.data?.token;
  if (!alumniToken) {
    throw new Error(`Failed to get alumni token: ${JSON.stringify(regAlumniRes.data)}`);
  }
  console.log('✅ Alumni registered & token obtained successfully.\n');

  // Step 2: Register student user for security test
  console.log('2. Registering a Student user for security/RBAC testing...');
  const regStudentRes = await request('/api/auth/register', 'POST', {
    name: 'Sam Student',
    email: testStudentEmail,
    password: 'StudentPassword123!',
    role: 'student',
    department: 'Information Science',
    graduation_year: 2026
  });
  const studentToken = regStudentRes.data?.data?.token;
  console.log(`Status: ${regStudentRes.status}`);
  console.log('✅ Student user registered.\n');

  // Step 3: GET /api/alumni/skills for newly registered alumni (Must be empty array [])
  console.log('3. GET /api/alumni/skills (Initial state - Must return empty array [])...');
  const initialSkillsRes = await request('/api/alumni/skills', 'GET', null, alumniToken);
  console.log(`Status: ${initialSkillsRes.status} (Expected 200)`);
  console.log(`Response Data:`, JSON.stringify(initialSkillsRes.data));
  if (Array.isArray(initialSkillsRes.data?.data?.skills) && initialSkillsRes.data.data.skills.length === 0) {
    console.log('✅ Verified: No dummy skills exist; returns [] initially.\n');
  } else {
    throw new Error('Initial skills was not an empty array!');
  }

  // Step 4: PUT /api/alumni/skills with whitespace, duplicates, empty strings
  console.log('4. PUT /api/alumni/skills with [ "  Python  ", "SQL", "React", "python", "Machine Learning", "" ]...');
  const saveSkillsRes = await request(
    '/api/alumni/skills',
    'PUT',
    {
      skills: ['  Python  ', 'SQL', 'React', 'python', 'Machine Learning', '']
    },
    alumniToken
  );
  console.log(`Status: ${saveSkillsRes.status} (Expected 200)`);
  console.log(`Response Message: "${saveSkillsRes.data?.message}" (Expected "Skills updated successfully.")`);
  console.log(`Saved Skills:`, JSON.stringify(saveSkillsRes.data?.data?.skills));
  const expectedSkills = ['Python', 'SQL', 'React', 'Machine Learning'];
  const actualSkills = saveSkillsRes.data?.data?.skills || [];
  if (
    actualSkills.length === expectedSkills.length &&
    actualSkills.every((s, idx) => s === expectedSkills[idx])
  ) {
    console.log('✅ Verified: Skills trimmed, empty values removed, case-insensitive duplicate "python" eliminated, readable casing preserved.\n');
  } else {
    throw new Error(`Sanitized skills mismatch! Expected: ${JSON.stringify(expectedSkills)}, Got: ${JSON.stringify(actualSkills)}`);
  }

  // Step 5: GET /api/alumni/skills to verify persistent state
  console.log('5. GET /api/alumni/skills (Verify persistence)...');
  const getSkillsRes = await request('/api/alumni/skills', 'GET', null, alumniToken);
  console.log(`Status: ${getSkillsRes.status} (Expected 200)`);
  console.log(`Retrieved Skills:`, JSON.stringify(getSkillsRes.data?.data?.skills));
  if (JSON.stringify(getSkillsRes.data?.data?.skills) === JSON.stringify(expectedSkills)) {
    console.log('✅ Verified: Saved skills correctly persisted.\n');
  } else {
    throw new Error('Retrieved skills do not match saved skills!');
  }

  // Step 6: PUT /api/alumni/skills to remove a skill (e.g. remove "SQL")
  console.log('6. PUT /api/alumni/skills (Removing "SQL")...');
  const updateSkillsRes = await request(
    '/api/alumni/skills',
    'PUT',
    { skills: ['Python', 'React', 'Machine Learning'] },
    alumniToken
  );
  console.log(`Status: ${updateSkillsRes.status} (Expected 200)`);
  console.log(`Updated Skills:`, JSON.stringify(updateSkillsRes.data?.data?.skills));
  if (JSON.stringify(updateSkillsRes.data?.data?.skills) === JSON.stringify(['Python', 'React', 'Machine Learning'])) {
    console.log('✅ Verified: Skill removal successfully applied and returned.\n');
  } else {
    throw new Error('Skill removal failed!');
  }

  // Step 7: Security check - Student token accessing GET /api/alumni/skills
  console.log('7. Security Test: Student token accessing GET /api/alumni/skills (Expected 403 Forbidden)...');
  const studentAccessRes = await request('/api/alumni/skills', 'GET', null, studentToken);
  console.log(`Status: ${studentAccessRes.status} (Expected 403)`);
  console.log(`Response:`, JSON.stringify(studentAccessRes.data));
  if (studentAccessRes.status === 403) {
    console.log('✅ Verified: Role-based access control blocks non-alumni access.\n');
  } else {
    throw new Error(`Expected 403 Forbidden for student, got ${studentAccessRes.status}`);
  }

  // Step 8: Security check - Unauthenticated access
  console.log('8. Security Test: Unauthenticated GET /api/alumni/skills (Expected 401 Unauthorized)...');
  const unauthRes = await request('/api/alumni/skills', 'GET', null, null);
  console.log(`Status: ${unauthRes.status} (Expected 401)`);
  if (unauthRes.status === 401) {
    console.log('✅ Verified: Unauthenticated requests are blocked.\n');
  } else {
    throw new Error(`Expected 401 Unauthorized, got ${unauthRes.status}`);
  }

  // Step 9: Validation check - Invalid payload (e.g. string instead of array)
  console.log('9. Validation Test: Invalid payload { skills: "Python" } (Expected 400 Bad Request)...');
  const invalidRes = await request('/api/alumni/skills', 'PUT', { skills: 'Python' }, alumniToken);
  console.log(`Status: ${invalidRes.status} (Expected 400)`);
  if (invalidRes.status === 400) {
    console.log('✅ Verified: Invalid payload rejected with 400 Bad Request.\n');
  } else {
    throw new Error(`Expected 400 Bad Request, got ${invalidRes.status}`);
  }

  console.log('================================================================');
  console.log('    🎉 ALL ALUMNI SKILLS MANAGEMENT TESTS PASSED WITH 100% SUCCESS    ');
  console.log('================================================================');
  process.exit(0);
};

runVerification().catch((err) => {
  console.error('❌ Verification failed:', err);
  process.exit(1);
});
