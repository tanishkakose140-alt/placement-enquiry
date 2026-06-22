const DriveModel = require('../models/driveModel');

const driveController = {
  createDrive: async (req, res) => {
    try {
      const { company_id, job_role, job_description, package, eligibility_criteria, drive_date, status } = req.body;
      if (!company_id || !job_role || !drive_date) {
        return res.status(400).json({ error: 'Company ID, Job Role, and Drive Date are required' });
      }

      const newDrive = await DriveModel.create({
        company_id: parseInt(company_id),
        job_role,
        job_description,
        package,
        eligibility_criteria,
        drive_date,
        status: status || 'upcoming'
      });

      res.status(201).json({ message: 'Placement Drive created successfully', drive: newDrive });
    } catch (error) {
      console.error('Create drive error:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },

  getAllDrives: async (req, res) => {
    try {
      const drives = await DriveModel.getAll();
      res.status(200).json({ drives });
    } catch (error) {
      console.error('Get drives error:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },

  getDriveById: async (req, res) => {
    try {
      const drive = await DriveModel.findById(req.params.id);
      if (!drive) {
        return res.status(404).json({ error: 'Placement drive not found' });
      }
      res.status(200).json({ drive });
    } catch (error) {
      console.error('Get drive detail error:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },

  updateDrive: async (req, res) => {
    try {
      const { company_id, job_role, job_description, package, eligibility_criteria, drive_date, status } = req.body;
      if (!company_id || !job_role || !drive_date) {
        return res.status(400).json({ error: 'Company ID, Job Role, and Drive Date are required' });
      }

      const updated = await DriveModel.update(req.params.id, {
        company_id: parseInt(company_id),
        job_role,
        job_description,
        package,
        eligibility_criteria,
        drive_date,
        status
      });

      if (updated.affectedRows === 0) {
        return res.status(404).json({ error: 'Placement drive not found' });
      }

      res.status(200).json({ message: 'Placement drive updated successfully' });
    } catch (error) {
      console.error('Update drive error:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },

  deleteDrive: async (req, res) => {
    try {
      const result = await DriveModel.delete(req.params.id);
      if (result.affectedRows === 0) {
        return res.status(404).json({ error: 'Placement drive not found' });
      }
      res.status(200).json({ message: 'Placement drive deleted successfully' });
    } catch (error) {
      console.error('Delete drive error:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  }
};

module.exports = driveController;
