const { supabase } = require('../config/database');
const EnquiryModel = require('../models/enquiryModel');
const ApplicationModel = require('../models/applicationModel');
const UserModel = require('../models/userModel');

const adminController = {
  getStats: async (req, res) => {
    try {
      const stats = {};
      
      const { count: studentsCount } = await supabase.from('users').select('*', { count: 'exact', head: true }).eq('role', 'student');
      stats.totalStudents = studentsCount || 0;

      const { count: companiesCount } = await supabase.from('companies').select('*', { count: 'exact', head: true });
      stats.totalCompanies = companiesCount || 0;

      const { count: drivesCount } = await supabase.from('placement_drives').select('*', { count: 'exact', head: true });
      stats.totalDrives = drivesCount || 0;

      const { count: activeDrivesCount } = await supabase.from('placement_drives').select('*', { count: 'exact', head: true }).eq('status', 'active');
      stats.activeDrives = activeDrivesCount || 0;

      const { count: pendingEnquiriesCount } = await supabase.from('enquiries').select('*', { count: 'exact', head: true }).eq('status', 'pending');
      stats.pendingEnquiries = pendingEnquiriesCount || 0;

      const { count: applicationsCount } = await supabase.from('applications').select('*', { count: 'exact', head: true });
      stats.totalApplications = applicationsCount || 0;

      res.status(200).json({ stats });
    } catch (error) {
      console.error('Get stats error:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },

  getAllEnquiries: async (req, res) => {
    try {
      const enquiries = await EnquiryModel.getAll();
      res.status(200).json({ enquiries });
    } catch (error) {
      console.error('Get all enquiries error:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },

  respondToEnquiry: async (req, res) => {
    try {
      const { response } = req.body;
      if (!response) {
        return res.status(400).json({ error: 'Response content is required' });
      }

      const result = await EnquiryModel.respond(req.params.id, response);
      if (result.affectedRows === 0) {
        return res.status(404).json({ error: 'Enquiry not found' });
      }

      res.status(200).json({ message: 'Response submitted successfully' });
    } catch (error) {
      console.error('Respond to enquiry error:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },

  getAllApplications: async (req, res) => {
    try {
      const applications = await ApplicationModel.getAll();
      res.status(200).json({ applications });
    } catch (error) {
      console.error('Get all applications error:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },

  updateApplicationStatus: async (req, res) => {
    try {
      const { status } = req.body;
      if (!status || !['applied', 'shortlisted', 'rejected', 'selected'].includes(status)) {
        return res.status(400).json({ error: 'Valid status is required' });
      }

      const result = await ApplicationModel.updateStatus(req.params.id, status);
      if (result.affectedRows === 0) {
        return res.status(404).json({ error: 'Application not found' });
      }

      res.status(200).json({ message: 'Application status updated successfully' });
    } catch (error) {
      console.error('Update application status error:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  },

  getAllStudents: async (req, res) => {
    try {
      const students = await UserModel.getAllStudents();
      res.status(200).json({ students });
    } catch (error) {
      console.error('Get students error:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  }
};

module.exports = adminController;
