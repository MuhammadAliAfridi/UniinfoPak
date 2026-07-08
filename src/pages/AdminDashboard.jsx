import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../config/supabaseClient';
import { adminService } from '../services/adminService';
import { uniService } from '../services/uniService';
import { scraperAgent } from '../services/scraperAgent';

const CATEGORY_OPTIONS = ["General","Medical", "Engineering", "Computer Science", "Business", "Law", "Agriculture", "Islamic Studies"];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [provinces, setProvinces] = useState([]);
  const [cities, setCities] = useState([]);
  const [citySearchTerm, setCitySearchTerm] = useState("");
  const [filteredCities, setFilteredCities] = useState([]);
  const [showCityDropdown, setShowCityDropdown] = useState(false);

  const [name, setName] = useState("");
  const [sector, setSector] = useState("Public");
  const [ranking, setRanking] = useState("");
  const [provinceId, setProvinceId] = useState("");
  const [cityId, setCityId] = useState("");
  const [categories, setCategories] = useState([]);
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [about, setAbout] = useState("");
  const [website, setWebsite] = useState("");
  const [campusNetwork, setCampusNetwork] = useState("");
  const [sessionName, setSessionName] = useState("Fall 2026");
  const [startDate, setStartDate] = useState("");
  const [lastDate, setLastDate] = useState("");
  const [eligibility, setEligibility] = useState("");

  const [universities, setUniversities] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [scholarships, setScholarships] = useState([]);

  const [selectedUniId, setSelectedUniId] = useState("");
  const [selectedDeptId, setSelectedDeptId] = useState("");
  const [selectedProgId, setSelectedProgId] = useState("");

  const [scholTitle, setScholTitle] = useState("");
  const [scholType, setScholType] = useState("");
  const [scholCoverage, setScholCoverage] = useState("");
  const [scholElig, setScholElig] = useState("");
  const [editingScholId, setEditingScholId] = useState(null);

  const [editingUniId, setEditingUniId] = useState(null);
  const [editingDeptId, setEditingDeptId] = useState(null);
  const [editingProgId, setEditingProgId] = useState(null);

  const [newDeptName, setNewDeptName] = useState("");
  const [newProgName, setNewProgName] = useState("");
  const [newProgLevel, setNewProgLevel] = useState("BS");
  const [newProgDuration, setNewProgDuration] = useState("4");
  const [newProgCredits, setNewProgCredits] = useState("130");
  const [newProgClearance, setNewProgClearance] = useState("");

  const [admissionFee, setAdmissionFee] = useState("");
  const [rawCommaFees, setRawCommaFees] = useState("");
  const [hostelFee, setHostelFee] = useState("0");
  const [transportFee, setTransportFee] = useState("0");

  const [targetUrl, setTargetUrl] = useState("");
  const [rawCopiedText, setRawCopiedText] = useState("");
  const [isScraping, setIsScraping] = useState(false);
  const [scrapMode, setScrapMode] = useState("text");
  const [extractedResults, setExtractedResults] = useState(null);

  useEffect(() => {
    async function initData() {
      const pList = await uniService.getAllProvinces();
      setProvinces(pList);
      if (pList && pList.length > 0) setProvinceId(pList[0].id);

      // Fetch ALL cities
      const cList = await uniService.getAllCities();
      console.log('Total cities fetched:', cList?.length || 0); // Debug log
      setCities(cList || []);
      
      // Initialize filtered cities with ALL cities (not filtered by province)
      if (cList && cList.length > 0) {
        setFilteredCities(cList.slice(0, 100)); // Show first 100 cities
      }

      refreshUniversitiesList();
    }
    initData();
  }, []);

  // Filter cities by selected province AND search term
  useEffect(() => {
    if (cities.length > 0) {
      let filtered = cities;

      // Filter by selected province first
      if (provinceId) {
        filtered = filtered.filter(c => String(c.province_id) === String(provinceId));
      }

      // Then filter by search term within that province
      if (citySearchTerm.length > 0) {
        filtered = filtered.filter(c => 
          c.name.toLowerCase().includes(citySearchTerm.toLowerCase())
        );
      }

      // Limit results for performance
      setFilteredCities(filtered.slice(0, 200));
    }
  }, [citySearchTerm, cities, provinceId]);

  const refreshUniversitiesList = async () => {
    const uList = await supabase
      .from('universities')
      .select('id, name, sector, hec_ranking, province_id, city_id, categories, email, phone, about, website')
      .order('name');
    if (uList.data) setUniversities(uList.data);
  };

  const refreshDepartmentsList = async () => {
    if (!selectedUniId) return setDepartments([]);
    const { data } = await supabase.from('departments').select('id, name').eq('university_id', selectedUniId).order('name');
    if (data) setDepartments(data);
  };

  const refreshProgramsList = async () => {
    if (!selectedDeptId) return setPrograms([]);
    const { data } = await supabase.from('programs')
      .select('*, fee_structures(*)')
      .eq('department_id', selectedDeptId)
      .order('name');
    if (data) setPrograms(data);
  };

  const refreshScholarshipsList = async () => {
    if (!selectedUniId) return setScholarships([]);
    const { data } = await supabase.from('scholarships').select('*').eq('university_id', selectedUniId).order('title');
    if (data) setScholarships(data);
  };

  useEffect(() => {
    refreshDepartmentsList();
    refreshScholarshipsList();
    setSelectedDeptId("");
    setPrograms([]);
    setSelectedProgId("");
    cancelDeptEdit();
    cancelProgEdit();
    cancelScholEdit();

    const activeUni = universities.find(u => u.id.toString() === selectedUniId);
    if (activeUni && editingUniId === activeUni.id) {
      setName(activeUni.name);
      setSector(activeUni.sector);
      setRanking(activeUni.hec_ranking || "");
      setProvinceId(activeUni.province_id.toString());
      setCityId(activeUni.city_id ? activeUni.city_id.toString() : "");
      // Update city search term when editing
      if (activeUni.city_id) {
        const city = cities.find(c => c.id === activeUni.city_id);
        if (city) setCitySearchTerm(city.name);
      }
      setCategories(activeUni.categories || []);
      setEmail(activeUni.email || "");
      setPhoneNumber(activeUni.phone || "");
      setAbout(activeUni.about || "");
      fetchLinkedAdmissions(activeUni.id);
    }
  }, [selectedUniId, universities, cities]);

  const fetchLinkedAdmissions = async (uniId) => {
    const { data } = await supabase.from('admissions').select('*').eq('university_id', uniId).maybeSingle();
    if (data) {
      setSessionName(data.session_name || "Fall 2026");
      setStartDate(data.start_date || "");
      setLastDate(data.last_date || "");
      setEligibility(data.eligibility_criteria || "");
    } else {
      setSessionName("Fall 2026"); setStartDate(""); setLastDate(""); setEligibility("");
    }
  };

  useEffect(() => {
    refreshProgramsList();
    setSelectedProgId("");
    cancelProgEdit();
  }, [selectedDeptId]);

  const toggleCategory = (cat) => {
    setCategories(prev =>
      prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
    );
  };

  const applyExtractedFields = (data) => {
    if (!data) return;
    setExtractedResults(data);

    if (data.university?.name) {
      setName(data.university.name);
      if (data.university.sector) setSector(data.university.sector);
      if (data.university.about) setAbout(data.university.about);
      if (data.university.email) setEmail(data.university.email);
      if (data.university.phone) setPhoneNumber(data.university.phone);
      if (data.university.campuses?.length > 0) setCampusNetwork(data.university.campuses.join(', '));
      if (data.university.official_portal) setWebsite(data.university.official_portal);

      if (data.university.province && provinces.length > 0) {
        const targetProvince = data.university.province.toLowerCase();
        const matched = provinces.find(p => {
          const pName = p.name.toLowerCase();
          if (targetProvince === 'kpk' && pName.includes('khyber')) return true;
          if (targetProvince === 'ict' && pName.includes('islamabad')) return true;
          return pName.includes(targetProvince) || targetProvince.includes(pName);
        });
        if (matched) setProvinceId(matched.id.toString());
      }

      if (data.university.city && cities.length > 0) {
        const targetCity = data.university.city.toLowerCase();
        const matchedCity = cities.find(c => 
          c.name.toLowerCase().includes(targetCity) || 
          targetCity.includes(c.name.toLowerCase())
        );
        if (matchedCity) {
          setCityId(matchedCity.id.toString());
          setCitySearchTerm(matchedCity.name);
        }
      }

      if (data.university.categories?.length > 0) {
        const matchedCats = CATEGORY_OPTIONS.filter(opt =>
          data.university.categories.some(c => 
            c.toLowerCase().includes(opt.toLowerCase()) || 
            opt.toLowerCase().includes(c.toLowerCase())
          )
        );
        if (matchedCats.length > 0) setCategories(matchedCats);
      }

      const matchedUni = universities.find(u => u.name.toLowerCase().includes(data.university.name.toLowerCase()));
      if (matchedUni) setSelectedUniId(matchedUni.id.toString());
    }

    if (data.admission_details) {
      setSessionName(data.admission_details.session || "Fall 2026");
      setStartDate(data.admission_details.opening_date || "");
      setLastDate(data.admission_details.closing_date || "");
      setEligibility(data.admission_details.eligibility || "");
    }

    alert("AI Extraction Complete! Review the extracted data below.");
  };

  const handleAiProcessing = async (e) => {
    e.preventDefault();
    const isUrlMode = scrapMode === "url";
    if (isUrlMode && !targetUrl.trim()) return alert("Please provide a valid URL.");
    if (!isUrlMode && !rawCopiedText.trim()) return alert("Please provide content to process.");

    setIsScraping(true);
    setExtractedResults(null);

    try {
      const extracted = isUrlMode
        ? await scraperAgent.scrapUniversityPage(targetUrl)
        : await scraperAgent.processRawTextContent(rawCopiedText);

      if (!extracted || extracted.error) {
        alert("Extraction failed: " + (extracted?.error || "Unknown processing error."));
        return;
      }

      applyExtractedFields(extracted);
    } catch (err) {
      console.error("[AI Processing Error]:", err.message);
      alert("Extraction Error: " + err.message);
    } finally {
      setIsScraping(false);
    }
  };

  const normalizeDegreeLevel = (level) => {
    if (!level) return "BS";
    const l = level.trim().toUpperCase();
    if (l.includes("PHD") || l.includes("PH.D")) return "PhD";
    if (l.includes("MS") || l.includes("MPHIL") || l.includes("M.PHIL") || l.includes("MASTER")) return "MS/MPhil";
    return "BS";
  };

  const handleBulkSave = async () => {
    if (!extractedResults) return;
    setIsScraping(true);

    const safeUniUpdate = async (id, payload) => {
      const { error } = await supabase.from('universities').update(payload).eq('id', id);
      if (error && error.message.includes('column') && error.message.includes('not find')) {
        const { campus_network, ...safePayload } = payload;
        const { error: retryErr } = await supabase.from('universities').update(safePayload).eq('id', id);
        if (retryErr) throw retryErr;
        return true;
      }
      if (error) throw error;
      return false;
    };

    try {
      let activeUniId = selectedUniId;

      const addIfValid = (payload, key, newValue, fallbackValue = null) => {
        const val = newValue !== undefined && newValue !== null && newValue !== "" ? newValue : fallbackValue;
        if (val !== null && val !== "") payload[key] = val;
      };

      const rawRanking = parseInt(extractedResults.university.hec_ranking);
      const validatedRanking = isNaN(rawRanking) ? null : rawRanking;

      let uniPayload = {};
      if (!activeUniId) {
        uniPayload = {
          name: extractedResults.university.name || name,
          sector: extractedResults.university.sector || sector,
          hec_ranking: validatedRanking,
          hec_recognized: extractedResults.university.hec_recognized ?? true,
          email: extractedResults.university.email || null,
          phone: extractedResults.university.phone || null,
          about: extractedResults.university.about || about,
          province_id: parseInt(provinceId),
          city_id: cityId ? parseInt(cityId) : null,
          categories: categories.length > 0 ? categories : null,
          website: extractedResults.university.official_portal || null,
          campus_network: extractedResults.university.campuses?.join(', ') || ""
        };
      } else {
        addIfValid(uniPayload, 'name', extractedResults.university.name);
        addIfValid(uniPayload, 'sector', extractedResults.university.sector);
        addIfValid(uniPayload, 'hec_ranking', validatedRanking);
        if (extractedResults.university.hec_recognized !== undefined && extractedResults.university.hec_recognized !== null) {
          uniPayload.hec_recognized = extractedResults.university.hec_recognized;
        }
        addIfValid(uniPayload, 'email', extractedResults.university.email);
        addIfValid(uniPayload, 'phone', extractedResults.university.phone);
        addIfValid(uniPayload, 'about', extractedResults.university.about);
        addIfValid(uniPayload, 'province_id', parseInt(provinceId));
        if (cityId) uniPayload.city_id = parseInt(cityId);
        if (categories.length > 0) uniPayload.categories = categories;
        addIfValid(uniPayload, 'website', extractedResults.university.official_portal);
        if (extractedResults.university.campuses?.length > 0) {
          uniPayload.campus_network = extractedResults.university.campuses.join(', ');
        }
      }

      if (!activeUniId) {
        try {
          const newUni = await adminService.createUniversity(uniPayload);
          activeUniId = newUni.id;
        } catch (err) {
          if (err.message.includes('column')) {
            const { campus_network, ...safePayload } = uniPayload;
            const newUni = await adminService.createUniversity(safePayload);
            activeUniId = newUni.id;
          } else throw err;
        }
        await refreshUniversitiesList();
      } else {
        if (Object.keys(uniPayload).length > 0) {
          await safeUniUpdate(activeUniId, uniPayload);
        }
      }

      if (extractedResults.admission_details) {
        const isValidDate = (dateStr) => {
          if (!dateStr) return false;
          const d = new Date(dateStr);
          return !isNaN(d.getTime()) && /^\d{4}-\d{2}-\d{2}$/.test(dateStr);
        };

        const sDate = extractedResults.admission_details.opening_date;
        const lDate = extractedResults.admission_details.closing_date;
        const today = new Date().toISOString().split('T')[0];
        const nextMonth = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

        const { data: existingAdm } = await supabase.from('admissions').select('id').eq('university_id', activeUniId).maybeSingle();
        let admPayload = { university_id: activeUniId };

        if (!existingAdm) {
          admPayload.session_name = extractedResults.admission_details.session || sessionName;
          admPayload.start_date = isValidDate(sDate) ? sDate : (startDate || today);
          admPayload.last_date = isValidDate(lDate) ? lDate : (lastDate || nextMonth);
          admPayload.eligibility_criteria = extractedResults.admission_details.eligibility || eligibility;
          admPayload.apply_link = extractedResults.admission_details.apply_link || extractedResults.university.official_portal || null;
          const { error: admInsErr } = await supabase.from('admissions').insert([admPayload]);
          if (admInsErr) throw admInsErr;
        } else {
          addIfValid(admPayload, 'session_name', extractedResults.admission_details.session);
          if (isValidDate(sDate)) admPayload.start_date = sDate;
          if (isValidDate(lDate)) admPayload.last_date = lDate;
          addIfValid(admPayload, 'eligibility_criteria', extractedResults.admission_details.eligibility);
          addIfValid(admPayload, 'apply_link', extractedResults.admission_details.apply_link || extractedResults.university.official_portal);
          if (Object.keys(admPayload).length > 1) {
            const { error: admUpErr } = await supabase.from('admissions').update(admPayload).eq('id', existingAdm.id);
            if (admUpErr) throw admUpErr;
          }
        }
      }

      for (const dept of (extractedResults.extracted_departments || [])) {
        if (!dept.department_name) continue;
        let { data: existingDept } = await supabase.from('departments')
          .select('id').eq('university_id', activeUniId).ilike('name', dept.department_name).maybeSingle();
        let deptId = existingDept?.id;
        if (!deptId) {
          const { data: newDept, error: deptErr } = await supabase.from('departments')
            .insert([{ name: dept.department_name, university_id: activeUniId }]).select().single();
          if (deptErr) throw deptErr;
          deptId = newDept.id;
        }

        for (const prog of (dept.programs || [])) {
          if (!prog.program_name) continue;
          let { data: existingProg } = await supabase.from('programs')
            .select('id').eq('department_id', deptId).ilike('name', prog.program_name).maybeSingle();
          let programId = existingProg?.id;
          let progPayload = {};

          if (!programId) {
            progPayload = {
              name: prog.program_name,
              degree_level: normalizeDegreeLevel(prog.degree_level),
              department_id: deptId,
              duration_years: parseInt(prog.duration_years) || 4,
              credit_hours: parseInt(prog.credit_hours) || 130,
              clearance_pool: parseFloat(prog.merit_cutoff) || null
            };
            const { data: newProg, error: progErr } = await supabase.from('programs').insert([progPayload]).select().single();
            if (progErr) throw progErr;
            programId = newProg.id;
          } else {
            addIfValid(progPayload, 'degree_level', prog.degree_level ? normalizeDegreeLevel(prog.degree_level) : null);
            if (prog.duration_years) addIfValid(progPayload, 'duration_years', parseInt(prog.duration_years));
            if (prog.credit_hours) addIfValid(progPayload, 'credit_hours', parseInt(prog.credit_hours));
            if (prog.merit_cutoff) addIfValid(progPayload, 'clearance_pool', parseFloat(prog.merit_cutoff));
            if (Object.keys(progPayload).length > 0) {
              const { error: upErr } = await supabase.from('programs').update(progPayload).eq('id', programId);
              if (upErr) throw upErr;
            }
          }

          if (prog.fee_structure) {
            const { data: existingFee } = await supabase.from('fee_structures').select('id').eq('program_id', programId).maybeSingle();
            let feePayload = { university_id: activeUniId, department_id: deptId, program_id: programId };
            if (!existingFee) {
              feePayload.admission_fee = parseFloat(prog.fee_structure.admission_fee) || 0;
              feePayload.semester_fee_schedule = (prog.fee_structure.semester_fees || []).map(f => parseFloat(f) || 0);
              feePayload.hostel_fee_semester = parseFloat(prog.fee_structure.hostel_fee) || 0;
              feePayload.transport_fee_semester = parseFloat(prog.fee_structure.transport_fee) || 0;
              const { error: feeInsErr } = await supabase.from('fee_structures').insert([feePayload]);
              if (feeInsErr) throw feeInsErr;
            } else {
              if (prog.fee_structure.admission_fee) addIfValid(feePayload, 'admission_fee', parseFloat(prog.fee_structure.admission_fee));
              if (prog.fee_structure.semester_fees?.length > 0) {
                feePayload.semester_fee_schedule = prog.fee_structure.semester_fees.map(f => parseFloat(f) || 0);
              }
              if (prog.fee_structure.hostel_fee) addIfValid(feePayload, 'hostel_fee_semester', parseFloat(prog.fee_structure.hostel_fee));
              if (prog.fee_structure.transport_fee) addIfValid(feePayload, 'transport_fee_semester', parseFloat(prog.fee_structure.transport_fee));
              if (Object.keys(feePayload).length > 3) {
                const { error: feeUpErr } = await supabase.from('fee_structures').update(feePayload).eq('id', existingFee.id);
                if (feeUpErr) throw feeUpErr;
              }
            }
          }
        }
      }

      for (const schol of (extractedResults.scholarships || [])) {
        if (!schol.title) continue;
        const { data: existingSchol } = await supabase.from('scholarships')
          .select('id').eq('university_id', activeUniId).eq('title', schol.title).maybeSingle();
        let scholPayload = { university_id: activeUniId };
        if (!existingSchol) {
          scholPayload.title = schol.title;
          scholPayload.type = schol.type || "Other";
          scholPayload.coverage = schol.coverage || null;
          scholPayload.eligibility_criteria = schol.eligibility || null;
          await supabase.from('scholarships').insert([scholPayload]);
        } else {
          addIfValid(scholPayload, 'type', schol.type);
          addIfValid(scholPayload, 'coverage', schol.coverage);
          addIfValid(scholPayload, 'eligibility_criteria', schol.eligibility);
          if (Object.keys(scholPayload).length > 1) {
            await supabase.from('scholarships').update(scholPayload).eq('id', existingSchol.id);
          }
        }
      }

      alert("✅ Bulk Data Saved Successfully!");
      setExtractedResults(null);
      refreshDepartmentsList();
      refreshUniversitiesList();
    } catch (err) {
      alert("Bulk Save Error: " + err.message);
    } finally {
      setIsScraping(false);
    }
  };

  const handleUniversitySubmit = async (e) => {
    e.preventDefault();
    try {
      if (!name.trim()) return alert("University Name is required.");

      const rawRanking = parseInt(ranking);
      const validatedRanking = isNaN(rawRanking) ? null : rawRanking;

      let activeUniId = editingUniId;

      if (editingUniId) {
        const { data: existingData } = await supabase
          .from('universities').select('*').eq('id', editingUniId).maybeSingle();

        const payload = {
          name: name.trim(),
          sector,
          hec_ranking: validatedRanking,
          province_id: Number(provinceId),
          city_id: cityId ? Number(cityId) : (existingData?.city_id ?? null),
          categories: categories.length > 0 ? categories : (existingData?.categories ?? null),
          email: email.trim() || existingData?.email || null,
          phone: phoneNumber.trim() || existingData?.phone || null,
          about: about || existingData?.about,
          hec_recognized: true,
          website: website.trim() || existingData?.website || null,
          campus_network: campusNetwork.trim() || existingData?.campus_network || null
        };

        const { error } = await supabase.from('universities').update(payload).eq('id', editingUniId);
        if (error) throw error;

        const { data: existingAdm } = await supabase.from('admissions').select('*').eq('university_id', editingUniId).maybeSingle();
        const admPayload = {
          university_id: editingUniId,
          session_name: sessionName || existingAdm?.session_name,
          start_date: startDate || existingAdm?.start_date || null,
          last_date: lastDate || existingAdm?.last_date || null,
          eligibility_criteria: eligibility || existingAdm?.eligibility_criteria
        };

        if (existingAdm) {
          await supabase.from('admissions').update(admPayload).eq('id', existingAdm.id);
        } else {
          await supabase.from('admissions').insert([admPayload]);
        }

        alert("✅ University updated successfully!");
        cancelUniEdit();

      } else {
        const coreNamePart = name.trim().split(/[,(]/)[0].trim();
        const { data: possibleMatches } = await supabase
          .from('universities')
          .select('*')
          .ilike('name', `%${coreNamePart}%`);

        const existingUni = possibleMatches && possibleMatches.length > 0 ? possibleMatches[0] : null;

        if (existingUni) {
          const currentData = existingUni;

          const payload = {
            name: name.trim(),
            sector,
            hec_ranking: validatedRanking,
            province_id: Number(provinceId),
            city_id: cityId ? Number(cityId) : (currentData?.city_id ?? null),
            categories: categories.length > 0 ? categories : (currentData?.categories ?? null),
            email: email.trim() || currentData?.email || null,
            phone: phoneNumber.trim() || currentData?.phone || null,
            about: about || currentData?.about,
            hec_recognized: true,
            website: website.trim() || currentData?.website || null,
            campus_network: campusNetwork.trim() || currentData?.campus_network || null
          };

          const hasChanges = (
            currentData?.name !== payload.name ||
            currentData?.sector !== payload.sector ||
            currentData?.hec_ranking !== payload.hec_ranking ||
            currentData?.province_id !== payload.province_id ||
            currentData?.city_id !== payload.city_id ||
            JSON.stringify(currentData?.categories || []) !== JSON.stringify(payload.categories || []) ||
            currentData?.email !== payload.email ||
            currentData?.phone !== payload.phone ||
            currentData?.about !== payload.about ||
            currentData?.website !== payload.website ||
            currentData?.campus_network !== payload.campus_network
          );

          activeUniId = existingUni.id;

          if (hasChanges) {
            const { error } = await supabase.from('universities').update(payload).eq('id', activeUniId);
            if (error) throw error;

            const { data: currentAdm } = await supabase
              .from('admissions').select('*').eq('university_id', activeUniId).maybeSingle();

            const admPayload = {
              university_id: activeUniId,
              session_name: sessionName || currentAdm?.session_name,
              start_date: startDate || currentAdm?.start_date || null,
              last_date: lastDate || currentAdm?.last_date || null,
              eligibility_criteria: eligibility || currentAdm?.eligibility_criteria
            };

            if (currentAdm) {
              await supabase.from('admissions').update(admPayload).eq('id', currentAdm.id);
            } else {
              await supabase.from('admissions').insert([admPayload]);
            }

            alert("✅ Changes detected — university updated successfully!");
          } else {
            alert("ℹ️ No changes detected. University data is already up to date!");
          }

          setSelectedUniId(activeUniId.toString());

        } else {
          const payload = {
            name: name.trim(), sector,
            hec_ranking: validatedRanking,
            province_id: Number(provinceId),
            city_id: cityId ? Number(cityId) : null,
            categories: categories.length > 0 ? categories : null,
            email: email.trim() || null,
            phone: phoneNumber.trim() || null,
            about, hec_recognized: true,
            website: website.trim() || null,
            campus_network: campusNetwork.trim() || null
          };

          const newUni = await adminService.createUniversity(payload);
          if (newUni && newUni.id) {
            activeUniId = newUni.id;
            setSelectedUniId(activeUniId.toString());
            await supabase.from('admissions').insert([{
              university_id: parseInt(activeUniId), session_name: sessionName,
              start_date: startDate || null, last_date: lastDate || null,
              eligibility_criteria: eligibility,
              apply_link: scrapMode === "url" ? targetUrl : null
            }]);
            alert("✅ New university created successfully!");
            setName(""); setRanking(""); setAbout(""); setSessionName("Fall 2026");
            setStartDate(""); setLastDate(""); setEligibility("");
            setCityId(""); setCategories([]);
            setCitySearchTerm("");
          } else {
            throw new Error("Failed to create university.");
          }
        }
      }

      await refreshUniversitiesList();
    } catch (err) {
      alert("University Save Failed: " + err.message);
    }
  };

  const handleDepartmentSubmit = async (e) => {
    e.preventDefault();
    if (!selectedUniId) return alert("Please select a Target University first!");
    if (!newDeptName.trim()) return alert("Department Name cannot be blank!");
    try {
      if (editingDeptId) {
        const { error } = await supabase.from('departments').update({ name: newDeptName.trim() }).eq('id', editingDeptId);
        if (error) throw error;
        alert("Department updated successfully!");
        cancelDeptEdit();
      } else {
        const { error } = await supabase.from('departments').insert([{ name: newDeptName.trim(), university_id: parseInt(selectedUniId) }]);
        if (error) throw error;
        alert(`Department "${newDeptName}" saved!`);
        setNewDeptName("");
      }
      refreshDepartmentsList();
    } catch (err) {
      alert("Failed to save department: " + err.message);
    }
  };

  const handleProgramSubmit = async (e) => {
    e.preventDefault();
    if (!selectedDeptId) return alert("Please select a Department first!");
    if (!newProgName.trim()) return alert("Program name cannot be blank!");
    try {
      const progPayload = {
        name: newProgName.trim(), degree_level: newProgLevel, department_id: parseInt(selectedDeptId),
        duration_years: parseInt(newProgDuration) || 4, credit_hours: parseInt(newProgCredits) || 130,
        clearance_pool: parseFloat(newProgClearance) || null
      };
      let programId = editingProgId;
      if (editingProgId) {
        const { error } = await supabase.from('programs').update(progPayload).eq('id', editingProgId);
        if (error) throw error;
      } else {
        const { data, error } = await supabase.from('programs').insert([progPayload]).select().single();
        if (error) throw error;
        programId = data.id;
      }
      const hasFeeData = admissionFee || rawCommaFees.trim();
      if (hasFeeData) {
        const feeScheduleArray = rawCommaFees
          .split(',')
          .map(n => parseFloat(n.trim()))
          .filter(n => !isNaN(n) && n > 0);

        const feePayload = {
          university_id: parseInt(selectedUniId),
          department_id: parseInt(selectedDeptId),
          program_id: programId,
          admission_fee: parseFloat(admissionFee) || 0,
          semester_fee_schedule: feeScheduleArray,
          hostel_fee_semester: parseFloat(hostelFee) || 0,
          transport_fee_semester: parseFloat(transportFee) || 0
        };
        const { data: existingFee, error: feeCheckErr } = await supabase
          .from('fee_structures').select('id').eq('program_id', programId).maybeSingle();

        if (feeCheckErr) throw feeCheckErr;

        if (existingFee) {
          const { error: feeUpErr } = await supabase
            .from('fee_structures').update(feePayload).eq('id', existingFee.id).select();
          if (feeUpErr) throw feeUpErr;
        } else {
          const { error: feeInsErr } = await supabase
            .from('fee_structures').insert([feePayload]).select();
          if (feeInsErr) throw feeInsErr;
        }
      }
      alert(editingProgId ? "Program & fees updated!" : "Program & fees saved!");
      cancelProgEdit();
      refreshProgramsList();
    } catch (err) {
      alert("Failed to save program: " + err.message);
    }
  };

  const handleScholarshipSubmit = async (e) => {
    e.preventDefault();
    if (!selectedUniId) return alert("Please select a University first!");
    if (!scholTitle.trim()) return alert("Scholarship Title is required!");
    if (!scholCoverage.trim()) return alert("Coverage details are required!");
    try {
      const payload = {
        university_id: parseInt(selectedUniId),
        title: scholTitle.trim(),
        type: scholType.trim() || "Other",
        coverage: scholCoverage.trim(),
        eligibility_criteria: scholElig.trim() || null
      };
      if (editingScholId) {
        const { error } = await supabase.from('scholarships').update(payload).eq('id', editingScholId);
        if (error) throw error;
        alert("Scholarship updated!");
        cancelScholEdit();
      } else {
        const { error } = await supabase.from('scholarships').insert([payload]);
        if (error) throw error;
        alert("Scholarship saved!");
        setScholTitle(""); setScholCoverage(""); setScholElig(""); setScholType("");
      }
      refreshScholarshipsList();
    } catch (err) {
      alert("Scholarship saving error: " + err.message);
    }
  };

  const handleDeleteUniversity = async (id, uName) => {
    if (!window.confirm(`⚠️ Delete "${uName}"? This removes all linked data!`)) return;
    try {
      const { error } = await supabase.from('universities').delete().eq('id', id);
      if (error) throw error;
      if (selectedUniId === id.toString()) setSelectedUniId("");
      cancelUniEdit();
      refreshUniversitiesList();
    } catch (err) {
      alert("Delete failed: " + err.message);
    }
  };

  const handleDeleteDepartment = async (id, dName) => {
    if (!window.confirm(`Delete "${dName}"?`)) return;
    try {
      const { error } = await supabase.from('departments').delete().eq('id', id);
      if (error) throw error;
      if (editingDeptId === id) cancelDeptEdit();
      refreshDepartmentsList();
    } catch (err) {
      alert("Delete failed: " + err.message);
    }
  };

  const handleDeleteProgram = async (id, pName) => {
    if (!window.confirm(`Delete "${pName}"?`)) return;
    try {
      const { error } = await supabase.from('programs').delete().eq('id', id);
      if (error) throw error;
      if (editingProgId === id) cancelProgEdit();
      refreshProgramsList();
    } catch (err) {
      alert("Delete failed: " + err.message);
    }
  };

  const handleDeleteScholarship = async (id) => {
    if (!window.confirm("Delete this scholarship?")) return;
    try {
      const { error } = await supabase.from('scholarships').delete().eq('id', id);
      if (error) throw error;
      if (editingScholId === id) cancelScholEdit();
      refreshScholarshipsList();
    } catch (err) {
      alert("Delete failed: " + err.message);
    }
  };

  const startEditUniversity = (uni) => { 
    setEditingUniId(uni.id); 
    setSelectedUniId(uni.id.toString());
    if (uni.city_id) {
      const city = cities.find(c => c.id === uni.city_id);
      if (city) setCitySearchTerm(city.name);
    }
  };
  
  const cancelUniEdit = () => {
    setEditingUniId(null);
    setName(""); setRanking(""); setAbout(""); setEmail(""); setPhoneNumber("");
    setWebsite(""); setCampusNetwork("");
    setCityId(""); setCategories([]); setCitySearchTerm("");
    setSessionName("Fall 2026"); setStartDate(""); setLastDate(""); setEligibility("");
  };

  const startEditDepartment = (dept) => { setEditingDeptId(dept.id); setNewDeptName(dept.name); };
  const cancelDeptEdit = () => { setEditingDeptId(null); setNewDeptName(""); };

  const startEditProgram = (prog) => {
    setEditingProgId(prog.id); setNewProgName(prog.name); setNewProgLevel(prog.degree_level);
    setNewProgDuration(prog.duration_years.toString()); setNewProgCredits(prog.credit_hours.toString());
    setNewProgClearance(prog.clearance_pool ? prog.clearance_pool.toString() : "");
    const fee = prog.fee_structures?.[0];
    if (fee) {
      setAdmissionFee(fee.admission_fee.toString());
      setRawCommaFees(fee.semester_fee_schedule?.join(", ") || "");
      setHostelFee(fee.hostel_fee_semester.toString());
      setTransportFee(fee.transport_fee_semester.toString());
    } else {
      setAdmissionFee(""); setRawCommaFees(""); setHostelFee("0"); setTransportFee("0");
    }
  };
  
  const cancelProgEdit = () => {
    setEditingProgId(null); setNewProgName(""); setNewProgDuration("4"); setNewProgCredits("130"); setNewProgClearance("");
    setAdmissionFee(""); setRawCommaFees(""); setHostelFee("0"); setTransportFee("0");
  };

  const startEditScholarship = (s) => { 
    setEditingScholId(s.id); 
    setScholTitle(s.title); 
    setScholType(s.type); 
    setScholCoverage(s.coverage); 
    setScholElig(s.eligibility_criteria || ""); 
  };
  
  const cancelScholEdit = () => { 
    setEditingScholId(null); 
    setScholTitle(""); 
    setScholType(""); 
    setScholCoverage(""); 
    setScholElig(""); 
  };

  const handleCitySelect = (city) => {
    setCityId(city.id.toString());
    setCitySearchTerm(city.name);
    setShowCityDropdown(false);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 font-sans bg-slate-50 min-h-screen">

      <div className="flex justify-between items-center border-b pb-6 mb-10 border-slate-200">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">CMS Configuration Console</h2>
          <p className="text-sm text-slate-500">Live Secure Production State Operation</p>
        </div>
        <button onClick={() => navigate('/')} className="bg-red-600 text-white font-bold text-xs px-4 py-2 rounded-lg hover:bg-red-700 transition cursor-pointer">
          Exit Dashboard
        </button>
      </div>

      {/* AI EXTRACTION MODULE */}
      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 mb-8 shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <h4 className="text-sm font-bold text-emerald-900 flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            Intelligent AI Extractions Loader (Web Text Parsing)
          </h4>
          <div className="flex gap-2 bg-emerald-950/10 p-1 rounded-lg text-[11px] font-bold">
            <button type="button" onClick={() => setScrapMode("text")} className={`px-2.5 py-1 rounded-md transition cursor-pointer ${scrapMode === "text" ? "bg-emerald-800 text-white" : "text-emerald-900"}`}>
              Direct Web Text Paste
            </button>
            <button type="button" onClick={() => setScrapMode("url")} className={`px-2.5 py-1 rounded-md transition cursor-pointer ${scrapMode === "url" ? "bg-emerald-800 text-white" : "text-emerald-900"}`}>
              Live URL Scraper Proxy
            </button>
          </div>
        </div>
        {scrapMode === "url" ? (
          <div className="flex flex-col md:flex-row gap-3">
            <input type="url" value={targetUrl} onChange={(e) => setTargetUrl(e.target.value)} placeholder="e.g., https://www.kmu.edu.pk/admissions" className="flex-1 border border-emerald-200 bg-white px-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-emerald-600 shadow-inner" />
            <button type="button" onClick={handleAiProcessing} disabled={isScraping} className={`px-5 py-2.5 rounded-lg font-bold text-xs text-white shadow cursor-pointer transition ${isScraping ? 'bg-slate-300 text-slate-600' : 'bg-emerald-800 hover:bg-emerald-900'}`}>
              {isScraping ? "Scraping..." : "Run URL Scraper"}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <textarea rows={4} value={rawCopiedText} onChange={(e) => setRawCopiedText(e.target.value)} placeholder="Paste data layouts directly here..." className="w-full border border-emerald-200 bg-white p-3 rounded-lg text-xs focus:outline-none focus:border-emerald-600 font-mono shadow-inner" />
            <button type="button" onClick={handleAiProcessing} disabled={isScraping} className={`w-full py-2.5 rounded-lg font-bold text-xs text-white shadow transition cursor-pointer ${isScraping ? 'bg-slate-300 text-slate-600' : 'bg-emerald-800 hover:bg-emerald-900'}`}>
              {isScraping ? "AI Agent is Analyzing Text Dump..." : "Parse Text and Auto-Fill Form Fields"}
            </button>
          </div>
        )}
      </div>

      {/* BULK RESULTS PREVIEW */}
      {extractedResults && (
        <div className="bg-white border-2 border-emerald-500 rounded-2xl p-6 mb-8 shadow-lg">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-xl font-bold text-slate-800">📦 Batch Preview: Ready to Import</h3>
              <p className="text-sm text-slate-500">Review the extracted structure before committing.</p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setExtractedResults(null)} className="px-4 py-2 text-sm font-bold text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 transition cursor-pointer">Discard</button>
              <button onClick={handleBulkSave} disabled={isScraping} className="px-6 py-2 text-sm font-bold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 shadow-md transition cursor-pointer">
                {isScraping ? "Saving Batch..." : "Commit All to Database"}
              </button>
            </div>
          </div>
          <div className="space-y-6">
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">Institutional Target</h4>
                  <div className="font-bold text-slate-700">{extractedResults.university?.name || name || "Unknown University"}</div>
                  <div className="text-[10px] text-slate-500 mt-1">Rank: #{extractedResults.university?.hec_ranking || "N/A"}</div>
                </div>
                <div className="text-right">
                  <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">Contact & Portal</h4>
                  <div className="text-[11px] text-slate-600">{extractedResults.university?.email || "No Email Found"}</div>
                  <div className="text-[11px] text-slate-600">{extractedResults.university?.phone || "No Phone Found"}</div>
                  {extractedResults.university?.official_portal && (
                    <a href={extractedResults.university.official_portal} target="_blank" rel="noopener noreferrer" className="text-[9px] bg-blue-50 text-blue-600 px-2 py-0.5 rounded border border-blue-100 font-bold hover:bg-blue-100 transition">
                      🌐 Visit Official Portal
                    </a>
                  )}
                </div>
              </div>
            </div>

            {extractedResults.admission_details && (
              <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-100">
                <h4 className="text-[11px] font-bold text-emerald-600 uppercase tracking-widest mb-2">Admission Details</h4>
                <div className="grid grid-cols-3 gap-4">
                  <div><div className="text-[10px] text-slate-400 uppercase">Session</div><div className="text-sm font-bold text-slate-700">{extractedResults.admission_details.session || "Not Specified"}</div></div>
                  <div><div className="text-[10px] text-slate-400 uppercase">Opening</div><div className="text-sm font-bold text-slate-700">{extractedResults.admission_details.opening_date || "---"}</div></div>
                  <div><div className="text-[10px] text-slate-400 uppercase">Closing</div><div className="text-sm font-bold text-red-600">{extractedResults.admission_details.closing_date || "---"}</div></div>
                </div>
              </div>
            )}

            <div className="space-y-4">
              <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Departments & Programs</h4>
              {(extractedResults.extracted_departments || []).map((dept, dIdx) => (
                <div key={dIdx} className="border border-slate-200 rounded-xl overflow-hidden">
                  <div className="bg-slate-100 px-4 py-2 font-bold text-slate-700 text-sm">{dept.department_name}</div>
                  <div className="divide-y divide-slate-100">
                    {(dept.programs || []).map((prog, pIdx) => (
                      <div key={pIdx} className="p-4 bg-white flex justify-between items-start">
                        <div>
                          <div className="font-bold text-slate-800 text-sm">{prog.program_name}</div>
                          <div className="flex gap-3 mt-1">
                            <span className="text-[10px] bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded font-bold">{prog.degree_level}</span>
                            <span className="text-[10px] text-slate-400">{prog.duration_years} Years</span>
                            <span className="text-[10px] text-slate-400">{prog.credit_hours} Credits</span>
                            {prog.merit_cutoff && <span className="text-[10px] text-emerald-600 font-bold">Cutoff: {prog.merit_cutoff}%</span>}
                          </div>
                        </div>
                        {prog.fee_structure && (
                          <div className="text-right">
                            <div className="text-xs font-bold text-slate-700">Adm: {prog.fee_structure.admission_fee?.toLocaleString()}</div>
                            <div className="text-[10px] text-slate-500">Sem: {prog.fee_structure.semester_fees?.[0]?.toLocaleString()}...</div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {extractedResults.scholarships?.length > 0 && (
              <div>
                <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">Scholarships</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {extractedResults.scholarships.map((s, sIdx) => (
                    <div key={sIdx} className="p-3 border border-slate-200 rounded-xl bg-emerald-50/30">
                      <div className="font-bold text-slate-800 text-xs">{s.title}</div>
                      <div className="text-[10px] text-emerald-700 font-semibold">{s.type}</div>
                      <p className="text-[10px] text-slate-500 mt-1">{s.coverage}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 1. UNIVERSITY FORM */}
      <div className="space-y-4 mb-8">
        <form onSubmit={handleUniversitySubmit} className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-base font-bold text-slate-800">{editingUniId ? "✏️ Edit University Profile & Admissions" : "1. University Profile & Admission Setup"}</h3>
              <p className="text-xs text-slate-400">Manage institutional base data and active timelines simultaneously</p>
            </div>
            {editingUniId && <button type="button" onClick={cancelUniEdit} className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-600 px-2 py-1 rounded">Cancel Edit</button>}
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="University Name" className="border border-slate-200 p-2.5 rounded-lg text-sm w-full outline-none focus:border-slate-400" />
            <select value={sector} onChange={(e) => setSector(e.target.value)} className="border border-slate-200 p-2.5 rounded-lg text-sm bg-white w-full outline-none focus:border-slate-400">
              <option value="Public">Public Governance Matrix</option>
              <option value="Private">Private Corporate Matrix</option>
            </select>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <input type="number" value={ranking} onChange={(e) => setRanking(e.target.value)} placeholder="National HEC Ranking" className="border border-slate-200 p-2.5 rounded-lg text-sm w-full outline-none focus:border-slate-400" />
            <select value={provinceId} onChange={(e) => { 
              setProvinceId(e.target.value); 
              setCityId(""); 
              setCitySearchTerm("");
            }} className="border border-slate-200 p-2.5 rounded-lg text-sm bg-white w-full outline-none focus:border-slate-400">
              {provinces.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          
          {/* Enhanced City Selection - Shows ALL cities */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="relative">
              <input
                type="text"
                value={citySearchTerm}
                onChange={(e) => {
                  setCitySearchTerm(e.target.value);
                  setShowCityDropdown(true);
                  // Check if typed text matches a city
                  const matchedCity = cities.find(c => 
                    c.name.toLowerCase() === e.target.value.toLowerCase()
                  );
                  if (matchedCity) {
                    setCityId(matchedCity.id.toString());
                  } else if (e.target.value === "") {
                    setCityId("");
                  }
                }}
                onFocus={() => {
                  setShowCityDropdown(true);
                  if (citySearchTerm === "") {
                    // Show cities for the selected province only (or all if no province chosen)
                    const scoped = provinceId
                      ? cities.filter(c => String(c.province_id) === String(provinceId))
                      : cities;
                    setFilteredCities(scoped.slice(0, 100));
                  }
                }}
                onBlur={() => {
                  setTimeout(() => setShowCityDropdown(false), 200);
                }}
                placeholder="Search for a city..."
                className="border border-slate-200 p-2.5 rounded-lg text-sm w-full outline-none focus:border-slate-400"
              />
              {showCityDropdown && filteredCities.length > 0 && (
                <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                  {filteredCities.map(c => {
                    const province = provinces.find(p => p.id === c.province_id);
                    return (
                      <div
                        key={c.id}
                        className="px-3 py-2 hover:bg-slate-100 cursor-pointer text-sm border-b border-slate-50 last:border-b-0 flex justify-between items-center"
                        onMouseDown={() => {
                          setCityId(c.id.toString());
                          setCitySearchTerm(c.name);
                          setShowCityDropdown(false);
                        }}
                      >
                        <span>{c.name}</span>
                        {province && (
                          <span className="text-xs text-slate-400 bg-slate-50 px-2 py-0.5 rounded">
                            {province.name}
                          </span>
                        )}
                      </div>
                    );
                  })}
                  {filteredCities.length === 0 && citySearchTerm.length > 0 && (
                    <div className="px-3 py-2 text-sm text-slate-500">
                      No cities found matching "{citySearchTerm}"
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="text-sm text-slate-500 flex items-center gap-2 flex-wrap">
              <span className="bg-slate-100 px-2 py-1 rounded text-xs">
                Total: {cities.length} cities
              </span>
              {provinceId && (
                <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded text-xs">
                  Province: {provinces.find(p => p.id.toString() === provinceId)?.name || 'Unknown'}
                </span>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1.5">Fields of Study / Categories</label>
            <div className="flex flex-wrap gap-2">
              {CATEGORY_OPTIONS.map(cat => (
                <button
                  type="button"
                  key={cat}
                  onClick={() => toggleCategory(cat)}
                  className={`text-xs px-3 py-1.5 rounded-full border transition cursor-pointer ${
                    categories.includes(cat)
                      ? "bg-emerald-800 text-white border-emerald-800"
                      : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Official Contact Email Address" className="border border-slate-200 p-2.5 rounded-lg text-sm w-full outline-none focus:border-slate-400" />
            <input type="text" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} placeholder="Official Phone Number Line" className="border border-slate-200 p-2.5 rounded-lg text-sm w-full outline-none focus:border-slate-400" />
          </div>
          <input type="url" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="Official University Website (e.g., https://www.uop.edu.pk)" className="w-full border border-slate-200 p-2.5 rounded-lg text-sm outline-none focus:border-slate-400" />
          <input type="text" value={campusNetwork} onChange={(e) => setCampusNetwork(e.target.value)} placeholder="Campus Network (e.g., Mardan, Abbottabad, Islamabad)" className="w-full border border-slate-200 p-2.5 rounded-lg text-sm outline-none focus:border-slate-400" />
          <textarea rows={2} value={about} onChange={(e) => setAbout(e.target.value)} placeholder="Brief About Description Summary..." className="w-full border border-slate-200 p-2.5 rounded-lg text-xs outline-none focus:border-slate-400" />
          <div className="border-t border-slate-100 pt-3 mt-1">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wide mb-2">Linked Admission Window Criteria</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input type="text" value={sessionName} onChange={e => setSessionName(e.target.value)} placeholder="Session Name (e.g. Fall 2026)" className="border border-slate-200 p-2 rounded-lg text-xs outline-none" />
              <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="border border-slate-200 p-2 rounded-lg text-xs outline-none" />
              <input type="date" value={lastDate} onChange={e => setLastDate(e.target.value)} className="border border-slate-200 p-2 rounded-lg text-xs outline-none" />
            </div>
            <textarea rows={2} value={eligibility} onChange={e => setEligibility(e.target.value)} placeholder="General Eligibility Criteria..." className="w-full border border-slate-200 p-2 rounded-lg text-xs outline-none mt-2" />
          </div>
          <button type="submit" className="w-full bg-slate-800 hover:bg-slate-700 text-white font-bold py-2.5 rounded-xl text-xs uppercase tracking-wide transition cursor-pointer">
            {editingUniId ? "Update Institutional Data Node" : "Save Base University Data"}
          </button>
        </form>

        {universities.length > 0 && (
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm max-h-44 overflow-y-auto">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Institutional Node Directory</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {universities.map(uni => (
                <div key={uni.id} className="flex justify-between items-center text-xs p-2 rounded-lg bg-slate-50 border border-slate-100 hover:bg-slate-100/70 transition">
                  <span className="font-semibold text-slate-700 truncate max-w-[150px]">{uni.name}</span>
                  <div className="flex gap-2 items-center">
                    {uni.website && (
                      <a href={uni.website.startsWith('http') ? uni.website : `https://${uni.website}`} target="_blank" rel="noopener noreferrer" className="text-emerald-600 font-bold hover:underline" title="Visit Official Website">🌐</a>
                    )}
                    <button onClick={() => startEditUniversity(uni)} className="text-blue-600 font-bold transition">Edit</button>
                    <button onClick={() => handleDeleteUniversity(uni.id, uni.name)} className="text-red-500 font-bold transition">Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 2. DEPARTMENTS & PROGRAMS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="space-y-4">
          <form onSubmit={handleDepartmentSubmit} className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-base font-bold text-slate-800">{editingDeptId ? "✏️ Edit Department" : "2. Add Department"}</h3>
                <p className="text-xs text-slate-400">Saves structural unit divisions</p>
              </div>
              {editingDeptId && <button type="button" onClick={cancelDeptEdit} className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded">Cancel</button>}
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">Target Active University</label>
              <select required value={selectedUniId} onChange={e => setSelectedUniId(e.target.value)} className="w-full border border-slate-200 p-2 rounded-lg bg-white text-xs outline-none">
                <option value="">-- Select Target Institution --</option>
                {universities.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
            </div>
            <input type="text" required value={newDeptName} onChange={(e) => setNewDeptName(e.target.value)} placeholder="e.g., School of Nursing" className="w-full border border-slate-200 p-2.5 rounded-lg text-sm outline-none" />
            <button type="submit" disabled={!selectedUniId} className="w-full bg-slate-800 hover:bg-slate-700 disabled:bg-slate-100 disabled:text-slate-400 text-white font-bold py-2.5 rounded-xl text-xs uppercase transition">
              {editingDeptId ? "Update Department" : "Save Department"}
            </button>
          </form>
          {selectedUniId && departments.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm max-h-48 overflow-y-auto">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Existing Departments</h4>
              <div className="space-y-1.5">
                {departments.map(dept => (
                  <div key={dept.id} className="flex justify-between items-center text-xs p-2 rounded-lg bg-slate-50 border border-slate-100">
                    <span className="font-medium text-slate-700 truncate max-w-[180px]">{dept.name}</span>
                    <div className="flex gap-2">
                      <button onClick={() => startEditDepartment(dept)} className="text-blue-600 font-bold">Edit</button>
                      <button onClick={() => handleDeleteDepartment(dept.id, dept.name)} className="text-red-500 font-bold">Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <form onSubmit={handleProgramSubmit} className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-base font-bold text-slate-800">{editingProgId ? "✏️ Edit Degree Track & Fees" : "3. Add Program Track & Fees"}</h3>
                <p className="text-xs text-slate-400">Manage academics and costs simultaneously</p>
              </div>
              {editingProgId && <button type="button" onClick={cancelProgEdit} className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded">Cancel</button>}
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Target Active Department</label>
                <select required disabled={!selectedUniId} value={selectedDeptId} onChange={e => setSelectedDeptId(e.target.value)} className="w-full border border-slate-200 p-2 rounded-lg bg-white text-xs outline-none">
                  <option value="">{selectedUniId ? "-- Select Department --" : "Select University first"}</option>
                  {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                <input type="text" required value={newProgName} onChange={(e) => setNewProgName(e.target.value)} placeholder="Program Name" className="sm:col-span-2 border border-slate-200 p-2 rounded-lg text-xs" />
                <select value={newProgLevel} onChange={(e) => setNewProgLevel(e.target.value)} className="border border-slate-200 p-2 rounded-lg text-[11px] bg-white">
                  <option value="BS">BS</option>
                  <option value="MS/MPhil">MS/MPhil</option>
                  <option value="PhD">PhD</option>
                </select>
                <input type="number" required min="1" max="7" value={newProgDuration} onChange={(e) => setNewProgDuration(e.target.value)} title="Years" className="border border-slate-200 p-2 rounded-lg text-xs text-center" />
                <input type="number" required min="1" max="250" value={newProgCredits} onChange={(e) => setNewProgCredits(e.target.value)} title="Credits" className="border border-slate-200 p-2 rounded-lg text-xs text-center" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase">Clearance Pool (%)</label>
                  <input type="number" step="0.01" value={newProgClearance} onChange={(e) => setNewProgClearance(e.target.value)} placeholder="e.g. 74.5" className="w-full border border-slate-200 p-2 rounded-lg text-xs" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase">Admission Fee (PKR)</label>
                  <input type="number" value={admissionFee} onChange={(e) => setAdmissionFee(e.target.value)} placeholder="e.g. 25000" className="w-full border border-slate-200 p-2 rounded-lg text-xs" />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase">Semester Fees (Comma Separated)</label>
                <input type="text" value={rawCommaFees} onChange={(e) => setRawCommaFees(e.target.value)} placeholder="e.g. 120000, 110000, 110000..." className="w-full border border-slate-200 p-2 rounded-lg text-xs font-mono" />
              </div>
            </div>
            <button type="submit" disabled={!selectedDeptId} className="w-full bg-slate-800 hover:bg-slate-700 disabled:bg-slate-100 disabled:text-slate-400 text-white font-bold py-2.5 rounded-xl text-xs uppercase transition cursor-pointer">
              {editingProgId ? "Update Program & Fees" : "Save Program & Fees"}
            </button>
          </form>
          {selectedDeptId && programs.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm max-h-64 overflow-y-auto">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Department Control Center</h4>
              <div className="space-y-2">
                {programs.map(prog => (
                  <div key={prog.id} className="flex justify-between items-center p-3 rounded-lg bg-slate-50 border border-slate-100 hover:bg-slate-100/50 transition">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-800 text-xs truncate">{prog.name}</span>
                        <span className="text-[9px] bg-slate-200 px-1 rounded font-bold">{prog.degree_level}</span>
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        {prog.duration_years}Y | {prog.credit_hours}CH {prog.clearance_pool ? `| Pool: ${prog.clearance_pool}%` : ""}
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right hidden sm:block">
                        <div className="text-[9px] font-bold text-slate-400 uppercase">Entry Fee</div>
                        <div className="text-xs font-mono text-slate-700">Rs. {prog.fee_structures?.[0]?.admission_fee?.toLocaleString() || "0"}</div>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => startEditProgram(prog)} className="text-blue-600 font-bold text-xs">Edit</button>
                        <button onClick={() => handleDeleteProgram(prog.id, prog.name)} className="text-red-500 font-bold text-xs">Delete</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 3. SCHOLARSHIPS */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-4 mb-8">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-base font-bold text-slate-800">{editingScholId ? "✏️ Edit Scholarship Option" : "4. Manage University Scholarships"}</h3>
            <p className="text-xs text-slate-400">Add institutional awards linked via foreign key relations</p>
          </div>
          {editingScholId && <button type="button" onClick={cancelScholEdit} className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded">Cancel</button>}
        </div>
        <form onSubmit={handleScholarshipSubmit} className="space-y-3">
          <div className="grid md:grid-cols-2 gap-3">
            <input type="text" required placeholder="Scholarship Title" value={scholTitle} onChange={e => setScholTitle(e.target.value)} className="border border-slate-200 p-2.5 rounded-lg text-xs w-full outline-none" />
            <input type="text" value={scholType} onChange={e => setScholType(e.target.value)} placeholder="e.g. Merit-based, HEC, NGO, Provincial..." className="border border-slate-200 p-2.5 rounded-lg text-xs w-full outline-none" />
          </div>
          <textarea rows={2} required placeholder="Coverage Specifications" value={scholCoverage} onChange={e => setScholCoverage(e.target.value)} className="border border-slate-200 p-2 rounded-lg text-xs w-full outline-none" />
          <textarea rows={2} placeholder="Eligibility Criteria (Optional)" value={scholElig} onChange={e => setScholElig(e.target.value)} className="border border-slate-200 p-2 rounded-lg text-xs w-full outline-none" />
          <button type="submit" disabled={!selectedUniId} className="w-full bg-emerald-800 hover:bg-emerald-900 disabled:bg-slate-100 disabled:text-slate-400 text-white font-bold py-2 rounded-xl text-xs tracking-wide uppercase transition cursor-pointer">
            {editingScholId ? "Update Scholarship Row" : "Save Scholarship"}
          </button>
        </form>
        {selectedUniId && scholarships.length > 0 && (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 max-h-44 overflow-y-auto mt-2">
            <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Linked Scholarships</h4>
            <div className="space-y-2">
              {scholarships.map(s => (
                <div key={s.id} className="flex justify-between items-start bg-white p-2.5 border border-slate-100 rounded-lg text-xs">
                  <div className="max-w-[80%]">
                    <span className="font-bold text-slate-800">{s.title}</span>
                    <span className="ml-2 bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded text-[10px]">{s.type}</span>
                    <p className="text-[11px] text-slate-600 mt-1">{s.coverage}</p>
                  </div>
                  <div className="flex gap-2.5">
                    <button onClick={() => startEditScholarship(s)} className="text-blue-600 font-semibold hover:underline">Edit</button>
                    <button onClick={() => handleDeleteScholarship(s.id)} className="text-red-500 font-semibold hover:underline">Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

    </div>
  );
}





// import React, { useState, useEffect } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { supabase } from '../config/supabaseClient';
// import { adminService } from '../services/adminService';
// import { uniService } from '../services/uniService';
// import { scraperAgent } from '../services/scraperAgent';

// export default function AdminDashboard() {
//   const navigate = useNavigate();
//   const [provinces, setProvinces] = useState([]);
  
//   // Base University Profile & Admissions Fields
//   const [name, setName] = useState("");
//   const [sector, setSector] = useState("Public");
//   const [ranking, setRanking] = useState("");
//   const [provinceId, setProvinceId] = useState("");
//   const [email, setEmail] = useState("");
//   const [phoneNumber, setPhoneNumber] = useState("");
//   const [about, setAbout] = useState("");
//   const [website, setWebsite] = useState("");
//   const [campusNetwork, setCampusNetwork] = useState("");
//   const [sessionName, setSessionName] = useState("Fall 2026");
//   const [startDate, setStartDate] = useState("");
//   const [lastDate, setLastDate] = useState("");
//   const [eligibility, setEligibility] = useState("");

//   // Relational Cascade List States
//   const [universities, setUniversities] = useState([]);
//   const [departments, setDepartments] = useState([]);
//   const [programs, setPrograms] = useState([]);
//   const [scholarships, setScholarships] = useState([]);

//   // Active Relational Targets 
//   const [selectedUniId, setSelectedUniId] = useState("");
//   const [selectedDeptId, setSelectedDeptId] = useState("");
//   const [selectedProgId, setSelectedProgId] = useState("");

//   // Scholarship Form States
//   const [scholTitle, setScholTitle] = useState("");
//   const [scholType, setScholType] = useState("Need-based");
//   const [scholCoverage, setScholCoverage] = useState("");
//   const [scholElig, setScholElig] = useState("");
//   const [editingScholId, setEditingScholId] = useState(null);

//   // Edit Tracking States
//   const [editingUniId, setEditingUniId] = useState(null);
//   const [editingDeptId, setEditingDeptId] = useState(null);
//   const [editingProgId, setEditingProgId] = useState(null);

//   // Structural Node Form States
//   const [newDeptName, setNewDeptName] = useState("");
//   const [newProgName, setNewProgName] = useState("");
//   const [newProgLevel, setNewProgLevel] = useState("BS"); 
//   const [newProgDuration, setNewProgDuration] = useState("4");
//   const [newProgCredits, setNewProgCredits] = useState("130");
//   const [newProgClearance, setNewProgClearance] = useState(""); 

//   // Extracted Fee Fields
//   const [admissionFee, setAdmissionFee] = useState("");
//   const [rawCommaFees, setRawCommaFees] = useState("");
//   const [hostelFee, setHostelFee] = useState("0");
//   const [transportFee, setTransportFee] = useState("0");

//   // AI Scraper Interface States
//   const [targetUrl, setTargetUrl] = useState("");
//   const [rawCopiedText, setRawCopiedText] = useState("");
//   const [isScraping, setIsScraping] = useState(false);
//   const [scrapMode, setScrapMode] = useState("text");
//   const [extractedResults, setExtractedResults] = useState(null);

//   // Initialize Core Datasets
//   useEffect(() => {
//     async function initData() {
//       const pList = await uniService.getAllProvinces();
//       setProvinces(pList);
//       if(pList && pList.length > 0) setProvinceId(pList[0].id);
//       refreshUniversitiesList();
//     }
//     initData();
//   }, []);

//   const refreshUniversitiesList = async () => {
//     const uList = await supabase.from('universities').select('id, name, sector, hec_ranking, province_id, email, phone, about, website').order('name');
//     if (uList.data) setUniversities(uList.data);
//   };

//   const refreshDepartmentsList = async () => {
//     if (!selectedUniId) return setDepartments([]);
//     const { data } = await supabase.from('departments').select('id, name').eq('university_id', selectedUniId).order('name');
//     if (data) setDepartments(data);
//   };

//   const refreshProgramsList = async () => {
//     if (!selectedDeptId) return setPrograms([]);
//     const { data } = await supabase.from('programs')
//       .select('*, fee_structures(*)')
//       .eq('department_id', selectedDeptId)
//       .order('name');
//     if (data) setPrograms(data);
//   };

//   const refreshScholarshipsList = async () => {
//     if (!selectedUniId) return setScholarships([]);
//     const { data } = await supabase.from('scholarships').select('*').eq('university_id', selectedUniId).order('title');
//     if (data) setScholarships(data);
//   };

//   // Sync child datasets on Uni selection
//   useEffect(() => {
//     refreshDepartmentsList();
//     refreshScholarshipsList();
//     setSelectedDeptId("");
//     setPrograms([]);
//     setSelectedProgId("");
//     cancelDeptEdit();
//     cancelProgEdit();
//     cancelScholEdit();
    
//     const activeUni = universities.find(u => u.id.toString() === selectedUniId);
//     if (activeUni && editingUniId === activeUni.id) {
//       setName(activeUni.name);
//       setSector(activeUni.sector);
//       setRanking(activeUni.hec_ranking || "");
//       setProvinceId(activeUni.province_id.toString());
//       setEmail(activeUni.email || "");
//       setPhoneNumber(activeUni.phone || "");
//       setAbout(activeUni.about || "");
//       fetchLinkedAdmissions(activeUni.id);
//     }
//   }, [selectedUniId, universities]);

//   const fetchLinkedAdmissions = async (uniId) => {
//     const { data } = await supabase.from('admissions').select('*').eq('university_id', uniId).maybeSingle();
//     if (data) {
//       setSessionName(data.session_name || "Fall 2026");
//       setStartDate(data.start_date || "");
//       setLastDate(data.last_date || "");
//       setEligibility(data.eligibility_criteria || "");
//     } else {
//       setSessionName("Fall 2026"); setStartDate(""); setLastDate(""); setEligibility("");
//     }
//   };

//   // Sync Programs on Department selection
//   useEffect(() => {
//     refreshProgramsList();
//     setSelectedProgId("");
//     cancelProgEdit();
//   }, [selectedDeptId]);

//     // Route AI text findings into form elements
//     const applyExtractedFields = (data) => {
//         if (!data) return;
//         setExtractedResults(data);

//         // Auto-fill University Section if name exists
//         if (data.university?.name) {
//             setName(data.university.name);
//             if (data.university.sector) setSector(data.university.sector);
//             if (data.university.about) setAbout(data.university.about);
//              if (data.university.email) setEmail(data.university.email);
//     if (data.university.phone) setPhoneNumber(data.university.phone);
//     if (data.university.campuses?.length > 0) setCampusNetwork(data.university.campuses.join(', '));
//     if (data.university.official_portal) setWebsite(data.university.official_portal);
            
//             // Robust Province Matching
//             if (data.university.province && provinces.length > 0) {
//                 const targetProvince = data.university.province.toLowerCase();
//                 const matched = provinces.find(p => {
//                     const pName = p.name.toLowerCase();
//                     // Handle common abbreviations
//                     if (targetProvince === 'kpk' && pName.includes('khyber')) return true;
//                     if (targetProvince === 'ict' && pName.includes('islamabad')) return true;
//                     return pName.includes(targetProvince) || targetProvince.includes(pName);
//                 });
//                 if (matched) setProvinceId(matched.id.toString());
//             }

//             // Check if university already exists
//             const matchedUni = universities.find(u => u.name.toLowerCase().includes(data.university.name.toLowerCase()));
//             if (matchedUni) setSelectedUniId(matchedUni.id.toString());
//         }

//         // Auto-fill Admissions if available
//         if (data.admission_details) {
//             setSessionName(data.admission_details.session || "Fall 2026");
//             setStartDate(data.admission_details.opening_date || "");
//             setLastDate(data.admission_details.closing_date || "");
//             setEligibility(data.admission_details.eligibility || "");
//         }

//         alert("AI Extraction Complete! Review the extracted data below.");
//     };

//     const handleAiProcessing = async (e) => {
//         e.preventDefault();
        
//         const isUrlMode = scrapMode === "url";
//         if (isUrlMode && !targetUrl.trim()) return alert("Please provide a valid URL.");
//         if (!isUrlMode && !rawCopiedText.trim()) return alert("Please provide content to process.");

//         setIsScraping(true);
//         setExtractedResults(null);

//         try {
//             const extracted = isUrlMode 
//                 ? await scraperAgent.scrapUniversityPage(targetUrl)
//                 : await scraperAgent.processRawTextContent(rawCopiedText);

//             if (!extracted || extracted.error) {
//                 alert("Extraction failed: " + (extracted?.error || "Unknown processing error."));
//                 return;
//             }

//             applyExtractedFields(extracted);
            
//         } catch (err) {
//             console.error("[AI Processing Error]:", err.message);
//             alert("Extraction Error: " + err.message); 
//         } finally {
//             setIsScraping(false);
//         }
//     };

// //use for empty,null values solution
// const normalizeDegreeLevel = (level) => {
//   if (!level) return "BS";
//   const l = level.trim().toUpperCase();
//   if (l.includes("PHD") || l.includes("PH.D")) return "PhD";
//   if (l.includes("MS") || l.includes("MPHIL") || l.includes("M.PHIL") || l.includes("MASTER")) return "MS/MPhil";
//   return "BS";
// };

// const handleBulkSave = async () => {
//   if (!extractedResults) return;
//   setIsScraping(true);

//   // Resilient Save Helper: Retries without specific columns if they are missing from DB
//   const safeUniUpdate = async (id, payload) => {
//     const { error } = await supabase.from('universities').update(payload).eq('id', id);
//     if (error && error.message.includes('column') && error.message.includes('not find')) {
//       console.warn("⚠️ Database Schema Mismatch: 'campus_network' likely missing. Retrying without it...");
//       const { campus_network, ...safePayload } = payload;
//       const { error: retryErr } = await supabase.from('universities').update(safePayload).eq('id', id);
//       if (retryErr) throw retryErr;
//       return true;
//     }
//     if (error) throw error;
//     return false;
//   };

//   try {
//     let activeUniId = selectedUniId;

//     // Helper to dynamically build update payloads (removes null/undefined/empty strings)
//     const addIfValid = (payload, key, newValue, fallbackValue = null) => {
//       const val = newValue !== undefined && newValue !== null && newValue !== "" ? newValue : fallbackValue;
//       if (val !== null && val !== "") {
//         payload[key] = val;
//       }
//     };

//     // ==========================================
//     // 1. Map & Build University Payload
//     // ==========================================
//     const rawRanking = parseInt(extractedResults.university.hec_ranking);
//     const validatedRanking = isNaN(rawRanking) ? null : rawRanking;

//     let uniPayload = {};
//     if (!activeUniId) {
//       // For NEW Entry: set fallback states
//       uniPayload = {
//         name: extractedResults.university.name || name,
//         sector: extractedResults.university.sector || sector,
//         hec_ranking: validatedRanking,
//         hec_recognized: extractedResults.university.hec_recognized ?? true,
//         email: extractedResults.university.email || null,
//         phone: extractedResults.university.phone || null,
//         about: extractedResults.university.about || about,
//         province_id: parseInt(provinceId),
//         website: extractedResults.university.official_portal || null,
//         campus_network: extractedResults.university.campuses?.join(', ') || ""
//       };
//     } else {
//       // For UPDATE: Only include if AI returned a valid non-empty value
//       addIfValid(uniPayload, 'name', extractedResults.university.name);
//       addIfValid(uniPayload, 'sector', extractedResults.university.sector);
//       addIfValid(uniPayload, 'hec_ranking', validatedRanking);
//       if (extractedResults.university.hec_recognized !== undefined && extractedResults.university.hec_recognized !== null) {
//         uniPayload.hec_recognized = extractedResults.university.hec_recognized;
//       }
//       addIfValid(uniPayload, 'email', extractedResults.university.email);
//       addIfValid(uniPayload, 'phone', extractedResults.university.phone);
//       addIfValid(uniPayload, 'about', extractedResults.university.about);
//       addIfValid(uniPayload, 'province_id', parseInt(provinceId));
//       addIfValid(uniPayload, 'website', extractedResults.university.official_portal);
//       if (extractedResults.university.campuses?.length > 0) {
//         uniPayload.campus_network = extractedResults.university.campuses.join(', ');
//       }
//     }

//     if (!activeUniId) {
//       try {
//         const newUni = await adminService.createUniversity(uniPayload);
//         activeUniId = newUni.id;
//       } catch (err) {
//         if (err.message.includes('column')) {
//           const { campus_network, ...safePayload } = uniPayload;
//           const newUni = await adminService.createUniversity(safePayload);
//           activeUniId = newUni.id;
//         } else throw err;
//       }
//       await refreshUniversitiesList();
//     } else {
//       if (Object.keys(uniPayload).length > 0) {
//         await safeUniUpdate(activeUniId, uniPayload);
//       }
//     }

//     // ==========================================
//     // 2. Map Admission Details
//     // ==========================================
//     if (extractedResults.admission_details) {
//       const isValidDate = (dateStr) => {
//         if (!dateStr) return false;
//         const d = new Date(dateStr);
//         return !isNaN(d.getTime()) && /^\d{4}-\d{2}-\d{2}$/.test(dateStr);
//       };

//       const sDate = extractedResults.admission_details.opening_date;
//       const lDate = extractedResults.admission_details.closing_date;
//       const today = new Date().toISOString().split('T')[0];
//       const nextMonth = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

//       const { data: existingAdm } = await supabase.from('admissions').select('id').eq('university_id', activeUniId).maybeSingle();

//       let admPayload = { university_id: activeUniId };

//       if (!existingAdm) {
//         // New Admission Entry
//         admPayload.session_name = extractedResults.admission_details.session || sessionName;
//         admPayload.start_date = isValidDate(sDate) ? sDate : (startDate || today);
//         admPayload.last_date = isValidDate(lDate) ? lDate : (lastDate || nextMonth);
//         admPayload.eligibility_criteria = extractedResults.admission_details.eligibility || eligibility;
//         admPayload.apply_link = extractedResults.admission_details.apply_link || extractedResults.university.official_portal || null;
        
//         const { error: admInsErr } = await supabase.from('admissions').insert([admPayload]);
//         if (admInsErr) throw admInsErr;
//       } else {
//         // Update Admission: Only patch non-empty items
//         addIfValid(admPayload, 'session_name', extractedResults.admission_details.session);
//         if (isValidDate(sDate)) admPayload.start_date = sDate;
//         if (isValidDate(lDate)) admPayload.last_date = lDate;
//         addIfValid(admPayload, 'eligibility_criteria', extractedResults.admission_details.eligibility);
//         addIfValid(admPayload, 'apply_link', extractedResults.admission_details.apply_link || extractedResults.university.official_portal);

//         if (Object.keys(admPayload).length > 1) { // more than just university_id
//           const { error: admUpErr } = await supabase.from('admissions').update(admPayload).eq('id', existingAdm.id);
//           if (admUpErr) throw admUpErr;
//         }
//       }
//     }

//     // ==========================================
//     // 3. Departments & 4. Programs Loop
//     // ==========================================
//     for (const dept of (extractedResults.extracted_departments || [])) {
//       if (!dept.department_name) continue;

//       let { data: existingDept } = await supabase.from('departments')
//         .select('id')
//         .eq('university_id', activeUniId)
//         .eq('name', dept.department_name)
//         .maybeSingle();

//       let deptId = existingDept?.id;

//       if (!deptId) {
//         const { data: newDept, error: deptErr } = await supabase.from('departments')
//           .insert([{ name: dept.department_name, university_id: activeUniId }])
//           .select()
//           .single();
//         if (deptErr) throw deptErr;
//         deptId = newDept.id;
//       }

//       for (const prog of (dept.programs || [])) {
//         if (!prog.program_name) continue;

//         let { data: existingProg } = await supabase.from('programs')
//           .select('id')
//           .eq('department_id', deptId)
//           .eq('name', prog.program_name)
//           .maybeSingle();

//         let programId = existingProg?.id;
//         let progPayload = {};

//         if (!programId) {
//           // New Program Payload
//           progPayload = {
//             name: prog.program_name,
//             degree_level: normalizeDegreeLevel(prog.degree_level),
//             department_id: deptId,
//             duration_years: parseInt(prog.duration_years) || 4,
//             credit_hours: parseInt(prog.credit_hours) || 130,
//             clearance_pool: parseFloat(prog.merit_cutoff) || null
//           };

//           const { data: newProg, error: progErr } = await supabase.from('programs').insert([progPayload]).select().single();
//           if (progErr) throw progErr;
//           programId = newProg.id;
//         } else {
//           // Update Program Payload: Prevent wiping old values
//           addIfValid(progPayload, 'degree_level', prog.degree_level ? normalizeDegreeLevel(prog.degree_level) : null);
//           if (prog.duration_years) addIfValid(progPayload, 'duration_years', parseInt(prog.duration_years));
//           if (prog.credit_hours) addIfValid(progPayload, 'credit_hours', parseInt(prog.credit_hours));
//           if (prog.merit_cutoff) addIfValid(progPayload, 'clearance_pool', parseFloat(prog.merit_cutoff));

//           if (Object.keys(progPayload).length > 0) {
//             const { error: upErr } = await supabase.from('programs').update(progPayload).eq('id', programId);
//             if (upErr) throw upErr;
//           }
//         }

//         // ==========================================
//         // 5. Save/Update Fee Structure
//         // ==========================================
//         if (prog.fee_structure) {
//           const { data: existingFee } = await supabase.from('fee_structures').select('id').eq('program_id', programId).maybeSingle();
//           let feePayload = { university_id: activeUniId, department_id: deptId, program_id: programId };

//           if (!existingFee) {
//             // New Fee Row
//             feePayload.admission_fee = parseFloat(prog.fee_structure.admission_fee) || 0;
//             feePayload.semester_fee_schedule = (prog.fee_structure.semester_fees || []).map(f => parseFloat(f) || 0);
//             feePayload.hostel_fee_semester = parseFloat(prog.fee_structure.hostel_fee) || 0;
//             feePayload.transport_fee_semester = parseFloat(prog.fee_structure.transport_fee) || 0;

//             const { error: feeInsErr } = await supabase.from('fee_structures').insert([feePayload]);
//             if (feeInsErr) throw feeInsErr;
//           } else {
//             // Update Fee Row safely
//             if (prog.fee_structure.admission_fee) addIfValid(feePayload, 'admission_fee', parseFloat(prog.fee_structure.admission_fee));
//             if (prog.fee_structure.semester_fees?.length > 0) {
//               feePayload.semester_fee_schedule = prog.fee_structure.semester_fees.map(f => parseFloat(f) || 0);
//             }
//             if (prog.fee_structure.hostel_fee) addIfValid(feePayload, 'hostel_fee_semester', parseFloat(prog.fee_structure.hostel_fee));
//             if (prog.fee_structure.transport_fee) addIfValid(feePayload, 'transport_fee_semester', parseFloat(prog.fee_structure.transport_fee));

//             if (Object.keys(feePayload).length > 3) { // more than just routing ids
//               const { error: feeUpErr } = await supabase.from('fee_structures').update(feePayload).eq('id', existingFee.id);
//               if (feeUpErr) throw feeUpErr;
//             }
//           }
//         }
//       }
//     }

//     // ==========================================
//     // 6. Save/Update Scholarships
//     // ==========================================
//     for (const schol of (extractedResults.scholarships || [])) {
//       if (!schol.title) continue;

//       const { data: existingSchol } = await supabase.from('scholarships')
//         .select('id')
//         .eq('university_id', activeUniId)
//         .eq('title', schol.title)
//         .maybeSingle();

//       let scholPayload = { university_id: activeUniId };

//       if (!existingSchol) {
//         scholPayload.title = schol.title;
//         scholPayload.type = schol.type || "Other";
//         scholPayload.coverage = schol.coverage || null;
//         scholPayload.eligibility_criteria = schol.eligibility || null;

//         await supabase.from('scholarships').insert([scholPayload]);
//       } else {
//         addIfValid(scholPayload, 'type', schol.type);
//         addIfValid(scholPayload, 'coverage', schol.coverage);
//         addIfValid(scholPayload, 'eligibility_criteria', schol.eligibility);

//         if (Object.keys(scholPayload).length > 1) {
//           await supabase.from('scholarships').update(scholPayload).eq('id', existingSchol.id);
//         }
//       }
//     }

//     alert("✅ Bulk Data Saved Successfully!");
//     setExtractedResults(null);
//     refreshDepartmentsList();
//     refreshUniversitiesList();

//   } catch (err) {
//     alert("Bulk Save Error: " + err.message);
//   } finally {
//     setIsScraping(false);
//   }
// };

//   // FORM ACTION 1: Create or Update University Profile & Admissions
//   const handleUniversitySubmit = async (e) => {
//   e.preventDefault();
//   try {
//     if (!name.trim()) return alert("University Name is required.");
    
//     const rawRanking = parseInt(ranking);
//     const validatedRanking = isNaN(rawRanking) ? null : rawRanking;

//     const payload = {
//       name: name.trim(), sector, hec_ranking: validatedRanking,
//       province_id: Number(provinceId), email: email.trim() || null, 
//       phone: phoneNumber.trim(), about, hec_recognized: true,
//       website: website.trim() || null,
//       campus_network: campusNetwork.trim() || null
//     };
    
//     let activeUniId = editingUniId;

//     if (editingUniId) {
//       // EDIT MODE — direct update
//       const { error } = await supabase.from('universities').update(payload).eq('id', editingUniId);
//       if (error) throw error;
      
//       const { data: existingAdm } = await supabase.from('admissions').select('id').eq('university_id', activeUniId).maybeSingle();
//       const admPayload = {
//         university_id: activeUniId, session_name: sessionName,
//         start_date: startDate || null, last_date: lastDate || null, eligibility_criteria: eligibility
//       };

//       if (existingAdm) {
//         await supabase.from('admissions').update(admPayload).eq('id', existingAdm.id);
//       } else {
//         await supabase.from('admissions').insert([admPayload]);
//       }

//       alert("University profile and active timeline updated successfully!");
//       cancelUniEdit();

//     } else {
//       // CHECK if university already exists by name
//       const { data: existingUni } = await supabase
//         .from('universities')
//         .select('id')
//         .ilike('name', name.trim())
//         .maybeSingle();

//       if (existingUni) {
//         // Fetch current data from database
//         const { data: currentData } = await supabase
//           .from('universities')
//           .select('*')
//           .eq('id', existingUni.id)
//           .maybeSingle();

//         // Compare old vs new data
//         const hasChanges = (
//           currentData.name !== payload.name ||
//           currentData.sector !== payload.sector ||
//           currentData.hec_ranking !== payload.hec_ranking ||
//           currentData.province_id !== payload.province_id ||
//           currentData.email !== payload.email ||
//           currentData.phone !== payload.phone ||
//           currentData.about !== payload.about ||
//           currentData.website !== payload.website ||
//           currentData.campus_network !== payload.campus_network
//         );

//         activeUniId = existingUni.id;

//         if (hasChanges) {
//           // Data changed — UPDATE
//           const { error } = await supabase
//             .from('universities')
//             .update(payload)
//             .eq('id', activeUniId);
//           if (error) throw error;

//           // Check admissions changes
//           const { data: currentAdm } = await supabase
//             .from('admissions')
//             .select('*')
//             .eq('university_id', activeUniId)
//             .maybeSingle();

//           const admPayload = {
//             university_id: activeUniId, session_name: sessionName,
//             start_date: startDate || null, last_date: lastDate || null,
//             eligibility_criteria: eligibility
//           };

//           const hasAdmChanges = (
//             currentAdm?.session_name !== sessionName ||
//             currentAdm?.start_date !== startDate ||
//             currentAdm?.last_date !== lastDate ||
//             currentAdm?.eligibility_criteria !== eligibility
//           );

//           if (currentAdm && hasAdmChanges) {
//             await supabase.from('admissions').update(admPayload).eq('id', currentAdm.id);
//           } else if (!currentAdm) {
//             await supabase.from('admissions').insert([admPayload]);
//           }

//           alert("✅ Changes detected — university data updated successfully!");

//         } else {
//           // No changes — SKIP
//           alert("ℹ️ No changes detected. University data is already up to date!");
//         }

//         setSelectedUniId(activeUniId.toString());

//       } else {
//         // University does NOT exist — CREATE new
//         const newUni = await adminService.createUniversity(payload);
//         if (newUni && newUni.id) { 
//           activeUniId = newUni.id; 
//           setSelectedUniId(activeUniId.toString());
//         } else {
//           throw new Error("Failed to initialize university entry row.");
//         }

//         await supabase.from('admissions').insert([{
//           university_id: parseInt(activeUniId), session_name: sessionName,
//           start_date: startDate || null, last_date: lastDate || null,
//           eligibility_criteria: eligibility, apply_link: scrapMode === "url" ? targetUrl : null
//         }]);

//         alert("New university created successfully!");
//         setName(""); setRanking(""); setAbout(""); setSessionName("Fall 2026"); 
//         setStartDate(""); setLastDate(""); setEligibility("");
//       }
//     }

//     await refreshUniversitiesList();
//   } catch (err) {
//     alert("University Save Failed: " + err.message);
//   }
// };

//   // FORM ACTION 2: Create or Update Department
//   const handleDepartmentSubmit = async (e) => {
//     e.preventDefault();
//     if (!selectedUniId) return alert("Please select a Target University choice first!");
//     if (!newDeptName.trim()) return alert("Department Name field cannot be blank!");

//     try {
//       if (editingDeptId) {
//         const { error } = await supabase.from('departments').update({ name: newDeptName.trim() }).eq('id', editingDeptId);
//         if (error) throw error;
//         alert("Department updated successfully!");
//         cancelDeptEdit();
//       } else {
//         const { error } = await supabase.from('departments').insert([{ name: newDeptName.trim(), university_id: parseInt(selectedUniId) }]);
//         if (error) throw error;
//         alert(`Department "${newDeptName}" committed successfully!`);
//         setNewDeptName("");
//       }
//       refreshDepartmentsList();
//     } catch (err) {
//       alert("Failed to save department: " + err.message);
//     }
//   };

//   // FORM ACTION 3: Create or Update Program Track (Integrated with Fees)
//   const handleProgramSubmit = async (e) => {
//     e.preventDefault();
//     if (!selectedDeptId) return alert("Please select an active Target Department division first!");
//     if (!newProgName.trim()) return alert("Program Degree Track text field cannot be blank!");

//     try {
//       const progPayload = { 
//         name: newProgName.trim(), degree_level: newProgLevel, department_id: parseInt(selectedDeptId),
//         duration_years: parseInt(newProgDuration) || 4, credit_hours: parseInt(newProgCredits) || 130,
//         clearance_pool: parseFloat(newProgClearance) || null 
//       };

//       let programId = editingProgId;

//       if (editingProgId) {
//         const { error } = await supabase.from('programs').update(progPayload).eq('id', editingProgId);
//         if (error) throw error;
//       } else {
//         const { data, error } = await supabase.from('programs').insert([progPayload]).select().single();
//         if (error) throw error;
//         programId = data.id;
//       }

//       // Handle Integrated Fee Schedule Logic
//       const feeScheduleArray = rawCommaFees.split(',').map(n => parseFloat(n.trim())).filter(n => !isNaN(n));
//       const feePayload = {
//         university_id: parseInt(selectedUniId), department_id: parseInt(selectedDeptId), program_id: programId,
//         admission_fee: parseFloat(admissionFee) || 0, semester_fee_schedule: feeScheduleArray,
//         hostel_fee_semester: parseFloat(hostelFee) || 0, transport_fee_semester: parseFloat(transportFee) || 0
//       };

//       const { data: existingFee } = await supabase.from('fee_structures').select('id').eq('program_id', programId).maybeSingle();
//       if (existingFee) {
//         await supabase.from('fee_structures').update(feePayload).eq('id', existingFee.id);
//       } else {
//         await supabase.from('fee_structures').insert([feePayload]);
//       }

//       alert(editingProgId ? "Program track and fees modified!" : "Program Track and Fees saved successfully!");
//       cancelProgEdit();
//       refreshProgramsList();
//     } catch (err) {
//       alert("Failed to save program track and fees: " + err.message);
//     }
//   };

//   // FORM ACTION 4: Manage Scholarships
//   const handleScholarshipSubmit = async (e) => {
//     e.preventDefault();
//     if (!selectedUniId) return alert("Please select a Target University first!");
//     if (!scholTitle.trim()) return alert("Scholarship Title is required!");
//     if (!scholCoverage.trim()) return alert("Scholarship Coverage details are required!");

//     try {
//       const payload = {
//         university_id: parseInt(selectedUniId),
//         title: scholTitle.trim(),
//         type: scholType,
//         coverage: scholCoverage.trim(),
//         eligibility_criteria: scholElig.trim() || null
//       };

//       if (editingScholId) {
//         const { error } = await supabase.from('scholarships').update(payload).eq('id', editingScholId);
//         if (error) throw error;
//         alert("Scholarship node modified successfully!");
//         cancelScholEdit();
//       } else {
//         const { error } = await supabase.from('scholarships').insert([payload]);
//         if (error) throw error;
//         alert("Scholarship committed to database successfully!");
//         setScholTitle(""); setScholCoverage(""); setScholElig("");
//       }
//       refreshScholarshipsList();
//     } catch (err) {
//       alert("Scholarship saving error: " + err.message);
//     }
//   };

//   // DELETION HANDLERS
//   const handleDeleteUniversity = async (id, uName) => {
//     if (!window.confirm(`⚠️ CRITICAL: Delete "${uName}"? This complete cleanup removes departments, tracks, and fees!`)) return;
//     try {
//       const { error } = await supabase.from('universities').delete().eq('id', id);
//       if (error) throw error;
//       if (selectedUniId === id.toString()) setSelectedUniId("");
//       cancelUniEdit();
//       refreshUniversitiesList();
//     } catch (err) {
//       alert("Delete structural failure: " + err.message);
//     }
//   };

//   const handleDeleteDepartment = async (id, dName) => {
//     if (!window.confirm(`Are you sure you want to delete "${dName}"?`)) return;
//     try {
//       const { error } = await supabase.from('departments').delete().eq('id', id);
//       if (error) throw error;
//       if (editingDeptId === id) cancelDeptEdit();
//       refreshDepartmentsList();
//     } catch (err) {
//       alert("Delete operational failure: " + err.message);
//     }
//   };

//   const handleDeleteProgram = async (id, pName) => {
//     if (!window.confirm(`Delete the "${pName}" track permanently?`)) return;
//     try {
//       const { error } = await supabase.from('programs').delete().eq('id', id);
//       if (error) throw error;
//       if (editingProgId === id) cancelProgEdit();
//       refreshProgramsList();
//     } catch (err) {
//       alert("Delete operational failure: " + err.message);
//     }
//   };

//   const handleDeleteScholarship = async (id) => {
//     if (!window.confirm("Permanently wipe this scholarship program option?")) return;
//     try {
//       const { error } = await supabase.from('scholarships').delete().eq('id', id);
//       if (error) throw error;
//       if (editingScholId === id) cancelScholEdit();
//       refreshScholarshipsList();
//     } catch (err) {
//       alert("Scholarship deletion failure: " + err.message);
//     }
//   };

//   // EDIT STATE CONTROLLERS
//   const startEditUniversity = (uni) => {
//     setEditingUniId(uni.id);
//     setSelectedUniId(uni.id.toString());
//   };

//   const cancelUniEdit = () => {
//     setEditingUniId(null);
//     setName(""); setRanking(""); setAbout(""); setEmail(""); setPhoneNumber(""); setSessionName("Fall 2026"); setStartDate(""); setLastDate(""); setEligibility("");
//   };

//   const startEditDepartment = (dept) => { setEditingDeptId(dept.id); setNewDeptName(dept.name); };
//   const cancelDeptEdit = () => { setEditingDeptId(null); setNewDeptName(""); };

//   const startEditProgram = (prog) => {
//     setEditingProgId(prog.id); 
//     setNewProgName(prog.name); 
//     setNewProgLevel(prog.degree_level);
//     setNewProgDuration(prog.duration_years.toString()); 
//     setNewProgCredits(prog.credit_hours.toString());
//     setNewProgClearance(prog.clearance_pool ? prog.clearance_pool.toString() : "");
    
//     // Auto-load Fee schedule
//     const fee = prog.fee_structures?.[0];
//     if (fee) {
//       setAdmissionFee(fee.admission_fee.toString());
//       setRawCommaFees(fee.semester_fee_schedule?.join(", ") || "");
//       setHostelFee(fee.hostel_fee_semester.toString());
//       setTransportFee(fee.transport_fee_semester.toString());
//     } else {
//       setAdmissionFee(""); setRawCommaFees(""); setHostelFee("0"); setTransportFee("0");
//     }
//   };

//   const cancelProgEdit = () => { 
//     setEditingProgId(null); 
//     setNewProgName(""); setNewProgDuration("4"); setNewProgCredits("130"); setNewProgClearance("");
//     setAdmissionFee(""); setRawCommaFees(""); setHostelFee("0"); setTransportFee("0");
//   };

//   const startEditScholarship = (s) => {
//     setEditingScholId(s.id); 
//     setScholTitle(s.title); 
//     setScholType(s.type);
//     setScholCoverage(s.coverage); 
//     setScholElig(s.eligibility_criteria || "");
//   };
//   const cancelScholEdit = () => { setEditingScholId(null); setScholTitle(""); setScholType("Need-based"); setScholCoverage(""); setScholElig(""); };

//   return (
//     <div className="max-w-4xl mx-auto px-4 py-12 font-sans bg-slate-50 min-h-screen">
      
//       {/* Console Navigation */}
//       <div className="flex justify-between items-center border-b pb-6 mb-10 border-slate-200">
//         <div>
//           <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">CMS Configuration Console</h2>
//           <p className="text-sm text-slate-500">Live Secure Production State Operation</p>
//         </div>
//         <button onClick={() => navigate('/')} className="bg-red-600 text-white font-bold text-xs px-4 py-2 rounded-lg hover:bg-red-700 transition cursor-pointer">
//           Exit Dashboard
//         </button>
//       </div>

//       {/* AUTOMATED AI EXTRACTION MODULE */}
//       <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 mb-8 shadow-sm">
//         <div className="flex justify-between items-center mb-4">
//           <h4 className="text-sm font-bold text-emerald-900 flex items-center gap-2">
//             <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
//             Intelligent AI Extractions Loader (Web Text Parsing)
//           </h4>
//           <div className="flex gap-2 bg-emerald-950/10 p-1 rounded-lg text-[11px] font-bold">
//             <button type="button" onClick={() => setScrapMode("text")} className={`px-2.5 py-1 rounded-md transition cursor-pointer ${scrapMode === "text" ? "bg-emerald-800 text-white" : "text-emerald-900"}`}>
//               Direct Web Text Paste
//             </button>
//             <button type="button" onClick={() => setScrapMode("url")} className={`px-2.5 py-1 rounded-md transition cursor-pointer ${scrapMode === "url" ? "bg-emerald-800 text-white" : "text-emerald-900"}`}>
//               Live URL Scraper Proxy
//             </button>
//           </div>
//         </div>

//         {scrapMode === "url" ? (
//           <div className="flex flex-col md:flex-row gap-3">
//             <input type="url" value={targetUrl} onChange={(e) => setTargetUrl(e.target.value)} placeholder="e.g., https://www.kmu.edu.pk/admissions" className="flex-1 border border-emerald-200 bg-white px-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-emerald-600 shadow-inner" />
//             <button type="button" onClick={handleAiProcessing} disabled={isScraping} className={`px-5 py-2.5 rounded-lg font-bold text-xs text-white shadow cursor-pointer transition ${isScraping ? 'bg-slate-300 text-slate-600' : 'bg-emerald-800 hover:bg-emerald-900'}`}>
//               {isScraping ? "Scraping..." : "Run URL Scraper"}
//             </button>
//           </div>
//         ) : (
//           <div className="space-y-3">
//             <textarea rows={4} value={rawCopiedText} onChange={(e) => setRawCopiedText(e.target.value)} placeholder="Paste data layouts directly here..." className="w-full border border-emerald-200 bg-white p-3 rounded-lg text-xs focus:outline-none focus:border-emerald-600 font-mono shadow-inner" />
//             <button type="button" onClick={handleAiProcessing} disabled={isScraping} className={`w-full py-2.5 rounded-lg font-bold text-xs text-white shadow transition cursor-pointer ${isScraping ? 'bg-slate-300 text-slate-600' : 'bg-emerald-800 hover:bg-emerald-900'}`}>
//               {isScraping ? "AI Agent is Analyzing Text Dump..." : "Parse Text and Auto-Fill Form Fields"}
//             </button>
//           </div>
//         )}
//       </div>

//       {/* BULK RESULTS PREVIEW & COMMIT */}
//       {extractedResults && (
//         <div className="bg-white border-2 border-emerald-500 rounded-2xl p-6 mb-8 shadow-lg animate-in fade-in slide-in-from-top-4 duration-500">
//           <div className="flex justify-between items-center mb-6">
//             <div>
//               <h3 className="text-xl font-bold text-slate-800">📦 Batch Preview: Ready to Import</h3>
//               <p className="text-sm text-slate-500">Review the extracted structure below before committing to database.</p>
//             </div>
//             <div className="flex gap-3">
//               <button onClick={() => setExtractedResults(null)} className="px-4 py-2 text-sm font-bold text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 transition cursor-pointer">
//                 Discard
//               </button>
//               <button onClick={handleBulkSave} disabled={isScraping} className="px-6 py-2 text-sm font-bold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 shadow-md transition cursor-pointer">
//                 {isScraping ? "Saving Batch..." : "Commit All to Database"}
//               </button>
//             </div>
//           </div>

//           <div className="space-y-6">
//             {/* Uni Info & Campuses */}
//             <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                 <div>
//                   <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">Institutional Target</h4>
//                   <div className="flex items-center gap-3">
//                     <div className="bg-white p-2 rounded-lg border border-slate-200 font-bold text-slate-700">
//                       {extractedResults.university?.name || name || "Unknown University"}
//                     </div>
//                     <span className="text-[10px] bg-slate-200 px-1.5 py-0.5 rounded font-bold">{extractedResults.university?.sector || sector}</span>
//                   </div>
//                   <div className="mt-3 space-y-1">
//                     <div className="text-[10px] text-slate-500 font-medium">Rank: <span className="text-slate-800 font-bold">#{extractedResults.university?.hec_ranking || "N/A"}</span></div>
//                     <div className="text-[10px] text-slate-500 font-medium">Status: <span className="text-emerald-600 font-bold">{extractedResults.university?.hec_recognized ? "HEC Authorized" : "Verification Needed"}</span></div>
//                   </div>
//                 </div>
//                 <div className="text-right">
//                   <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">Contact & Portal</h4>
//                   <div className="text-[11px] text-slate-600 font-medium">{extractedResults.university?.email || "No Email Found"}</div>
//                   <div className="text-[11px] text-slate-600 font-medium">{extractedResults.university?.phone || "No Phone Found"}</div>
//                   {extractedResults.university?.official_portal && (
//   <div className="mt-1">
//     <a 
//       href={extractedResults.university.official_portal} 
//       target="_blank" 
//       rel="noopener noreferrer"
//       className="text-[9px] bg-blue-50 text-blue-600 px-2 py-0.5 rounded border border-blue-100 font-bold hover:bg-blue-100 transition"
//     >
//       🌐 Visit Official Portal
//     </a>
//   </div>
// )}
//                 </div>
//               </div>
              
//               {extractedResults.university?.campuses?.length > 0 && (
//                 <div className="mt-4 pt-3 border-t border-slate-200">
//                   <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">Campus Network</h4>
//                   <div className="flex flex-wrap gap-1.5">
//                     {extractedResults.university.campuses.map((c, i) => (
//   <span key={i} className="text-[10px] bg-white text-slate-600 px-2.5 py-1 rounded-lg border border-slate-200 font-semibold shadow-xs">
//     📍 {c.replace(/\s*campus\s*/gi, '').trim()} Campus
//   </span>
// ))}
//                   </div>
//                 </div>
//               )}
//             </div>

//             {/* Admission Roadmap */}
//             {extractedResults.admission_details && (
//               <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-100">
//                 <h4 className="text-[11px] font-bold text-emerald-600 uppercase tracking-widest mb-2">Extracted Admission Roadmap</h4>
//                 <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
//                   <div>
//                     <div className="text-[10px] text-slate-400 font-bold uppercase">Session</div>
//                     <div className="text-sm font-bold text-slate-700">{extractedResults.admission_details.session || "Not Specified"}</div>
//                   </div>
//                   <div>
//                     <div className="text-[10px] text-slate-400 font-bold uppercase">Opening Date</div>
//                     <div className="text-sm font-bold text-slate-700">{extractedResults.admission_details.opening_date || "---"}</div>
//                   </div>
//                   <div>
//                     <div className="text-[10px] text-slate-400 font-bold uppercase">Closing Deadline</div>
//                     <div className="text-sm font-bold text-red-600 underline decoration-red-200 underline-offset-4">{extractedResults.admission_details.closing_date || "---"}</div>
//                   </div>
//                 </div>
//               </div>
//             )}

//             {/* Departments & Programs */}
//             <div className="space-y-4">
//               <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Departments & Academic Tracks</h4>
//               {(extractedResults.extracted_departments || []).map((dept, dIdx) => (
//                 <div key={dIdx} className="border border-slate-200 rounded-xl overflow-hidden">
//                   <div className="bg-slate-100 px-4 py-2 border-b border-slate-200 font-bold text-slate-700 text-sm">
//                     {dept.department_name}
//                   </div>
//                   <div className="divide-y divide-slate-100">
//                     {(dept.programs || []).map((prog, pIdx) => (
//                       <div key={pIdx} className="p-4 bg-white flex justify-between items-start">
//                         <div>
//                           <div className="font-bold text-slate-800 text-sm">{prog.program_name}</div>
//                           <div className="flex gap-3 mt-1">
//                             <span className="text-[10px] bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded font-bold uppercase">{prog.degree_level}</span>
//                             <span className="text-[10px] text-slate-400">{prog.duration_years} Years</span>
//                             <span className="text-[10px] text-slate-400">{prog.credit_hours} Credits</span>
//                             {prog.merit_cutoff && <span className="text-[10px] text-emerald-600 font-bold">Cutoff: {prog.merit_cutoff}%</span>}
//                           </div>
//                         </div>
//                         {prog.fee_structure && (
//                           <div className="text-right">
//                             <div className="text-[10px] font-bold text-slate-400 uppercase">Est. Fees</div>
//                             <div className="text-xs font-bold text-slate-700">Adm: {prog.fee_structure.admission_fee?.toLocaleString()}</div>
//                             <div className="text-[10px] text-slate-500">Sem: {prog.fee_structure.semester_fees?.[0]?.toLocaleString()}...</div>
//                           </div>
//                         )}
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               ))}
//             </div>

//             {/* Scholarships */}
//             {extractedResults.scholarships?.length > 0 && (
//               <div>
//                 <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">Available Scholarships</h4>
//                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
//                   {extractedResults.scholarships.map((s, sIdx) => (
//                     <div key={sIdx} className="p-3 border border-slate-200 rounded-xl bg-emerald-50/30">
//                       <div className="font-bold text-slate-800 text-xs">{s.title}</div>
//                       <div className="text-[10px] text-emerald-700 font-semibold">{s.type}</div>
//                       <p className="text-[10px] text-slate-500 mt-1 line-clamp-2">{s.coverage}</p>
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             )}
//           </div>
//         </div>
//       )}

//       {/* 1. UNIVERSITY PROFILE & ADMISSION SETUP FORM */}
//       <div className="space-y-4 mb-8">
//         <form onSubmit={handleUniversitySubmit} className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-4">
//           <div className="flex justify-between items-center">
//             <div>
//               <h3 className="text-base font-bold text-slate-800">{editingUniId ? "✏️ Edit University Profile & Admissions" : "1. University Profile & Admission Setup"}</h3>
//               <p className="text-xs text-slate-400">Manage institutional base data and active timelines simultaneously</p>
//             </div>
//             {editingUniId && (
//               <button type="button" onClick={cancelUniEdit} className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-600 px-2 py-1 rounded">Cancel Edit</button>
//             )}
//           </div>
//           <div className="grid md:grid-cols-2 gap-4">
//             <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="University Name" className="border border-slate-200 p-2.5 rounded-lg text-sm w-full outline-none focus:border-slate-400" />
//             <select value={sector} onChange={(e) => setSector(e.target.value)} className="border border-slate-200 p-2.5 rounded-lg text-sm bg-white w-full outline-none focus:border-slate-400">
//               <option value="Public">Public Governance Matrix</option>
//               <option value="Private">Private Corporate Matrix</option>
//             </select>
//           </div>
//           <div className="grid md:grid-cols-2 gap-4">
//             <input type="number" value={ranking} onChange={(e) => setRanking(e.target.value)} placeholder="National HEC Ranking" className="border border-slate-200 p-2.5 rounded-lg text-sm w-full outline-none focus:border-slate-400" />
//             <select value={provinceId} onChange={(e) => setProvinceId(e.target.value)} className="border border-slate-200 p-2.5 rounded-lg text-sm bg-white w-full outline-none focus:border-slate-400">
//               {provinces.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
//             </select>
//           </div>
//           <div className="grid md:grid-cols-2 gap-4">
//             <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Official Contact Email Address" className="border border-slate-200 p-2.5 rounded-lg text-sm w-full outline-none focus:border-slate-400" />
//             <input type="text" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} placeholder="Official Phone Number Line" className="border border-slate-200 p-2.5 rounded-lg text-sm w-full outline-none focus:border-slate-400" />
//           </div>
//           <div>
//             <input type="url" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="Official University Website (e.g., https://www.uop.edu.pk)" className="w-full border border-slate-200 p-2.5 rounded-lg text-sm outline-none focus:border-slate-400 mb-4" />
//             <input type="text" value={campusNetwork} onChange={(e) => setCampusNetwork(e.target.value)} placeholder="Campus Network (e.g., Mardan, Abbottabad, Islamabad)" className="w-full border border-slate-200 p-2.5 rounded-lg text-sm outline-none focus:border-slate-400 mb-4" />
//             <textarea rows={2} value={about} onChange={(e) => setAbout(e.target.value)} placeholder="Brief About Description Summary..." className="w-full border border-slate-200 p-2.5 rounded-lg text-xs outline-none focus:border-slate-400" />
//           </div>

//           <div className="border-t border-slate-100 pt-3 mt-1">
//             <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wide mb-2">Linked Admission Window Criteria</h4>
//             <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
//               <input type="text" value={sessionName} onChange={e => setSessionName(e.target.value)} placeholder="Session Name (e.g. Fall 2026)" className="border border-slate-200 p-2 rounded-lg text-xs outline-none" />
//               <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} title="Opening Date" className="border border-slate-200 p-2 rounded-lg text-xs outline-none" />
//               <input type="date" value={lastDate} onChange={e => setLastDate(e.target.value)} title="Closing Date" className="border border-slate-200 p-2 rounded-lg text-xs outline-none" />
//             </div>
//             <textarea rows={2} value={eligibility} onChange={e => setEligibility(e.target.value)} placeholder="General Eligibility Criteria text layout..." className="w-full border border-slate-200 p-2 rounded-lg text-xs outline-none mt-2" />
//           </div>

//           <button type="submit" className="w-full bg-slate-800 hover:bg-slate-700 text-white font-bold py-2.5 rounded-xl text-xs uppercase tracking-wide transition cursor-pointer">
//             {editingUniId ? "Update Institutional Data Node" : "Save Base University Data"}
//           </button>
//         </form>

//         {/* University List */}
//         {universities.length > 0 && (
//           <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm max-h-44 overflow-y-auto">
//             <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Institutional Node Directory</h4>
//             <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
//               {universities.map(uni => (
//   <div key={uni.id} className="flex justify-between items-center text-xs p-2 rounded-lg bg-slate-50 border border-slate-100 hover:bg-slate-100/70 transition">
//     <span className="font-semibold text-slate-700 truncate max-w-[150px]">{uni.name}</span>
//     <div className="flex gap-2 items-center">
//       {uni.website && (
//         <a 
//           href={uni.website} 
//           target="_blank" 
//           rel="noopener noreferrer" 
//           className="text-emerald-600 font-bold hover:underline"
//           title="Visit Official Website"
//         >
//           🌐
//         </a>
//       )}
//       <button onClick={() => startEditUniversity(uni)} className="text-blue-600 font-bold transition">Edit</button>
//       <button onClick={() => handleDeleteUniversity(uni.id, uni.name)} className="text-red-500 font-bold transition">Delete</button>
//     </div>
//   </div>
// ))}
//             </div>
//           </div>
//         )}
//       </div>


//       {/* 2. ACADEMIC STRUCTURAL HIERARCHY GRID */}
//       <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        
//         {/* Department Form */}
//         <div className="space-y-4">
//           <form onSubmit={handleDepartmentSubmit} className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-4">
//             <div className="flex justify-between items-center">
//               <div>
//                 <h3 className="text-base font-bold text-slate-800">{editingDeptId ? "✏️ Edit Department" : "2. Add Department"}</h3>
//                 <p className="text-xs text-slate-400">Saves structural unit divisions</p>
//               </div>
//               {editingDeptId && <button type="button" onClick={cancelDeptEdit} className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded">Cancel</button>}
//             </div>
//             <div>
//               <label className="block text-xs font-bold text-slate-500 mb-1">Target Active University</label>
//               <select required value={selectedUniId} onChange={e => setSelectedUniId(e.target.value)} className="w-full border border-slate-200 p-2 rounded-lg bg-white text-xs outline-none">
//                 <option value="">-- Select Target Institution --</option>
//                 {universities.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
//               </select>
//             </div>
//             <input type="text" required value={newDeptName} onChange={(e) => setNewDeptName(e.target.value)} placeholder="e.g., School of Nursing" className="w-full border border-slate-200 p-2.5 rounded-lg text-sm outline-none" />
//             <button type="submit" disabled={!selectedUniId} className="w-full bg-slate-800 hover:bg-slate-700 disabled:bg-slate-100 disabled:text-slate-400 text-white font-bold py-2.5 rounded-xl text-xs uppercase transition">
//               {editingDeptId ? "Update Department" : "Save Department"}
//             </button>
//           </form>

//           {selectedUniId && departments.length > 0 && (
//             <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm max-h-48 overflow-y-auto">
//               <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Existing Departments</h4>
//               <div className="space-y-1.5">
//                 {departments.map(dept => (
//                   <div key={dept.id} className="flex justify-between items-center text-xs p-2 rounded-lg bg-slate-50 border border-slate-100">
//                     <span className="font-medium text-slate-700 truncate max-w-[180px]">{dept.name}</span>
//                     <div className="flex gap-2">
//                       <button onClick={() => startEditDepartment(dept)} className="text-blue-600 font-bold">Edit</button>
//                       <button onClick={() => handleDeleteDepartment(dept.id, dept.name)} className="text-red-500 font-bold">Delete</button>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             </div>
//           )}
//         </div>

//         {/* Program Track with Integrated Fees */}
//         <div className="space-y-4">
//           <form onSubmit={handleProgramSubmit} className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-4">
//             <div className="flex justify-between items-center">
//               <div>
//                 <h3 className="text-base font-bold text-slate-800">{editingProgId ? "✏️ Edit Degree Track & Fees" : "3. Add Program Track & Fees"}</h3>
//                 <p className="text-xs text-slate-400">Manage academics and costs simultaneously</p>
//               </div>
//               {editingProgId && <button type="button" onClick={cancelProgEdit} className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded">Cancel</button>}
//             </div>
            
//             <div className="space-y-3">
//               <div>
//                 <label className="block text-[11px] font-bold text-slate-500 mb-1">Target Active Department</label>
//                 <select required disabled={!selectedUniId} value={selectedDeptId} onChange={e => setSelectedDeptId(e.target.value)} className="w-full border border-slate-200 p-2 rounded-lg bg-white text-xs outline-none">
//                   <option value="">{selectedUniId ? "-- Select Department --" : "Select University first"}</option>
//                   {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
//                 </select>
//               </div>
              
//               <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
//                 <input type="text" required value={newProgName} onChange={(e) => setNewProgName(e.target.value)} placeholder="Program Name" className="sm:col-span-2 border border-slate-200 p-2 rounded-lg text-xs" />
//                 <select value={newProgLevel} onChange={(e) => setNewProgLevel(e.target.value)} className="border border-slate-200 p-2 rounded-lg text-[11px] bg-white">
//                   <option value="BS">BS</option>
//                   <option value="MS/MPhil">MS/MPhil</option>
//                   <option value="PhD">PhD</option>
//                   </select>
//                 <input type="number" required min="1" max="7" value={newProgDuration} onChange={(e) => setNewProgDuration(e.target.value)} title="Years" className="border border-slate-200 p-2 rounded-lg text-xs text-center" />
//                 <input type="number" required min="1" max="250" value={newProgCredits} onChange={(e) => setNewProgCredits(e.target.value)} title="Credits" className="border border-slate-200 p-2 rounded-lg text-xs text-center" />
//               </div>

//               <div className="grid grid-cols-2 gap-3">
//                 <div>
//                   <label className="block text-[10px] font-bold text-slate-400 uppercase">Clearance Pool (%)</label>
//                   <input type="number" step="0.01" value={newProgClearance} onChange={(e) => setNewProgClearance(e.target.value)} placeholder="e.g. 74.5" className="w-full border border-slate-200 p-2 rounded-lg text-xs" />
//                 </div>
//                 <div>
//                   <label className="block text-[10px] font-bold text-slate-400 uppercase">Admission Fee (PKR)</label>
//                   <input type="number" value={admissionFee} onChange={(e) => setAdmissionFee(e.target.value)} placeholder="e.g. 25000" className="w-full border border-slate-200 p-2 rounded-lg text-xs" />
//                 </div>
//               </div>

//               <div>
//                 <label className="block text-[10px] font-bold text-slate-400 uppercase">Semester Fees (Comma Separated)</label>
//                 <input type="text" value={rawCommaFees} onChange={(e) => setRawCommaFees(e.target.value)} placeholder="e.g. 120000, 110000, 110000..." className="w-full border border-slate-200 p-2 rounded-lg text-xs font-mono" />
//               </div>
//             </div>
            
//             <button type="submit" disabled={!selectedDeptId} className="w-full bg-slate-800 hover:bg-slate-700 disabled:bg-slate-100 disabled:text-slate-400 text-white font-bold py-2.5 rounded-xl text-xs uppercase transition cursor-pointer">
//               {editingProgId ? "Update Program & Fees" : "Save Program & Fees"}
//             </button>
//           </form>

//           {selectedDeptId && programs.length > 0 && (
//             <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm max-h-64 overflow-y-auto">
//               <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Department Control Center</h4>
//               <div className="space-y-2">
//                 {programs.map(prog => (
//                   <div key={prog.id} className="flex justify-between items-center p-3 rounded-lg bg-slate-50 border border-slate-100 hover:bg-slate-100/50 transition">
//                     <div className="flex-1 min-w-0">
//                       <div className="flex items-center gap-2">
//                         <span className="font-bold text-slate-800 text-xs truncate">{prog.name}</span>
//                         <span className="text-[9px] bg-slate-200 px-1 rounded font-bold">{prog.degree_level}</span>
//                       </div>
//                       <div className="text-[10px] text-slate-400 mt-0.5">
//                         {prog.duration_years}Y | {prog.credit_hours}CH {prog.clearance_pool ? `| Pool: ${prog.clearance_pool}%` : ""}
//                       </div>
//                     </div>
//                     <div className="flex items-center gap-4">
//                       <div className="text-right hidden sm:block">
//                         <div className="text-[9px] font-bold text-slate-400 uppercase">Entry Fee</div>
//                         <div className="text-xs font-mono text-slate-700">Rs. {prog.fee_structures?.[0]?.admission_fee?.toLocaleString() || "0"}</div>
//                       </div>
//                       <div className="flex gap-2">
//                         <button onClick={() => startEditProgram(prog)} className="text-blue-600 font-bold text-xs">Edit</button>
//                         <button onClick={() => handleDeleteProgram(prog.id, prog.name)} className="text-red-500 font-bold text-xs">Delete</button>
//                       </div>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             </div>
//           )}
//         </div>

//       </div>


//       {/* 3. SCHOLARSHIPS NODE MODULE */}
//       <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-4 mb-8">
//         <div className="flex justify-between items-center">
//           <div>
//             <h3 className="text-base font-bold text-slate-800">{editingScholId ? "✏️ Edit Scholarship Option" : "4. Manage University Scholarships"}</h3>
//             <p className="text-xs text-slate-400">Add institutional awards linked via foreign key relations</p>
//           </div>
//           {editingScholId && <button type="button" onClick={cancelScholEdit} className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded">Cancel</button>}
//         </div>

//         <form onSubmit={handleScholarshipSubmit} className="space-y-3">
//           <div className="grid md:grid-cols-2 gap-3">
//             <input type="text" required placeholder="Scholarship Title" value={scholTitle} onChange={e => setScholTitle(e.target.value)} className="border border-slate-200 p-2.5 rounded-lg text-xs w-full outline-none" />
// <input
//   type="text"
//   value={scholType}
//   onChange={e => setScholType(e.target.value)}
//   placeholder="e.g. Merit-based, HEC, Provincial, NGO..."
//   className="border border-slate-200 p-2.5 rounded-lg text-xs w-full outline-none"
// />
//           </div>
//           <textarea rows={2} required placeholder="Coverage Specifications" value={scholCoverage} onChange={e => setScholCoverage(e.target.value)} className="border border-slate-200 p-2 rounded-lg text-xs w-full outline-none" />
//           <textarea rows={2} placeholder="Eligibility Criteria (Optional)" value={scholElig} onChange={e => setScholElig(e.target.value)} className="border border-slate-200 p-2 rounded-lg text-xs w-full outline-none" />
          
//           <button type="submit" disabled={!selectedUniId} className="w-full bg-emerald-800 hover:bg-emerald-900 disabled:bg-slate-100 disabled:text-slate-400 text-white font-bold py-2 rounded-xl text-xs tracking-wide uppercase transition cursor-pointer">
//             {editingScholId ? "Update Scholarship Row" : "Save Scholarship"}
//           </button>
//         </form>

//         {selectedUniId && scholarships.length > 0 && (
//           <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 max-h-44 overflow-y-auto mt-2">
//             <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Linked Scholarships</h4>
//             <div className="space-y-2">
//               {scholarships.map(s => (
//                 <div key={s.id} className="flex justify-between items-start bg-white p-2.5 border border-slate-100 rounded-lg text-xs">
//                   <div className="max-w-[80%]">
//                     <span className="font-bold text-slate-800">{s.title}</span>
//                     <span className="ml-2 bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded text-[10px]">{s.type}</span>
//                     <p className="text-[11px] text-slate-600 mt-1">{s.coverage}</p>
//                   </div>
//                   <div className="flex gap-2.5">
//                     <button onClick={() => startEditScholarship(s)} className="text-blue-600 font-semibold hover:underline">Edit</button>
//                     <button onClick={() => handleDeleteScholarship(s.id)} className="text-red-500 font-semibold hover:underline">Delete</button>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </div>
//         )}
//       </div>

//     </div>
//   );
// }
