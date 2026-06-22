const { supabase } = require('../config/database');

const CompanyModel = {
  // Create a new company
  create: async (companyData) => {
    const { name, industry, website, contact_email, contact_phone, address } = companyData;

    const { data, error } = await supabase
      .from('companies')
      .insert([{ name, industry, website, contact_email, contact_phone, address }])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Get all companies ordered by name
  getAll: async () => {
    const { data, error } = await supabase
      .from('companies')
      .select('*')
      .order('name', { ascending: true });

    if (error) throw error;
    return data;
  },

  // Find a single company by ID
  findById: async (id) => {
    const { data, error } = await supabase
      .from('companies')
      .select('*')
      .eq('id', id)
      .single();

    if (error && error.code === 'PGRST116') return null;
    if (error) throw error;
    return data;
  },

  // Update a company record
  update: async (id, companyData) => {
    const { name, industry, website, contact_email, contact_phone, address } = companyData;

    const { error } = await supabase
      .from('companies')
      .update({ name, industry, website, contact_email, contact_phone, address })
      .eq('id', id);

    if (error) throw error;
    return { affectedRows: 1 };
  },

  // Delete a company (cascades to placement_drives via FK)
  delete: async (id) => {
    const { error } = await supabase
      .from('companies')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return { affectedRows: 1 };
  }
};

module.exports = CompanyModel;
