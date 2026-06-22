const { supabase } = require('../config/database');
const bcrypt = require('bcryptjs');

const UserModel = {
  // Create a new user (student or admin)
  create: async (userData) => {
    const { name, email, password, role, phone, department, cgpa, resume_url } = userData;

    const hashedPassword = await bcrypt.hash(password, 10);

    const { data, error } = await supabase
      .from('users')
      .insert([{
        name,
        email,
        password: hashedPassword,
        role,
        phone: phone || null,
        department: department || null,
        cgpa: cgpa || null,
        resume_url: resume_url || null
      }])
      .select('id, name, email, role')
      .single();

    if (error) throw error;
    return data;
  },

  // Find a user by email (includes hashed password for auth)
  findByEmail: async (email) => {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (error && error.code === 'PGRST116') return null; // no row found
    if (error) throw error;
    return data;
  },

  // Find a user by ID (exclude password)
  findById: async (id) => {
    const { data, error } = await supabase
      .from('users')
      .select('id, name, email, role, phone, department, cgpa, resume_url')
      .eq('id', id)
      .single();

    if (error && error.code === 'PGRST116') return null;
    if (error) throw error;
    return data;
  },

  // Update student profile fields
  updateProfile: async (id, profileData) => {
    const { phone, department, cgpa, resume_url } = profileData;

    const { error } = await supabase
      .from('users')
      .update({ phone, department, cgpa, resume_url })
      .eq('id', id);

    if (error) throw error;
    return { affectedRows: 1 };
  },

  // Get all students (for admin view)
  getAllStudents: async () => {
    const { data, error } = await supabase
      .from('users')
      .select('id, name, email, phone, department, cgpa, resume_url')
      .eq('role', 'student')
      .order('name', { ascending: true });

    if (error) throw error;
    return data;
  }
};

module.exports = UserModel;
