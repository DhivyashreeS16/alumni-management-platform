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
  console.log('    STEP 4: HYBRID RECOMMENDATION & RANKING ENGINE VERIFICATION ');
  console.log('================================================================\n');

  const timestamp = Date.now();

  // 1. Register Student
  console.log('1. Registering student user (Department: Computer Science and Engineering)...');
  const studentRes = await request('/api/auth/register', 'POST', {
    name: 'Dennis Ritchie',
    email: `dennis.${timestamp}@example.com`,
    password: 'Password123!',
    role: 'student',
    department: 'Computer Science and Engineering',
    graduation_year: 2025
  });
  const studentToken = studentRes.data?.data?.token;
  console.log('✅ Student registered.');

  // 2. Upload and Analyze Resume for Student
  console.log('\n2. Uploading and analyzing real student resume PDF...');
  const samplePdfPath = path.join(__dirname, 'uploads', 'resumes', 'resume_3_1787551654776-407158330.pdf');
  const uploadRes = await uploadFileRequest(samplePdfPath, studentToken);
  console.log(`Upload Status: ${uploadRes.status}`);

  const analyzeRes = await request('/api/resume/analyze', 'POST', null, studentToken);
  console.log(`Analyze Status: ${analyzeRes.status}`);
  const detectedSkills = analyzeRes.data?.analysis?.detected_skills || [];
  console.log(`Detected Resume Skills (${detectedSkills.length}):`, detectedSkills);

  // 3. Student Takes MCQ Assessments to earn Verified Skill Badges
  console.log('\n3. Student completes MCQ assessments: Python (100%) and JavaScript (80%)...');
  // Python test: 100%
  const pySubmit = await request(
    '/api/assessments/submit',
    'POST',
    { skill: 'Python', answers: { py_1: 2, py_2: 0, py_3: 1, py_4: 2, py_5: 1 } },
    studentToken
  );
  console.log(`Python MCQ Score: ${pySubmit.data?.data?.score}%, Passed: ${pySubmit.data?.data?.passed}`);

  // JavaScript test: 80%
  const jsSubmit = await request(
    '/api/assessments/submit',
    'POST',
    { skill: 'JavaScript', answers: { js_1: 2, js_2: 1, js_3: 0, js_4: 1, js_5: 0 } },
    studentToken
  );
  console.log(`JavaScript MCQ Score: ${jsSubmit.data?.data?.score}%, Passed: ${jsSubmit.data?.data?.passed}`);

  // 4. Register 3 Alumni with different skill sets and departments
  console.log('\n4. Registering 3 Alumni profiles with varying skill alignments and departments...');
  // Alumni 1: Ada Lovelace (CS Dept, Full Match + Verified Skills Synergy)
  const alum1 = await request('/api/auth/register', 'POST', {
    name: 'Ada Lovelace',
    email: `ada.${timestamp}@example.com`,
    password: 'Password123!',
    role: 'alumni',
    department: 'Computer Science and Engineering',
    graduation_year: 2018
  });
  await request('/api/alumni/skills', 'PUT', { skills: detectedSkills }, alum1.data?.data?.token);

  // Alumni 2: Alan Turing (Mechanical Dept, Partial Match + Verified Skills Synergy)
  const alum2 = await request('/api/auth/register', 'POST', {
    name: 'Alan Turing',
    email: `alan.${timestamp}@example.com`,
    password: 'Password123!',
    role: 'alumni',
    department: 'Mechanical Engineering',
    graduation_year: 2019
  });
  await request('/api/alumni/skills', 'PUT', { skills: ['Python', 'JavaScript'] }, alum2.data?.data?.token);

  // Alumni 3: Nikola Tesla (Electrical Dept, 0 Skill Match)
  const alum3 = await request('/api/auth/register', 'POST', {
    name: 'Nikola Tesla',
    email: `nikola.${timestamp}@example.com`,
    password: 'Password123!',
    role: 'alumni',
    department: 'Electrical Engineering',
    graduation_year: 2015
  });
  await request('/api/alumni/skills', 'PUT', { skills: ['Hardware Design', 'Embedded C', 'Robotics'] }, alum3.data?.data?.token);

  console.log('✅ Alumni 1 (Ada Lovelace): Computer Science | Skills: Full Resume Skill Overlap');
  console.log('✅ Alumni 2 (Alan Turing): Mechanical Eng | Skills: Python, JavaScript');
  console.log('✅ Alumni 3 (Nikola Tesla): Electrical Eng | Skills: Hardware Design, Embedded C, Robotics\n');

  // 5. Call Hybrid Recommendation Engine
  console.log('5. Calling GET /api/recommendations/alumni...');
  const recRes = await request('/api/recommendations/alumni', 'GET', null, studentToken);
  console.log(`Status: ${recRes.status}`);
  const recData = recRes.data?.data;
  console.log(`Verified Skills Count: ${recData?.verified_skills_count}`);
  console.log(`Total Matches: ${recData?.total_matches}\n`);

  const recommendations = recData?.recommendations || [];
  console.log('----------------------------------------------------------------');
  console.log('                 HYBRID RANKING RESULTS                         ');
  console.log('----------------------------------------------------------------');
  recommendations.forEach((r, i) => {
    console.log(`Rank #${i + 1}: ${r.name}`);
    console.log(`   Hybrid Score: ${r.hybrid_score}% [${r.ranking_tier}]`);
    console.log(`   Breakdown: Resume Skills=${r.breakdown?.skill_match_score}%, MCQ Synergy=${r.breakdown?.assessment_score}%, Dept Match=${r.breakdown?.department_match}`);
    console.log(`   Matched Skills (${r.matched_skills?.length}): ${r.matched_skills?.join(', ')}`);
    console.log(`   Verified Matched:`, JSON.stringify(r.verified_matched_skills));
    console.log('');
  });

  // Verification Assertions
  if (recommendations.length < 3) {
    throw new Error(`Expected at least 3 recommendations, got ${recommendations.length}`);
  }

  // Check Rank #1: Ada Lovelace
  const rank1 = recommendations.find((r) => r.name === 'Ada Lovelace');
  if (!rank1 || rank1.hybrid_score < 80 || rank1.ranking_tier !== 'Top Match ⭐') {
    throw new Error(`Ada Lovelace expected Top Match ⭐ with hybrid_score >= 80, got ${rank1?.hybrid_score}`);
  }
  if (!rank1.breakdown?.department_match) {
    throw new Error('Ada Lovelace department_match should be true!');
  }
  if (rank1.verified_matched_skills.length !== 2) {
    throw new Error(`Ada Lovelace should have 2 verified matched skills, got ${rank1.verified_matched_skills.length}`);
  }
  console.log('✅ Assertion 1 Passed: Ada Lovelace achieved Top Match ⭐ with Verified Skill Synergy.');

  // Check Rank #2: Alan Turing
  const rank2 = recommendations.find((r) => r.name === 'Alan Turing');
  if (!rank2 || rank2.hybrid_score >= rank1.hybrid_score) {
    throw new Error('Alan Turing hybrid_score should be lower than Ada Lovelace');
  }
  if (rank2.breakdown?.department_match !== false) {
    throw new Error('Alan Turing department_match should be false!');
  }
  console.log('✅ Assertion 2 Passed: Alan Turing ranked appropriately below Ada Lovelace.');

  // Check Rank #3: Nikola Tesla
  const rank3 = recommendations.find((r) => r.name === 'Nikola Tesla');
  if (!rank3 || rank3.hybrid_score >= rank2.hybrid_score) {
    throw new Error('Nikola Tesla should have lowest hybrid score');
  }
  console.log('✅ Assertion 3 Passed: Nikola Tesla has lowest hybrid score.');

  // Check Strict Descending Order
  for (let i = 0; i < recommendations.length - 1; i++) {
    if (recommendations[i].hybrid_score < recommendations[i + 1].hybrid_score) {
      throw new Error(`Ranking violation: Rank #${i + 1} (${recommendations[i].hybrid_score}%) < Rank #${i + 2} (${recommendations[i + 1].hybrid_score}%)`);
    }
  }
  console.log('✅ Assertion 4 Passed: Recommendations are strictly sorted in descending hybrid score order.');

  console.log('\n================================================================');
  console.log(' 🎉 ALL HYBRID RECOMMENDATION & RANKING TESTS PASSED (100%)    ');
  console.log('================================================================');
  process.exit(0);
};

runTests().catch((err) => {
  console.error('❌ Hybrid ranking test failed:', err);
  process.exit(1);
});
