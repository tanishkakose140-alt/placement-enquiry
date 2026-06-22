const { supabase } = require('../config/database');

const NotificationModel = {
  create: async (notificationData) => {
    const { user_id, type, title, message, is_read } = notificationData;
    const { data, error } = await supabase
      .from('notifications')
      .insert([{ user_id, type, title, message, is_read: is_read || false }])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  getByUserId: async (userId) => {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  markAsRead: async (id) => {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', id);

    if (error) throw error;
    return { affectedRows: 1 };
  },
  
  markAllAsRead: async (userId) => {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', userId);

    if (error) throw error;
    return { affectedRows: 1 };
  }
};

module.exports = NotificationModel;
