const CompanyModel = require('../models/companyModel');

const companyController = {
  createCompany: async (req, res) => {
    try {
      const { name, industry, website, contact_email, contact_phone, address } = req.body;
      if (!name) {
        return res.status(400).json({ error: 'Company name is required' });
      }

      const newCompany = await CompanyModel.create({
        name,
        industry,
        website,
        contact_email,
        contact_phone,
        address
      });

      res.status(201).json({ message: 'Company created successfully', company: newCompany });
    } catch (error) {
      console.error('Create company error:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },

  getAllCompanies: async (req, res) => {
    try {
      const companies = await CompanyModel.getAll();
      res.status(200).json({ companies });
    } catch (error) {
      console.error('Get companies error:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },

  getCompanyById: async (req, res) => {
    try {
      const company = await CompanyModel.findById(req.params.id);
      if (!company) {
        return res.status(404).json({ error: 'Company not found' });
      }
      res.status(200).json({ company });
    } catch (error) {
      console.error('Get company detail error:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },

  updateCompany: async (req, res) => {
    try {
      const { name, industry, website, contact_email, contact_phone, address } = req.body;
      if (!name) {
        return res.status(400).json({ error: 'Company name is required' });
      }

      const updated = await CompanyModel.update(req.params.id, {
        name,
        industry,
        website,
        contact_email,
        contact_phone,
        address
      });

      if (updated.affectedRows === 0) {
        return res.status(404).json({ error: 'Company not found' });
      }

      res.status(200).json({ message: 'Company updated successfully' });
    } catch (error) {
      console.error('Update company error:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },

  deleteCompany: async (req, res) => {
    try {
      const result = await CompanyModel.delete(req.params.id);
      if (result.affectedRows === 0) {
        return res.status(404).json({ error: 'Company not found' });
      }
      res.status(200).json({ message: 'Company and its placement drives deleted successfully' });
    } catch (error) {
      console.error('Delete company error:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  }
};

module.exports = companyController;
