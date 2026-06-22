const express = require('express');
const router = express.Router();
const companyController = require('../controllers/companyController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');

// Get all companies is open to authenticated users (so students can see company details in drives)
router.get('/', verifyToken, companyController.getAllCompanies);
router.get('/:id', verifyToken, companyController.getCompanyById);

// Admin-only management endpoints
router.post('/', verifyToken, requireRole('admin'), companyController.createCompany);
router.put('/:id', verifyToken, requireRole('admin'), companyController.updateCompany);
router.delete('/:id', verifyToken, requireRole('admin'), companyController.deleteCompany);

module.exports = router;
