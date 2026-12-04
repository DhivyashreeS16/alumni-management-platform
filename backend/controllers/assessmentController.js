const { findAnalysisByUserId } = require('../models/analysisModel');
const {
  saveAssessmentResult,
  getAssessmentsByStudentId,
  getLatestAssessmentByStudentId,
  getLatestAssessmentsByStudentId,
  hasStudentPassedAssessment,
  getLatestPassedAssessment
} = require('../models/assessmentModel');
const {
  PASSING_SCORE_PERCENTAGE,
  TOTAL_ASSESSMENT_QUESTIONS,
  generateAssessmentForResumeSkills,
  getQuestionsForSkill,
  evaluateAssessmentAnswers,
  evaluateAnswers
} = require('../utils/questionBank');
const { createNotification } = require('../models/notificationModel');

/**
 * GET /api/assessments/available (or GET /api/assessments)
 * Fetch the single 20-question skill assessment tailored to student's real detected resume skills
 */
const getAvailableAssessments = async (req, res, next) => {
  try {
    const studentId = req.user.id;

    // 1. Fetch student's real detected skills from resume analysis
    const analysis = await findAnalysisByUserId(studentId);
    const detectedSkills = analysis && Array.isArray(analysis.detected_skills)
      ? analysis.detected_skills
      : [];

    const hasResumeAnalysis = Boolean(analysis && detectedSkills.length > 0);
    const latestAssessment = await getLatestAssessmentByStudentId(studentId);
    const hasPassed = await hasStudentPassedAssessment(studentId);

    // 2. Generate the single 20-question test based on detected skills (if available)
    const testPayload = hasResumeAnalysis
      ? generateAssessmentForResumeSkills(detectedSkills)
      : null;

    return res.status(200).json({
      status: 'success',
      data: {
        has_analysis: hasResumeAnalysis,
        has_resume_analysis: hasResumeAnalysis,
        has_passed_assessment: hasPassed,
        latest_assessment: latestAssessment,
        student_skills: detectedSkills,
        detected_skills: detectedSkills,
        detected_skills_count: detectedSkills.length,
        title: 'Skill Assessment',
        description: 'Your assessment is based on the skills identified from your uploaded resume.',
        total_questions: TOTAL_ASSESSMENT_QUESTIONS,
        passing_score_percentage: PASSING_SCORE_PERCENTAGE,
        passing_score_required: 14,
        assessment: testPayload,
        questions: testPayload?.questions || [],
        // Backward compatibility properties
        total_available_tests: 1,
        tests: hasResumeAnalysis ? [
          {
            skill: 'Resume Skills Assessment',
            is_resume_skill: true,
            total_questions: TOTAL_ASSESSMENT_QUESTIONS,
            passing_score_percentage: PASSING_SCORE_PERCENTAGE,
            has_attempted: Boolean(latestAssessment),
            last_score: latestAssessment ? latestAssessment.percentage : null,
            is_verified: hasPassed,
            last_completed_at: latestAssessment ? latestAssessment.completed_at : null
          }
        ] : []
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/assessments/resume-test
 * Generate the single 20-question MCQ assessment based directly on student's real resume skills
 */
const getResumeSkillsTest = async (req, res, next) => {
  try {
    const studentId = req.user.id;
    const analysis = await findAnalysisByUserId(studentId);
    const detectedSkills = analysis && Array.isArray(analysis.detected_skills)
      ? analysis.detected_skills
      : [];

    if (detectedSkills.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: 'No resume skills found. Please upload and analyze your resume first to generate your skill assessment.'
      });
    }

    const testPayload = generateAssessmentForResumeSkills(detectedSkills);

    return res.status(200).json({
      status: 'success',
      data: testPayload
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/assessments/:skill
 * Start assessment session (returns 20 questions based on real resume skills)
 */
const getSkillQuestions = async (req, res, next) => {
  try {
    return getResumeSkillsTest(req, res, next);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/assessments/submit
 * Evaluate student's submitted 20-question answers, record result, return review
 */
const submitAssessment = async (req, res, next) => {
  try {
    const studentId = req.user.id;
    const { answers, question_ids, skill = 'Resume Skills Assessment' } = req.body;

    if (!answers || typeof answers !== 'object') {
      return res.status(400).json({
        status: 'error',
        message: 'Answers object is required (mapping question IDs to chosen option indices).'
      });
    }

    // 1. Evaluate answers securely on server
    const evalResult = evaluateAssessmentAnswers(answers, question_ids);

    // 2. Save single assessment result in database
    const savedRecord = await saveAssessmentResult({
      studentId,
      skill,
      score: evalResult.score,
      totalQuestions: evalResult.total_questions, // 20
      correctAnswers: evalResult.correct_answers,
      percentage: evalResult.percentage,
      passed: evalResult.passed
    });

    // 3. Create notification for student
    const resultMessage = evalResult.passed
      ? `🎉 Congratulations! You passed the skill assessment with a score of ${evalResult.score}/20 (${evalResult.percentage}%). You can now request a connection with matched alumni!`
      : `Skill assessment completed: You scored ${evalResult.score}/20 (${evalResult.percentage}%). You need at least 70% (14/20) to request a connection with matched alumni.`;

    await createNotification({
      userId: studentId,
      type: 'assessment',
      message: resultMessage,
      relatedId: savedRecord.id
    }).catch(() => {});

    return res.status(200).json({
      status: 'success',
      message: evalResult.passed
        ? 'Congratulations! You passed the skill assessment.'
        : 'You need at least 70% to request a connection with matched alumni.',
      data: {
        assessment_id: savedRecord.id,
        skill: savedRecord.skill,
        score: evalResult.score, // e.g. 15
        total_questions: evalResult.total_questions, // 20
        correct_answers: evalResult.correct_answers, // e.g. 15
        percentage: evalResult.percentage, // e.g. 75
        passed: evalResult.passed, // true/false
        passing_score_percentage: PASSING_SCORE_PERCENTAGE, // 70
        passing_score_required: 14,
        completed_at: savedRecord.completed_at,
        review: evalResult.review
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/assessments/my-results
 * Fetch authenticated student's latest assessment result
 */
const getMyResults = async (req, res, next) => {
  try {
    const studentId = req.user.id;
    const allAttempts = await getAssessmentsByStudentId(studentId);
    const latest = await getLatestAssessmentByStudentId(studentId);
    const hasPassed = await hasStudentPassedAssessment(studentId);
    const latestPassed = await getLatestPassedAssessment(studentId);

    const verifiedSkills = hasPassed && latest
      ? [{ skill: 'Resume Skills', score: latest.percentage, verified_at: latest.completed_at }]
      : [];

    return res.status(200).json({
      status: 'success',
      data: {
        has_passed_assessment: hasPassed,
        latest_assessment: latest,
        latest_passed: latestPassed,
        passing_score_percentage: PASSING_SCORE_PERCENTAGE,
        total_attempts: allAttempts.length,
        verified_skills_count: verifiedSkills.length,
        verified_skills: verifiedSkills,
        history: allAttempts
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAvailableAssessments,
  getResumeSkillsTest,
  getSkillQuestions,
  submitAssessment,
  getMyResults
};

