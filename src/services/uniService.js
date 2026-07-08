import { supabase } from '../config/supabaseClient';

export const uniService = {
  // Advanced Multi-parametric Filter Engine Search Query
  // Supports text search, province, city, sector, and array-based field category matching
  async searchUniversities({ searchVal, provinceId, cityId, sector, category }) {
    let query = supabase
      .from('universities')
      .select(`
        id, name, sector, hec_ranking, logo_url, banner_url, categories,
        provinces (id, name),
        cities (id, name)
      `);

    if (searchVal) {
      query = query.ilike('name', `%${searchVal}%`);
    }
    if (provinceId) {
      query = query.eq('province_id', provinceId);
    }
    if (cityId) {
      query = query.eq('city_id', cityId);
    }
    if (sector) {
      query = query.eq('sector', sector);
    }
    // .cs() checks if the chosen category exists inside your categories text array column
    if (category) {
      query = query.contains('categories', [category]);
    }

    const { data, error } = await query.order('hec_ranking', { ascending: true });
    if (error) throw error;
    return data;
  },

  // Comprehensive Entity Aggregate Loader
  async getUniversityFullDetails(id) {
    // 1. Fetch primary university profile data (includes joined province and city names)
    const university = await supabase
      .from('universities')
      .select('*, provinces(id, name), cities(id, name)')
      .eq('id', id)
      .single();
    if (university.error) throw university.error;

    // 2. Fetch related data linked via university_id
    const scholarships = await supabase.from('scholarships').select('*').eq('university_id', id);

    // Explicitly fetching start_date, last_date, and apply_link columns
    const admissions = await supabase.from('admissions')
      .select('id, session_name, start_date, last_date, eligibility_criteria, apply_link')
      .eq('university_id', id);

    // Fetch fee schedules with department configurations and nested program requirements
    const fees = await supabase
      .from('fee_structures')
      .select(`
        *, 
        departments(name),
        programs(name, degree_level, clearance_pool)
      `)
      .eq('university_id', id);

    // 3. Departments combined with nested programs structure array
    const departments = await supabase.from('departments').select(`
      id, name,
      programs (id, name, degree_level, duration_years, credit_hours, clearance_pool)
    `).eq('university_id', id);

    // 4. Fetch ALL universities to let frontend map out the "Campus Network" branches
    const allUnis = await supabase.from('universities').select('id, name');

    return {
      profile: university.data,
      scholarships: scholarships.data || [],
      admissions: admissions.data || [],
      fees: fees.data || [],
      departments: departments.data || [],
      allUniversitiesList: allUnis.data || []
    };
  },

  // Geolocation Lookup Helpers
  async getAllProvinces() {
    const { data, error } = await supabase.from('provinces').select('*').order('name');
    if (error) throw error;
    return data;
  },

  // Fetch ALL cities (used once on page load; Search.jsx filters them client-side by province)
  async getAllCities() {
    const { data, error } = await supabase
      .from('cities')
      .select('id, name, province_id')
      .order('name');
    if (error) throw error;
    return data;
  },

  // Helper engine to load cities selectively based on chosen Province ID
  async getCitiesByProvince(provinceId) {
    let query = supabase.from('cities').select('id, name').order('name');

    if (provinceId) {
      query = query.eq('province_id', provinceId);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
  }
};