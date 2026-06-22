const { supabase } = require('../config/database');

const DriveModel = {
  // Create a new placement drive
  create: async (driveData) => {
    const { company_id, job_role, job_description, package: pkg, eligibility_criteria, drive_date, status } = driveData;

    const { data, error } = await supabase
      .from('placement_drives')
      .insert([{
        company_id,
        job_role,
        job_description,
        package: pkg,
        eligibility_criteria,
        drive_date,
        status: status || 'upcoming'
      }])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Get all drives with joined company details
  getAll: async () => {
    const { data, error } = await supabase
      .from('placement_drives')
      .select(`
        *,
        companies ( name, industry )
      `)
      .order('drive_date', { ascending: true });

    if (error) throw error;

    // Flatten company join fields to match previous SQLite shape
    return data.map(d => ({
      ...d,
      company_name: d.companies?.name || '',
      company_industry: d.companies?.industry || '',
      companies: undefined
    }));
  },

  // Find a single drive by ID with company details
  findById: async (id) => {
    const { data, error } = await supabase
      .from('placement_drives')
      .select(`
        *,
        companies ( name, industry )
      `)
      .eq('id', id)
      .single();

    if (error && error.code === 'PGRST116') return null;
    if (error) throw error;

    return {
      ...data,
      company_name: data.companies?.name || '',
      company_industry: data.companies?.industry || '',
      companies: undefined
    };
  },

  // Update a placement drive record
  update: async (id, driveData) => {
    const { company_id, job_role, job_description, package: pkg, eligibility_criteria, drive_date, status } = driveData;

    const { error } = await supabase
      .from('placement_drives')
      .update({ company_id, job_role, job_description, package: pkg, eligibility_criteria, drive_date, status })
      .eq('id', id);

    if (error) throw error;
    return { affectedRows: 1 };
  },

  // Delete a placement drive (cascades to applications via FK)
  delete: async (id) => {
    const { error } = await supabase
      .from('placement_drives')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return { affectedRows: 1 };
  }
};

module.exports = DriveModel;
