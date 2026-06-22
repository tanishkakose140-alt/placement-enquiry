const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');

router.use(verifyToken, requireRole('student'));

router.post('/enquiry', studentController.submitEnquiry);
router.get('/enquiries', studentController.getMyEnquiries);
router.post('/apply', studentController.applyToDrive);
router.get('/applications', studentController.getMyApplications);
router.post('/upload-resume', studentController.uploadResume);

module.exports = router;
