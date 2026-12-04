const { findResumeByUserId, saveOrUpdateResume, deleteResumeByUserId } = require('../models/resumeModel');
const { findAnalysisByUserId, saveOrUpdateAnalysis } = require('../models/analysisModel');
const { extractTextFromPdf, detectSkills } = require('../utils/skillDetector');

/**
 * POST /api/resume/upload
 * Authenticated Student uploads/replaces PDF resume
 */
const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        status: 'error',
        message: 'No PDF resume file uploaded. Please select a valid PDF file.'
      });
    }

    const savedResume = await saveOrUpdateResume({
      userId: req.user.id,
      originalFilename: req.file.originalname,
      storedFilename: req.file.filename,
      filePath: req.file.path,
      fileSize: req.file.size
    });

    return res.status(200).json({
      status: 'success',
      message: 'Resume uploaded successfully',
      resume: {
        id: savedResume.id,
        original_filename: savedResume.original_filename,
        file_size: savedResume.file_size,
        uploaded_at: savedResume.uploaded_at
      }
    });
  } catch (error) {
    console.error('Resume Upload Controller Error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to process resume upload.'
    });
  }
};

/**
 * GET /api/resume/me
 * Returns authenticated student's resume metadata
 */
const getMyResume = async (req, res) => {
  try {
    const resume = await findResumeByUserId(req.user.id);
    if (!resume) {
      return res.status(200).json({
        status: 'success',
        resume: null
      });
    }

    return res.status(200).json({
      status: 'success',
      resume: {
        id: resume.id,
        original_filename: resume.original_filename,
        file_size: resume.file_size,
        uploaded_at: resume.uploaded_at
      }
    });
  } catch (error) {
    console.error('Get Resume Controller Error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to retrieve resume metadata.'
    });
  }
};

/**
 * DELETE /api/resume/me
 * Deletes authenticated student's resume
 */
const deleteMyResume = async (req, res) => {
  try {
    const success = await deleteResumeByUserId(req.user.id);
    if (!success) {
      return res.status(404).json({
        status: 'error',
        message: 'No active resume found to delete.'
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Resume deleted successfully'
    });
  } catch (error) {
    console.error('Delete Resume Controller Error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to delete resume.'
    });
  }
};

/**
 * POST /api/resume/analyze
 * Extracts text from uploaded PDF resume, detects skills, stores in MySQL
 */
const analyzeResume = async (req, res) => {
  try {
    const resume = await findResumeByUserId(req.user.id);
    if (!resume) {
      return res.status(400).json({
        status: 'error',
        message: 'No uploaded resume found. Please upload a PDF resume first.'
      });
    }

    // Extract text from PDF file
    const extractedText = await extractTextFromPdf(resume.file_path);
    if (!extractedText || extractedText.trim().length === 0) {
      return res.status(422).json({
        status: 'error',
        message: 'Could not extract text content from the PDF file. The file may be image-only or scanned.'
      });
    }

    // Detect technical & professional skills
    const detectedSkills = detectSkills(extractedText);

    // Save/Update analysis in database
    const savedAnalysis = await saveOrUpdateAnalysis({
      userId: req.user.id,
      resumeId: resume.id,
      extractedText,
      detectedSkills
    });

    // Create real system notification for the student upon successful analysis completion
    const { createNotification } = require('../models/notificationModel');
    await createNotification({
      userId: req.user.id,
      type: 'resume',
      message: 'Your resume analysis has been completed successfully.',
      relatedId: savedAnalysis.id
    }).catch(() => {});

    return res.status(200).json({
      status: 'success',
      message: 'Resume skill analysis completed successfully',
      analysis: {
        id: savedAnalysis.id,
        resume_id: resume.id,
        original_filename: resume.original_filename,
        detected_skills: savedAnalysis.detected_skills,
        skills_count: savedAnalysis.detected_skills.length,
        text_length: extractedText.length,
        analyzed_at: savedAnalysis.analyzed_at
      }
    });
  } catch (error) {
    console.error('Resume Analyze Controller Error:', error);
    return res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to analyze resume.'
    });
  }
};

/**
 * GET /api/resume/analysis/me
 * Retrieves current student's skill analysis results
 */
const getMyAnalysis = async (req, res) => {
  try {
    const resume = await findResumeByUserId(req.user.id);
    const analysis = await findAnalysisByUserId(req.user.id);

    return res.status(200).json({
      status: 'success',
      resume: resume ? { id: resume.id, original_filename: resume.original_filename } : null,
      analysis: analysis ? {
        id: analysis.id,
        detected_skills: analysis.detected_skills,
        skills_count: analysis.detected_skills.length,
        analyzed_at: analysis.analyzed_at
      } : null
    });
  } catch (error) {
    console.error('Get Resume Analysis Controller Error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to retrieve resume analysis metadata.'
    });
  }
};

module.exports = {
  uploadResume,
  getMyResume,
  deleteMyResume,
  analyzeResume,
  getMyAnalysis
};
