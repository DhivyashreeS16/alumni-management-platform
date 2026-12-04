const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure destination directory backend/uploads/resumes exists
const uploadDir = path.join(__dirname, '..', 'uploads', 'resumes');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer Disk Storage setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const userId = req.user ? req.user.id : 'anon';
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `resume_${userId}_${uniqueSuffix}${ext}`);
  }
});

// Validate MIME type and file extension
const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (file.mimetype === 'application/pdf' && ext === '.pdf') {
    cb(null, true);
  } else {
    const error = new Error('Only PDF files (.pdf) are allowed');
    error.code = 'INVALID_FILE_TYPE';
    cb(error, false);
  }
};

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5 MB limit
  },
  fileFilter
});

// Express middleware wrapper to catch Multer errors gracefully
const uploadSingleResume = (req, res, next) => {
  const handler = upload.single('resume');
  handler(req, res, (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          status: 'error',
          message: 'File size exceeds the 5 MB limit. Please select a smaller PDF file.'
        });
      }
      if (err.code === 'INVALID_FILE_TYPE' || err.message === 'Only PDF files (.pdf) are allowed') {
        return res.status(400).json({
          status: 'error',
          message: 'Invalid file format. Only PDF files (.pdf) are allowed.'
        });
      }
      return res.status(400).json({
        status: 'error',
        message: err.message || 'Error uploading resume file.'
      });
    }
    next();
  });
};

module.exports = {
  uploadSingleResume
};
