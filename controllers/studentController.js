const EnquiryModel = require('../models/enquiryModel');
const ApplicationModel = require('../models/applicationModel');
const DriveModel = require('../models/driveModel');
const UserModel = require('../models/userModel');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, '../public/uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer Storage Configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const studentId = req.user.id;
    cb(null, `resume-${studentId}${path.extname(file.originalname)}`);
  }
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      const err = new Error('Only PDF files are allowed');
      err.status = 400;
      cb(err, false);
    }
  },
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
}).single('resume');

const studentController = {
  submitEnquiry: async (req, res) => {
    try {
      const { subject, message } = req.body;
      if (!subject || !message) {
        return res.status(400).json({ error: 'Subject and message are required' });
      }

      const newEnquiry = await EnquiryModel.create({
        student_id: req.user.id,
        subject,
        message
      });

      res.status(201).json({ message: 'Enquiry submitted successfully', enquiry: newEnquiry });
    } catch (error) {
      console.error('Submit enquiry error:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },

  getMyEnquiries: async (req, res) => {
    try {
      const enquiries = await EnquiryModel.getByStudentId(req.user.id);
      res.status(200).json({ enquiries });
    } catch (error) {
      console.error('Get student enquiries error:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },

  applyToDrive: async (req, res) => {
    try {
      const { drive_id } = req.body;
      if (!drive_id) {
        return res.status(400).json({ error: 'Drive ID is required' });
      }

      // Fetch student details to verify CGPA eligibility
      const student = await UserModel.findById(req.user.id);
      if (!student) {
        return res.status(404).json({ error: 'Student not found' });
      }

      if (student.cgpa === null || student.cgpa === undefined) {
        return res.status(400).json({ error: 'Please update your CGPA in your profile before applying' });
      }

      // Fetch drive details to verify eligibility criteria
      const drive = await DriveModel.findById(drive_id);
      if (!drive) {
        return res.status(404).json({ error: 'Placement drive not found' });
      }

      if (drive.status !== 'active') {
        return res.status(400).json({ error: `Cannot apply. Drive status is '${drive.status}' (must be 'active')` });
      }

      // If drive eligibility exists, verify CGPA
      if (drive.eligibility_criteria) {
        const regex = /([0-9]+(\.[0-9]+)?)/;
        const match = drive.eligibility_criteria.match(regex);
        if (match) {
          const minCgpa = parseFloat(match[1]);
          if (minCgpa > 0 && minCgpa <= 10 && student.cgpa < minCgpa) {
            return res.status(400).json({
              error: `Eligibility criteria not met. Required minimum CGPA is ${minCgpa}, but your CGPA is ${student.cgpa}.`
            });
          }
        }
      }

      // Attempt application
      try {
        const application = await ApplicationModel.create({
          drive_id: parseInt(drive_id),
          student_id: req.user.id
        });
        res.status(201).json({ message: 'Applied to placement drive successfully', application });
      } catch (err) {
        if (err.message && err.message.includes('UNIQUE constraint failed')) {
          return res.status(400).json({ error: 'You have already applied for this placement drive' });
        }
        throw err;
      }
    } catch (error) {
      console.error('Apply to drive error:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },

  getMyApplications: async (req, res) => {
    try {
      const applications = await ApplicationModel.getByStudentId(req.user.id);
      res.status(200).json({ applications });
    } catch (error) {
      console.error('Get student applications error:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },

  uploadResume: (req, res) => {
    upload(req, res, async (err) => {
      if (err) {
        return res.status(400).json({ error: err.message });
      }
      if (!req.file) {
        return res.status(400).json({ error: 'Please select a PDF file to upload' });
      }

      try {
        const resumeUrl = `/uploads/${req.file.filename}`;
        
        // Update user model with new resume url
        const user = await UserModel.findById(req.user.id);
        const profileData = {
          phone: user.phone,
          department: user.department,
          cgpa: user.cgpa,
          resume_url: resumeUrl
        };
        
        await UserModel.updateProfile(req.user.id, profileData);
        res.status(200).json({ message: 'Resume PDF uploaded successfully!', resumeUrl });
      } catch (error) {
        console.error('Upload resume error:', error);
        res.status(500).json({ error: 'Internal Server Error' });
      }
    });
  }
};

module.exports = studentController;
