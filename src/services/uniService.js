import { supabase } from '../config/supabaseClient';

export const uniService = {
  // Advanced Multi-parametric Filter Engine Search Query
  async searchUniversities({ searchVal, provinceId, sector }) {
    let query = supabase
      .from('universities')
      .select(`
        id, name, sector, hec_ranking, logo_url, banner_url,
        provinces (name)
      `);

    if (searchVal) {
      query = query.ilike('name', `%${searchVal}%`);
    }
    if (provinceId) {
      query = query.eq('province_id', provinceId);
    }
    if (sector) {
      query = query.eq('sector', sector);
    }

    const { data, error } = await query.order('hec_ranking', { ascending: true });
    if (error) throw error;
    return data;
  },

  // Comprehensive Entity Aggregate Loader
  async getUniversityFullDetails(id) {
    // 1. Fetch primary university profile data
    const university = await supabase.from('universities').select('*, provinces(name)').eq('id', id).single();
    if (university.error) throw university.error;

    // 2. Fetch related data linked via university_id
    const scholarships = await supabase.from('scholarships').select('*').eq('university_id', id);
    
    // Explicitly fetching start_date, last_date, and our newly added apply_link column
    const admissions = await supabase.from('admissions')
      .select('id, session_name, start_date, last_date, eligibility_criteria, apply_link')
      .eq('university_id', id);
      
    // 🚀 THE CRITICAL FIX: Add programs(name, degree_level) to the inner relation loader string
    const fees = await supabase
      .from('fee_structures')
      .select(`
        *, 
        departments(name),
        programs(name, degree_level)
      `)
      .eq('university_id', id);
    
    // 3. Departments combined with nested programs structure array 
    const departments = await supabase.from('departments').select(`
      id, name,
      programs (id, name, degree_level, duration_years, credit_hours, clearance_pool)
    `).eq('university_id', id);

    // 4. Clean String Hack: Fetch ALL universities to let frontend map out the "Campus Network" branches
    const allUnis = await supabase.from('universities').select('id, name');

    return {
      profile: university.data,
      scholarships: scholarships.data || [],
      admissions: admissions.data || [],
      fees: fees.data || [],
      departments: departments.data || [],
      allUniversitiesList: allUnis.data || [] // Pass this list to build the network component dynamically
    };
  },

  async getAllProvinces() {
    const { data, error } = await supabase.from('provinces').select('*').order('name');
    if (error) throw error;
    return data;
  }
};