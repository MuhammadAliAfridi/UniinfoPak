import { supabase } from '../config/supabaseClient';

export const adminService = {
  async loginAdmin(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  },

  async logoutAdmin() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  async createUniversity(recordData) {
    const { data, error } = await supabase.from('universities').insert([recordData]).select();
    if (error) throw error;
    return data[0];
  },

  // Media Asset Storage Bucket File Upload Engine Handler
  async uploadFileAsset(bucketName, fileObject) {
    const fileExtension = fileObject.name.split('.').pop();
    const uniquePath = `${uuidv4()}.${fileExtension}`;
    
    const { data, error } = await supabase.storage
      .from(bucketName)
      .upload(uniquePath, fileObject);

    if (error) throw error;
    
    const publicUrlData = supabase.storage.from(bucketName).getPublicUrl(data.path);
    return publicUrlData.data.publicUrl;
  }
};

// Helper internal simple UUID Generator for asset hashing
function uuidv4() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}