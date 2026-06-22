const { supabase } = require('../config/database');
const NotificationModel = require('./notificationModel');

const EnquiryModel = {
  // Create a new student enquiry (query)
  create: async (enquiryData) => {
    const { student_id, subject, message } = enquiryData;

    const { data, error } = await supabase
      .from('enquiries')
      .insert([{ student_id, subject, message, status: 'pending' }])
      .select()
      .single();

    if (error) throw error;

    // Create a notification for the admin about the new query
    await NotificationModel.create({
      user_id: student_id,
      type: 'enquiry_submitted',
      title: 'New Query Submitted',
      message: `Your query "${subject}" has been submitted and is pending response.`,
      is_read: false
    }).catch(() => {}); // non-blocking

    return data;
  },

  // Get all enquiries for a specific student
  getByStudentId: async (studentId) => {
    const { data, error } = await supabase
      .from('enquiries')
      .select('*')
      .eq('student_id', studentId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  // Get all enquiries with joined student info (admin view)
  getAll: async () => {
    const { data, error } = await supabase
      .from('enquiries')
      .select(`
        *,
        users ( name, email, department )
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return data.map(e => ({
      ...e,
      student_name: e.users?.name || '',
      student_email: e.users?.email || '',
      student_department: e.users?.department || '',
      users: undefined
    }));
  },

  // Admin responds to an enquiry — also notifies the student
  respond: async (id, response) => {
    const { data: enquiry, error: fetchError } = await supabase
      .from('enquiries')
      .select('student_id, subject')
      .eq('id', id)
      .single();

    if (fetchError) throw fetchError;

    const { error } = await supabase
      .from('enquiries')
      .update({ response, status: 'resolved' })
      .eq('id', id);

    if (error) throw error;

    // Notify the student their query has been resolved
    await NotificationModel.create({
      user_id: enquiry.student_id,
      type: 'enquiry_resolved',
      title: 'Query Resolved',
      message: `Your query "${enquiry.subject}" has been answered by the placement cell.`,
      is_read: false
    }).catch(() => {}); // non-blocking

    return { affectedRows: 1 };
  }
};

module.exports = EnquiryModel;
