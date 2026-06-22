const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');

router.use(verifyToken, requireRole('admin'));

router.get('/stats', adminController.getStats);
router.get('/enquiries', adminController.getAllEnquiries);
router.post('/enquiry/:id/respond', adminController.respondToEnquiry);
router.get('/applications', adminController.getAllApplications);
router.put('/application/:id/status', adminController.updateApplicationStatus);
router.get('/students', adminController.getAllStudents);

module.exports = router;
