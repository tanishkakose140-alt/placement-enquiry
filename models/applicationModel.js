const { supabase } = require('../config/database');
const NotificationModel = require('./notificationModel');

const ApplicationModel = {
  // Create a new application
  create: async (applicationData) => {
    const { drive_id, student_id } = applicationData;

    const { data, error } = await supabase
      .from('applications')
      .insert([{ drive_id, student_id, status: 'applied' }])
      .select()
      .single();

    if (error) {
      if (error.code === '23505') { // Postgres unique constraint violation
        throw new Error('UNIQUE constraint failed: applications.drive_id, applications.student_id');
      }
      throw error;
    }
    
    // Get drive details for notification
    const { data: driveData } = await supabase
      .from('placement_drives')
      .select('job_role, companies(name)')
      .eq('id', drive_id)
      .single();
      
    if (driveData) {
      const companyName = driveData.companies?.name || 'Company';
      await NotificationModel.create({
        user_id: student_id,
        type: 'application_submitted',
        title: 'Application Submitted',
        message: `You have successfully applied for the ${driveData.job_role} role at ${companyName}.`,
        is_read: false
      }).catch(() => {});
    }

    return data;
  },

  // Get applications by student ID
  getByStudentId: async (studentId) => {
    const { data, error } = await supabase
      .from('applications')
      .select(`
        *,
        placement_drives ( job_role, package, drive_date, companies ( name ) )
      `)
      .eq('student_id', studentId)
      .order('applied_at', { ascending: false });

    if (error) throw error;

    return data.map(a => ({
      ...a,
      job_role: a.placement_drives?.job_role || '',
      package: a.placement_drives?.package || '',
      drive_date: a.placement_drives?.drive_date || '',
      company_name: a.placement_drives?.companies?.name || '',
      placement_drives: undefined
    }));
  },

  // Get applications by drive ID
  getByDriveId: async (driveId) => {
    const { data, error } = await supabase
      .from('applications')
      .select(`
        *,
        users ( name, email, department, cgpa, resume_url )
      `)
      .eq('drive_id', driveId)
      .order('applied_at', { ascending: false });

    if (error) throw error;

    return data.map(a => ({
      ...a,
      student_name: a.users?.name || '',
      student_email: a.users?.email || '',
      student_department: a.users?.department || '',
      student_cgpa: a.users?.cgpa || '',
      student_resume: a.users?.resume_url || '',
      users: undefined
    }));
  },

  // Get all applications (Admin view)
  getAll: async () => {
    const { data, error } = await supabase
      .from('applications')
      .select(`
        *,
        users ( name, email, department, cgpa ),
        placement_drives ( job_role, package, drive_date, companies ( name ) )
      `)
      .order('applied_at', { ascending: false });

    if (error) throw error;

    return data.map(a => ({
      ...a,
      student_name: a.users?.name || '',
      student_email: a.users?.email || '',
      student_department: a.users?.department || '',
      student_cgpa: a.users?.cgpa || '',
      job_role: a.placement_drives?.job_role || '',
      package: a.placement_drives?.package || '',
      drive_date: a.placement_drives?.drive_date || '',
      company_name: a.placement_drives?.companies?.name || '',
      users: undefined,
      placement_drives: undefined
    }));
  },

  // Update application status
  updateStatus: async (id, status) => {
    const { error } = await supabase
      .from('applications')
      .update({ status })
      .eq('id', id);

    if (error) throw error;
    
    // Fetch app details to notify the student
    const { data: appData } = await supabase
      .from('applications')
      .select(`
        student_id,
        placement_drives ( job_role, companies(name) )
      `)
      .eq('id', id)
      .single();
      
    if (appData) {
      const companyName = appData.placement_drives?.companies?.name || 'Company';
      await NotificationModel.create({
        user_id: appData.student_id,
        type: 'status_updated',
        title: 'Application Status Updated',
        message: `Your application for ${appData.placement_drives?.job_role} at ${companyName} has been marked as ${status}.`,
        is_read: false
      }).catch(() => {});
    }

    return { affectedRows: 1 };
  }
};

module.exports = ApplicationModel;
