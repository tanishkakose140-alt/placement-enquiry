const express = require('express');
const router = express.Router();
const driveController = require('../controllers/driveController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');

// Get drives is open to authenticated users (students and admins)
router.get('/', verifyToken, driveController.getAllDrives);
router.get('/:id', verifyToken, driveController.getDriveById);

// Admin-only management endpoints
router.post('/', verifyToken, requireRole('admin'), driveController.createDrive);
router.put('/:id', verifyToken, requireRole('admin'), driveController.updateDrive);
router.delete('/:id', verifyToken, requireRole('admin'), driveController.deleteDrive);

module.exports = router;
