const http = require('http');
const fs = require('fs');
const path = require('path');
const { calculateSkillMatch } = require('./utils/skillMatcher');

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

const uploadFileRequest = (filePath, token) => {
  return new Promise((resolve, reject) => {
    const boundary = '----WebKitFormBoundary' + Math.random().toString(36).substring(2);
    const fileName = path.basename(filePath);
    const fileContent = fs.readFileSync(filePath);

    let header = `--${boundary}\r\n`;
    header += `Content-Disposition: form-data; name="resume"; filename="${fileName}"\r\n`;
    header += `Content-Type: application/pdf\r\n\r\n`;

    const footer = `\r\n--${boundary}--\r\n`;

    const fullPayload = Buffer.concat([
      Buffer.from(header, 'utf8'),
      fileContent,
      Buffer.from(footer, 'utf8')
    ]);

    const options = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/resume/upload',
      method: 'POST',
      headers: {
        'Content-Type': `multipart/form-data; boundary=${boundary}`,
        'Content-Length': fullPayload.length,
        'Authorization': `Bearer ${token}`
      }
    };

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
    req.write(fullPayload);
    req.end();
  });
};

const runTests = async () => {
  console.log('================================================================');
  console.log('    STEP 2: REAL ALUMNI-STUDENT SKILL MATCHING VERIFICATION     ');
  console.log('================================================================\n');

  // --- UNIT TESTS ---
  console.log('--- 1. Testing calculateSkillMatch Algorithm ---');
  const testStudentSkills = ['Python', 'React', 'SQL'];
  
  // Case A: 100% Match
  const alumFull = ['python', 'React', 'sql', 'Docker', 'AWS'];
  const resFull = calculateSkillMatch(testStudentSkills, alumFull);
  console.log('Case A (100% Student Skill Match):', resFull);
  if (resFull.match_percentage !== 100 || resFull.matched_skills.length !== 3 || resFull.skills_to_learn.length !== 2) {
    throw new Error('Case A calculation failed!');
  }
  console.log('✅ Case A passed (100% match, 3 matched, 2 to learn).\n');

  // Case B: 67% Match (2 of 3)
  const alumPartial = ['Python', 'React', 'GraphQL'];
  const resPartial = calculateSkillMatch(testStudentSkills, alumPartial);
  console.log('Case B (67% Match):', resPartial);
  if (resPartial.match_percentage !== 67 || resPartial.matched_skills.length !== 2 || resPartial.missing_skills.length !== 1) {
    throw new Error('Case B calculation failed!');
  }
  console.log('✅ Case B passed (67% match, 2 matched, 1 missing, 1 to learn).\n');

  // Case C: 0% Match (No overlap)
  const alumNone = ['Ruby', 'C#', 'ASP.NET'];
  const resNone = calculateSkillMatch(testStudentSkills, alumNone);
  console.log('Case C (0% Match):', resNone);
  if (resNone.match_percentage !== 0 || resNone.matched_skills.length !== 0 || resNone.missing_skills.length !== 3) {
    throw new Error('Case C calculation failed!');
  }
  console.log('✅ Case C passed (0% match, 0 matched, 3 missing).\n');

  // Case D: Alumni with no skills added
  const resEmpty = calculateSkillMatch(testStudentSkills, []);
  console.log('Case D (Empty Alumni Skills):', resEmpty);
  if (resEmpty.match_percentage !== 0 || resEmpty.matched_skills.length !== 0) {
    throw new Error('Case D calculation failed!');
  }
  console.log('✅ Case D passed.\n');

  // --- API INTEGRATION TESTS ---
  console.log('--- 2. End-to-End API Recommendation Integration ---');
  const timestamp = Date.now();

  // Step 2.1: Register real student
  console.log('Registering test student...');
  const studentEmail = `student.matching.${timestamp}@example.com`;
  const regStudent = await request('/api/auth/register', 'POST', {
    name: 'Dhivyashree S',
    email: studentEmail,
    password: 'Password123!',
    role: 'student',
    department: 'Computer Science and Engineering',
    graduation_year: 2028
  });
  const studentToken = regStudent.data?.data?.token;
  const studentId = regStudent.data?.data?.user?.id;
  console.log(`✅ Student registered (ID: ${studentId}).`);

  // Step 2.2: Test GET recommendations when student has no resume analysis yet
  console.log('Fetching recommendations before resume analysis...');
  const recBeforeAnalysis = await request('/api/recommendations/alumni', 'GET', null, studentToken);
  console.log(`Status: ${recBeforeAnalysis.status}, has_analysis: ${recBeforeAnalysis.data?.data?.has_analysis}`);
  if (recBeforeAnalysis.data?.data?.has_analysis !== false) {
    throw new Error('Expected has_analysis: false before resume upload!');
  }
  console.log('✅ Verified: Returns has_analysis: false when no skills analyzed yet.\n');

  // Step 2.3: Upload real PDF resume
  console.log('Uploading real PDF resume...');
  const samplePdfPath = path.join(__dirname, 'uploads', 'resumes', 'resume_3_1787551654776-407158330.pdf');
  const uploadRes = await uploadFileRequest(samplePdfPath, studentToken);
  console.log(`Upload status: ${uploadRes.status}, filename: ${uploadRes.data?.resume?.original_filename}`);
  if (uploadRes.status !== 200) {
    throw new Error(`Upload failed: ${JSON.stringify(uploadRes.data)}`);
  }
  console.log('✅ Resume uploaded successfully.\n');

  // Step 2.4: Trigger real PDF resume analysis
  console.log('Triggering real PDF resume analysis (POST /api/resume/analyze)...');
  const analyzeRes = await request('/api/resume/analyze', 'POST', null, studentToken);
  console.log(`Analyze status: ${analyzeRes.status}`);
  const extractedSkills = analyzeRes.data?.analysis?.detected_skills || [];
  console.log(`Detected Skills from PDF (${extractedSkills.length}):`, extractedSkills);
  if (extractedSkills.length === 0) {
    throw new Error('Expected detected skills from resume analysis!');
  }
  console.log('✅ Resume analyzed and skills detected.\n');

  // Step 2.5: Register 3 real alumni accounts with distinct skill sets
  console.log('Registering 3 real alumni accounts with distinct skill sets...');
  
  // Alum 1: High Match with extracted skills (e.g. Python, Java, Node.js, Express.js, MySQL, MongoDB)
  const alum1Email = `alum1.${timestamp}@example.com`;
  const regAlum1 = await request('/api/auth/register', 'POST', {
    name: 'Alan Turing',
    email: alum1Email,
    password: 'Password123!',
    role: 'alumni',
    department: 'Computer Science',
    graduation_year: 2018,
    company: 'AI Research Lab'
  });
  const alum1Token = regAlum1.data?.data?.token;
  const alum1Skills = [...extractedSkills, 'PyTorch', 'TensorFlow'];
  await request('/api/alumni/skills', 'PUT', { skills: alum1Skills }, alum1Token);
  console.log(`✅ Alum 1 (Alan Turing) saved skills matching 100% of student skills + extras.`);

  // Alum 2: Partial Match (e.g. only 2 of extracted skills)
  const alum2Email = `alum2.${timestamp}@example.com`;
  const regAlum2 = await request('/api/auth/register', 'POST', {
    name: 'Grace Hopper',
    email: alum2Email,
    password: 'Password123!',
    role: 'alumni',
    department: 'Software Engineering',
    graduation_year: 2019,
    company: 'Cloud Corp'
  });
  const alum2Token = regAlum2.data?.data?.token;
  const alum2Skills = extractedSkills.slice(0, 2).concat(['Kubernetes', 'Go', 'AWS']);
  await request('/api/alumni/skills', 'PUT', { skills: alum2Skills }, alum2Token);
  console.log(`✅ Alum 2 (Grace Hopper) saved skills with partial match.`);

  // Alum 3: 0% Match
  const alum3Email = `alum3.${timestamp}@example.com`;
  const regAlum3 = await request('/api/auth/register', 'POST', {
    name: 'Claude Shannon',
    email: alum3Email,
    password: 'Password123!',
    role: 'alumni',
    department: 'Cybersecurity',
    graduation_year: 2017,
    company: 'SecuriNet'
  });
  const alum3Token = regAlum3.data?.data?.token;
  await request('/api/alumni/skills', 'PUT', { skills: ['Rust', 'Assembly', 'Cryptography', 'Embedded C'] }, alum3Token);
  console.log(`✅ Alum 3 (Claude Shannon) saved skills with 0% overlap.\n`);

  // Step 2.6: Call GET /api/recommendations/alumni
  console.log('Calling GET /api/recommendations/alumni for student...');
  const recRes = await request('/api/recommendations/alumni', 'GET', null, studentToken);
  console.log(`Status: ${recRes.status}`);
  const recs = recRes.data?.data?.recommendations || [];
  console.log(`Total alumni recommendations: ${recs.length}`);

  // Find our test alumni in the recommendations list
  const turingRec = recs.find((r) => r.name === 'Alan Turing');
  const hopperRec = recs.find((r) => r.name === 'Grace Hopper');
  const shannonRec = recs.find((r) => r.name === 'Claude Shannon');

  console.log('\nMatch Results:');
  console.log(`- Alan Turing: ${turingRec?.match_percentage}% (Matched: ${JSON.stringify(turingRec?.matched_skills)}, Missing: ${JSON.stringify(turingRec?.missing_skills)}, To Learn: ${JSON.stringify(turingRec?.skills_to_learn)})`);
  console.log(`- Grace Hopper: ${hopperRec?.match_percentage}% (Matched: ${JSON.stringify(hopperRec?.matched_skills)}, Missing: ${JSON.stringify(hopperRec?.missing_skills)}, To Learn: ${JSON.stringify(hopperRec?.skills_to_learn)})`);
  console.log(`- Claude Shannon: ${shannonRec?.match_percentage}% (Matched: ${JSON.stringify(shannonRec?.matched_skills)}, Missing: ${JSON.stringify(shannonRec?.missing_skills)}, To Learn: ${JSON.stringify(shannonRec?.skills_to_learn)})`);

  if (!turingRec || turingRec.match_percentage !== 100) {
    throw new Error(`Expected Turing to have 100% match, got ${turingRec?.match_percentage}`);
  }
  if (!hopperRec || hopperRec.match_percentage <= 0 || hopperRec.match_percentage >= 100) {
    throw new Error(`Expected Hopper to have partial match, got ${hopperRec?.match_percentage}`);
  }
  if (!shannonRec || shannonRec.match_percentage !== 0) {
    throw new Error(`Expected Shannon to have 0% match, got ${shannonRec?.match_percentage}`);
  }

  // Verify Ranking Order: Turing (100%) must appear before Hopper which appears before Shannon (0%)
  const turingIdx = recs.findIndex((r) => r.name === 'Alan Turing');
  const hopperIdx = recs.findIndex((r) => r.name === 'Grace Hopper');
  const shannonIdx = recs.findIndex((r) => r.name === 'Claude Shannon');

  console.log(`\nRank Indices: Turing #${turingIdx + 1}, Hopper #${hopperIdx + 1}, Shannon #${shannonIdx + 1}`);
  if (turingIdx >= hopperIdx || hopperIdx >= shannonIdx) {
    throw new Error('Recommendations are not sorted in descending order of match percentage!');
  }
  console.log('✅ Verified: Ranked in strictly descending order of real skill match score.');

  console.log('\n================================================================');
  console.log('   🎉 ALL REAL SKILL MATCHING ENGINE TESTS PASSED WITH 100% SUCCESS  ');
  console.log('================================================================');
  process.exit(0);
};

runTests().catch((err) => {
  console.error('❌ Verification failed:', err);
  process.exit(1);
});
