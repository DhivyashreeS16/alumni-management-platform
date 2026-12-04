/**
 * Automated Verification Suite for Step 2
 * Skill Test Gate, Private Alumni Matching, and Admin Visibility
 */
const { app } = require('./server');
const http = require('http');
const generateToken = require('./utils/generateToken');


// Import models
const { saveOrUpdateAnalysis } = require('./models/analysisModel');
const { updateAlumniSkillsByUserId } = require('./models/alumniModel');
const { createUser } = require('./models/userModel');



async function runStep2Verification() {
  console.log('====================================================');
  console.log('  STARTING STEP 2 VERIFICATION SUITE');
  console.log('====================================================\n');

  let passedTests = 0;
  let totalTests = 0;

  const assert = (condition, testName) => {
    totalTests++;
    if (condition) {
      console.log(`  ✅ PASS: ${testName}`);
      passedTests++;
    } else {
      console.error(`  ❌ FAIL: ${testName}`);
      process.exitCode = 1;
    }
  };

  // Start HTTP server on random port
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;

  const api = {
    get: async (path, token) => {
      const res = await fetch(`${baseUrl}${path}`, {
        method: 'GET',
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      const data = await res.json().catch(() => ({}));
      return { status: res.status, body: data };
    },
    post: async (path, body, token) => {
      const res = await fetch(`${baseUrl}${path}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify(body)
      });
      const data = await res.json().catch(() => ({}));
      return { status: res.status, body: data };
    },
    put: async (path, body, token) => {
      const res = await fetch(`${baseUrl}${path}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify(body)
      });
      const data = await res.json().catch(() => ({}));
      return { status: res.status, body: data };
    }
  };

  try {
    // 1. Setup Test Users
    console.log('[Setup] Creating test users...');
    const studentUser = await createUser({
      name: 'Alice Student',
      email: `alice_${Date.now()}@alumninexus.ai`,
      password: 'Password123!',
      role: 'student',
      department: 'Computer Science',
      graduation_year: 2025
    });

    const student2User = await createUser({
      name: 'Bob Unpassed',
      email: `bob_${Date.now()}@alumninexus.ai`,
      password: 'Password123!',
      role: 'student',
      department: 'Computer Science',
      graduation_year: 2026
    });

    const alumniUser1 = await createUser({
      name: 'David Mentor',
      email: `david_${Date.now()}@alumninexus.ai`,
      password: 'Password123!',
      role: 'alumni',
      department: 'Computer Science',
      company: 'TechCorp AI'
    });

    const alumniUser2 = await createUser({
      name: 'Emma Design',
      email: `emma_${Date.now()}@alumninexus.ai`,
      password: 'Password123!',
      role: 'alumni',
      department: 'Civil Engineering',
      company: 'BuildCo'
    });

    const alumniUserNoSkills = await createUser({
      name: 'Frank EmptySkills',
      email: `frank_${Date.now()}@alumninexus.ai`,
      password: 'Password123!',
      role: 'alumni',
      department: 'Computer Science',
      company: 'NoSkills Inc'
    });

    const adminUser = await createUser({
      name: 'Super Admin',
      email: `admin_${Date.now()}@alumninexus.ai`,
      password: 'Password123!',
      role: 'admin'
    });

    // Save Alumni Profiles with skills
    await updateAlumniSkillsByUserId(alumniUser1.id, ['Python', 'SQL', 'React', 'Docker']);
    await updateAlumniSkillsByUserId(alumniUser2.id, ['AutoCAD', 'Structural Analysis', 'Project Management']);


    // Student 1 detected resume skills: Python, React, SQL, Machine Learning (4 total)
    await saveOrUpdateAnalysis({
      userId: studentUser.id,
      resumeId: 1,
      extractedText: 'Python React SQL Machine Learning experience',
      detectedSkills: ['Python', 'React', 'SQL', 'Machine Learning']
    });

    // Student 2 detected resume skills: Python, JavaScript
    await saveOrUpdateAnalysis({
      userId: student2User.id,
      resumeId: 2,
      extractedText: 'Python JavaScript development experience',
      detectedSkills: ['Python', 'JavaScript']
    });

    const studentToken = generateToken({ id: studentUser.id, role: 'student', email: studentUser.email });
    const student2Token = generateToken({ id: student2User.id, role: 'student', email: student2User.email });
    const alumni1Token = generateToken({ id: alumniUser1.id, role: 'alumni', email: alumniUser1.email });
    const adminToken = generateToken({ id: adminUser.id, role: 'admin', email: adminUser.email });

    // TEST 1: Privacy Check - Role Middleware and Route Authorization
    console.log('\n--- TEST 1: Privacy & Route Access Enforcement ---');
    const alumniStudentListRes = await api.get('/api/admin/users', alumni1Token);
    assert(alumniStudentListRes.status === 403, 'Alumni cannot access Admin/General User Directory (403 Forbidden)');

    const studentAdminListRes = await api.get('/api/admin/users', studentToken);
    assert(studentAdminListRes.status === 403, 'Student cannot access Admin/General User Directory (403 Forbidden)');

    const adminUsersRes = await api.get('/api/admin/users', adminToken);
    assert(adminUsersRes.status === 200 && adminUsersRes.body.data.users.length > 0, 'Admin can view all platform users (200 OK)');

    // TEST 2: Dynamic Resume-Based Assessment Generation
    console.log('\n--- TEST 2: Dynamic Resume-Based Assessment Generation ---');
    const resumeTestRes = await api.get('/api/assessments/resume-test', studentToken);
    assert(resumeTestRes.status === 200, 'Student can fetch dynamic Resume Skills Assessment (200 OK)');
    assert(Array.isArray(resumeTestRes.body.data?.questions) && resumeTestRes.body.data.questions.length > 0, 'Test contains questions tailored to detected resume skills');
    assert(resumeTestRes.body.data?.passing_score_percentage === 70, 'Centralized passing threshold is 70%');
    assert(resumeTestRes.body.data?.questions[0].correct_answer === undefined, 'Sanitized questions do NOT leak answers to student');

    // TEST 3: Pre-Assessment Connection & Recommendation Gate
    console.log('\n--- TEST 3: Pre-Assessment Connection & Recommendation Gate ---');
    // Student 2 has NOT taken or passed test
    const unpassedRecsRes = await api.get('/api/recommendations/alumni', student2Token);
    assert(unpassedRecsRes.status === 200, 'Recommendations endpoint responds 200');
    assert(unpassedRecsRes.body.data.has_passed_assessment === false, 'Student has_passed_assessment is false');
    assert(unpassedRecsRes.body.data.recommendations.length === 0, 'Unpassed student receives 0 alumni recommendations');

    // Attempting to send connection request without passing test -> 403 Forbidden
    const unpassedConnRes = await api.post('/api/connections/request', { alumni_id: alumniUser1.id }, student2Token);
    assert(unpassedConnRes.status === 403, 'Unpassed student is blocked from sending connection requests (403 Forbidden)');
    assert(unpassedConnRes.body.message.includes('Complete and pass the skill assessment'), 'Proper gate rejection message returned');

    // TEST 4: Assessment Failure (< 70%)
    console.log('\n--- TEST 4: Assessment Failure Handling (< 70%) ---');
    // Student 2 submits wrong answers (score 0%)
    const failSubmitRes = await api.post('/api/assessments/submit', {
      skill: 'Python',
      answers: { 'py-1': 99, 'py-2': 99, 'py-3': 99, 'py-4': 99, 'py-5': 99 }
    }, student2Token);
    assert(failSubmitRes.status === 200, 'Assessment submission processed (200 OK)');
    assert(failSubmitRes.body.data.passed === false, 'Score < 70% marks passed = false');
    assert(failSubmitRes.body.message.includes('Skill assessment not passed'), 'Clear failure message returned to student');

    // TEST 5: Assessment Pass (>= 70%)
    console.log('\n--- TEST 5: Assessment Passing Flow (>= 70%) ---');
    // Student 1 submits Python test with all correct answers
    const passSubmitRes = await api.post('/api/assessments/submit', {
      skill: 'Python',
      answers: {
        'py_1': 1,
        'py_2': 0,
        'py_3': 1,
        'py_4': 2,
        'py_5': 1
      }
    }, studentToken);

    assert(passSubmitRes.status === 200, 'Passing assessment submission processed (200 OK)');
    assert(passSubmitRes.body.data.score >= 70, `Score is ${passSubmitRes.body.data.score}% (>= 70%)`);
    assert(passSubmitRes.body.data.passed === true, 'Assessment marked passed = true');
    assert(passSubmitRes.body.message.includes('Skill assessment passed successfully'), 'Success message confirms alumni connection unlock');

    // TEST 6: Skill-Based Alumni Matching & Privacy
    console.log('\n--- TEST 6: Skill-Based Alumni Matching & Privacy ---');
    const passedRecsRes = await api.get('/api/recommendations/alumni', studentToken);
    assert(passedRecsRes.status === 200, 'Passed student fetches recommendations (200 OK)');
    assert(passedRecsRes.body.data.has_passed_assessment === true, 'has_passed_assessment is true');
    assert(passedRecsRes.body.data.recommendations.length > 0, 'Passed student receives matched alumni recommendations');

    const matchedAlumni = passedRecsRes.body.data.recommendations.find((r) => r.id === alumniUser1.id);
    assert(Boolean(matchedAlumni), 'Alumni with matching skills (David Mentor) is recommended');
    assert(matchedAlumni.matched_skills.includes('Python') && matchedAlumni.matched_skills.includes('React'), 'Matched skills accurately identified');

    // Match calculation: Student has [Python, React, SQL, Machine Learning] (4), Alumni has [Python, SQL, React, Docker] -> matched = 3. 3/4 = 75%
    assert(matchedAlumni.match_percentage === 75, `Accurate match percentage calculated (Expected 75%, Got ${matchedAlumni.match_percentage}%)`);

    // Verify non-matching alumni is NOT recommended
    const nonMatchedAlumni = passedRecsRes.body.data.recommendations.find((r) => r.id === alumniUser2.id);
    assert(!nonMatchedAlumni, 'Alumni with 0 matching skills (Emma Design - Civil) is excluded');

    // Verify alumni with NO saved skills is NOT recommended
    const emptySkillsAlumni = passedRecsRes.body.data.recommendations.find((r) => r.id === alumniUserNoSkills.id);
    assert(!emptySkillsAlumni, 'Alumni with NO saved skills is excluded');

    // TEST 7: Connection Request Gate & Alumni Workflow
    console.log('\n--- TEST 7: Connection Request Workflow ---');
    // Passed student requests connection with matched alumni
    const sendConnRes = await api.post('/api/connections/request', { alumni_id: alumniUser1.id }, studentToken);
    assert(sendConnRes.status === 201, 'Passed student successfully sends connection request to matched alumni (201 Created)');

    // Duplicate request prevention
    const duplicateConnRes = await api.post('/api/connections/request', { alumni_id: alumniUser1.id }, studentToken);
    assert(duplicateConnRes.status === 400, 'Duplicate connection request is rejected (400 Bad Request)');

    // Attempting to connect with non-matched alumni -> rejected
    const nonMatchConnRes = await api.post('/api/connections/request', { alumni_id: alumniUser2.id }, studentToken);
    assert(nonMatchConnRes.status === 400, 'Connection request to non-matching alumni is rejected');

    // Alumni views received requests
    const alumniReceivedRes = await api.get('/api/connections/received', alumni1Token);
    assert(alumniReceivedRes.status === 200 && alumniReceivedRes.body.data.requests.length > 0, 'Alumni receives connection request from student');

    const requestId = alumniReceivedRes.body.data.requests[0].id;

    // Alumni accepts request
    const acceptRes = await api.put(`/api/connections/${requestId}/accept`, {}, alumni1Token);
    assert(acceptRes.status === 200 && acceptRes.body.data.request.status === 'accepted', 'Alumni successfully accepts connection request');

    // TEST 8: Admin Visibility & Oversight
    console.log('\n--- TEST 8: Admin Oversight Endpoints ---');
    const adminAssessmentsRes = await api.get('/api/admin/assessments', adminToken);
    assert(adminAssessmentsRes.status === 200, 'Admin can fetch all student assessments (200 OK)');
    assert(adminAssessmentsRes.body.data.assessments.length >= 2, 'Admin sees all student test attempts (passed & failed)');
    assert(typeof adminAssessmentsRes.body.data.stats.pass_rate_percentage === 'number', 'Admin receives assessment pass rate metrics');

    const adminConnectionsRes = await api.get('/api/admin/connections', adminToken);
    assert(adminConnectionsRes.status === 200, 'Admin can fetch all connection requests (200 OK)');
    assert(adminConnectionsRes.body.data.connections.length >= 1, 'Admin sees real student-alumni connection records with statuses');

    const adminMatchesRes = await api.get('/api/admin/matches', adminToken);
    assert(adminMatchesRes.status === 200, 'Admin can fetch skill match overview (200 OK)');
    assert(Array.isArray(adminMatchesRes.body.data.match_overview), 'Admin receives student-alumni skill matching overview');

    console.log('\n====================================================');
    console.log(`  VERIFICATION RESULTS: ${passedTests}/${totalTests} TESTS PASSED`);
    console.log('====================================================\n');

    if (passedTests === totalTests) {
      console.log('🎉 ALL STEP 2 VERIFICATION TESTS PASSED SUCCESSFULLY!\n');
    }
  } catch (error) {
    console.error('Fatal error during verification:', error);
    process.exitCode = 1;
  } finally {
    server.close();
  }
}

if (require.main === module) {
  runStep2Verification().then(() => {
    process.exit(process.exitCode || 0);
  });
}

module.exports = { runStep2Verification };
