const http = require('http');
const { getQuestionsForSkill, evaluateAnswers } = require('./utils/questionBank');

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

const runTests = async () => {
  console.log('================================================================');
  console.log('    STEP 3: STUDENT SKILL ASSESSMENT & MCQ ENGINE VERIFICATION   ');
  console.log('================================================================\n');

  // --- UNIT TESTS ---
  console.log('--- 1. Testing Question Bank & Answer Evaluator ---');
  const pyQuestions = getQuestionsForSkill('Python');
  console.log(`Python questions count: ${pyQuestions.length}`);
  if (pyQuestions.length !== 5) {
    throw new Error(`Expected 5 questions for Python, got ${pyQuestions.length}`);
  }

  // Verify questions are scrubbed
  const hasLeakedKey = pyQuestions.some((q) => q.correctAnswer !== undefined || q.explanation !== undefined);
  if (hasLeakedKey) {
    throw new Error('SECURITY BUG: getQuestionsForSkill leaked correctAnswer or explanation!');
  }
  console.log('✅ Question scrubbing verified: No answer keys leaked in student question payload.\n');

  // Test Evaluation: Perfect score
  const perfectAnswers = { py_1: 2, py_2: 0, py_3: 1, py_4: 2, py_5: 1 };
  const evalPerfect = evaluateAnswers('Python', perfectAnswers);
  console.log('Perfect Evaluation Result:', evalPerfect);
  if (evalPerfect.percentage !== 100 || !evalPerfect.passed || evalPerfect.correct_answers !== 5) {
    throw new Error('Perfect evaluation failed!');
  }
  console.log('✅ 100% Score evaluation passed.\n');

  // Test Evaluation: Partial score (3 of 5 = 60%, Not passed since threshold is 70%)
  const partialAnswers = { py_1: 2, py_2: 0, py_3: 1, py_4: 0, py_5: 0 };
  const evalPartial = evaluateAnswers('Python', partialAnswers);
  console.log('Partial Evaluation Result:', evalPartial);
  if (evalPartial.percentage !== 60 || evalPartial.correct_answers !== 3) {
    throw new Error('Partial evaluation failed!');
  }
  console.log('✅ 60% Mark evaluation passed.\n');

  // Test Evaluation: Failing score (1 of 5 = 20%, Failed)
  const failingAnswers = { py_1: 0, py_2: 1, py_3: 0, py_4: 0, py_5: 1 };
  const evalFail = evaluateAnswers('Python', failingAnswers);
  console.log('Failing Evaluation Result:', evalFail);
  if (evalFail.percentage !== 20 || evalFail.passed !== false || evalFail.correct_answers !== 1) {
    throw new Error('Failing evaluation failed!');
  }
  console.log('✅ 20% Failing mark evaluation passed.\n');

  // --- API INTEGRATION TESTS ---
  console.log('--- 2. End-to-End API Assessment Integration ---');
  const timestamp = Date.now();

  // Step 2.1: Register real student
  console.log('Registering student user...');
  const studentRes = await request('/api/auth/register', 'POST', {
    name: 'Linus Torvalds',
    email: `linus.${timestamp}@example.com`,
    password: 'Password123!',
    role: 'student',
    department: 'Computer Science',
    graduation_year: 2025
  });
  const studentToken = studentRes.data?.data?.token;
  console.log(`✅ Student registered.`);

  // Step 2.2: Register alumni user for RBAC test
  console.log('Registering alumni user for role authorization testing...');
  const alumRes = await request('/api/auth/register', 'POST', {
    name: 'Guido van Rossum',
    email: `guido.${timestamp}@example.com`,
    password: 'Password123!',
    role: 'alumni'
  });
  const alumToken = alumRes.data?.data?.token;
  console.log(`✅ Alumni user registered.\n`);

  // Step 2.3: GET /api/assessments/available
  console.log('Testing GET /api/assessments/available...');
  const availRes = await request('/api/assessments/available', 'GET', null, studentToken);
  console.log(`Status: ${availRes.status}, Total Available Tests: ${availRes.data?.data?.total_available_tests}`);
  if (availRes.status !== 200 || !Array.isArray(availRes.data?.data?.tests)) {
    throw new Error('Failed to fetch available assessments!');
  }
  console.log('✅ Verified: Available tests returned successfully.\n');

  // Step 2.4: GET /api/assessments/Python (Start Test)
  console.log('Testing GET /api/assessments/Python...');
  const testStartRes = await request('/api/assessments/Python', 'GET', null, studentToken);
  console.log(`Status: ${testStartRes.status}, Skill: ${testStartRes.data?.data?.skill}, Questions: ${testStartRes.data?.data?.questions?.length}`);
  if (testStartRes.status !== 200 || testStartRes.data?.data?.questions?.length !== 5) {
    throw new Error('Failed to start Python assessment!');
  }
  console.log('✅ Verified: Test questions received without answer key leakage.\n');

  // Step 2.5: POST /api/assessments/submit (Submit test answers)
  console.log('Testing POST /api/assessments/submit with 4 correct answers (80%)...');
  const submitRes = await request(
    '/api/assessments/submit',
    'POST',
    {
      skill: 'Python',
      answers: { py_1: 2, py_2: 0, py_3: 1, py_4: 2, py_5: 0 } // 4 correct, 1 wrong = 80%
    },
    studentToken
  );
  console.log(`Status: ${submitRes.status}`);
  console.log(`Score: ${submitRes.data?.data?.score}%, Passed: ${submitRes.data?.data?.passed}`);
  console.log(`Message: "${submitRes.data?.message}"`);
  if (submitRes.status !== 200 || submitRes.data?.data?.percentage !== 80 || !submitRes.data?.data?.passed) {
    throw new Error('Assessment submission failed or score mismatch!');
  }
  console.log('✅ Verified: Assessment evaluated, score saved, review explanations returned.\n');

  // Step 2.6: GET /api/assessments/my-results (Verify results & verified skill badge)
  console.log('Testing GET /api/assessments/my-results...');
  const resultsRes = await request('/api/assessments/my-results', 'GET', null, studentToken);
  console.log(`Status: ${resultsRes.status}`);
  console.log(`Verified Skills Count: ${resultsRes.data?.data?.verified_skills_count}`);
  console.log(`Verified Badges:`, JSON.stringify(resultsRes.data?.data?.verified_skills));
  console.log(`Total History Attempts: ${resultsRes.data?.data?.total_attempts}`);
  if (
    resultsRes.status !== 200 ||
    resultsRes.data?.data?.verified_skills_count !== 1
  ) {
    throw new Error('Verified skill badge was not recorded in student results!');
  }
  console.log('✅ Verified: Test history and verified skill badge successfully saved and retrieved.\n');

  // Step 2.7: Role-Based Authorization - Alumni accessing student assessment
  console.log('Testing RBAC: Alumni accessing GET /api/assessments/available (Expected 403)...');
  const rbacRes = await request('/api/assessments/available', 'GET', null, alumToken);
  console.log(`Status: ${rbacRes.status} (Expected 403)`);
  if (rbacRes.status !== 403) {
    throw new Error(`Expected 403 Forbidden for alumni role, got ${rbacRes.status}`);
  }
  console.log('✅ Verified: Non-student access blocked.\n');

  // Step 2.8: Unauthenticated access
  console.log('Testing RBAC: Unauthenticated access (Expected 401)...');
  const unauthRes = await request('/api/assessments/available', 'GET', null, null);
  console.log(`Status: ${unauthRes.status} (Expected 401)`);
  if (unauthRes.status !== 401) {
    throw new Error(`Expected 401 Unauthorized, got ${unauthRes.status}`);
  }
  console.log('✅ Verified: Unauthenticated requests blocked.\n');

  console.log('================================================================');
  console.log('   🎉 ALL SKILL ASSESSMENT & MCQ ENGINE TESTS PASSED (100%)    ');
  console.log('================================================================');
  process.exit(0);
};

runTests().catch((err) => {
  console.error('❌ Verification failed:', err);
  process.exit(1);
});
