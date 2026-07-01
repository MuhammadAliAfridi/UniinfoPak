import React, { useState, useEffect } from 'react';
import { supabase } from '../config/supabaseClient';
import { scraperAgent } from '../services/scraperAgent'; // Safe pure JS extraction tool

export default function AddFeeForm() {
  // Database Collections States
  const [universities, setUniversities] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [programs, setPrograms] = useState([]);

  // Controlled Form Selection States
  const [selectedUniId, setSelectedUniId] = useState("");
  const [selectedDeptId, setSelectedDeptId] = useState("");
  const [selectedProgId, setSelectedProgId] = useState("");
  
  // Fee Input Fields States
  const [admissionFee, setAdmissionFee] = useState("");
  const [hostelFee, setHostelFee] = useState("0");
  const [transportFee, setTransportFee] = useState("0");
  const [rawCommaFees, setRawCommaFees] = useState(""); 
  const [isSubmitting, setIsSubmitting] = useState(false);

  // AI Agent Modes State
  const [isUrlMode, setIsUrlMode] = useState(true); // true = URL Scraper, false = Raw Text Paste
  const [inputPayload, setInputPayload] = useState("");
  const [isProcessingAi, setIsProcessingAi] = useState(false);

  // Phase 1: Load all universities on mount
  useEffect(() => {
    async function loadInitialUniversities() {
      const { data, error } = await supabase
        .from('universities')
        .select('id, name')
        .order('name', { ascending: true });
      if (!error && data) setUniversities(data);
    }
    loadInitialUniversities();
  }, []);

  // Phase 2: Load relevant departments when a university is picked
  useEffect(() => {
    if (!selectedUniId) {
      setDepartments([]);
      setSelectedDeptId("");
      return;
    }
    async function loadFilteredDepartments() {
      const { data, error } = await supabase
        .from('departments')
        .select('id, name')
        .eq('university_id', selectedUniId)
        .order('name', { ascending: true });
      if (!error && data) setDepartments(data);
    }
    loadFilteredDepartments();
  }, [selectedUniId]);

  // Phase 3: Load relevant programs when a department is picked
  useEffect(() => {
    if (!selectedDeptId) {
      setPrograms([]);
      setSelectedProgId("");
      return;
    }
    async function loadFilteredPrograms() {
      const { data, error } = await supabase
        .from('programs')
        .select('id, name, degree_level, duration_years')
        .eq('department_id', selectedDeptId)
        .order('name', { ascending: true });
      if (!error && data) setPrograms(data);
    }
    loadFilteredPrograms();
  }, [selectedDeptId]);

  // Pure JS AI Processing Handler (No more port 8000 backend calls)
  const handleAiExtraction = async (e) => {
    e.preventDefault();
    if (!inputPayload.trim()) return alert("Please input target data or a URL path first!");

    try {
      setIsProcessingAi(true);
      let extractedMetrics;

      // Executing frontend JS extraction routines securely
      if (isUrlMode) {
        extractedMetrics = await scraperAgent.scrapUniversityPage(inputPayload);
      } else {
        extractedMetrics = await scraperAgent.processRawTextContent(inputPayload);
      }

      // Safeguard error response check
      if (!extractedMetrics || extractedMetrics.error) {
        throw new Error(extractedMetrics?.error || "Invalid schema structure returned from Gemini framework.");
      }

      // Attempt to auto-select matching University Option
      if (extractedMetrics.university_name) {
        const matchedUni = universities.find(u => 
          u.name.toLowerCase().includes(extractedMetrics.university_name.toLowerCase())
        );
        if (matchedUni) setSelectedUniId(matchedUni.id.toString());
      }

      // Distribute data cleanly directly into standard form state sets
      setAdmissionFee(extractedMetrics.fee_structure?.admission_fee?.toString() || "");
      setHostelFee(extractedMetrics.fee_structure?.hostel_fee_semester?.toString() || "0");
      setTransportFee(extractedMetrics.fee_structure?.transport_fee_semester?.toString() || "0");
      
      // Pull array metrics matching standard_semester_tuition_fees layout property
      const tuitionList = extractedMetrics.fee_structure?.standard_semester_tuition_fees;
      if (Array.isArray(tuitionList)) {
        setRawCommaFees(tuitionList.join(', '));
      } else if (tuitionList) {
        setRawCommaFees(tuitionList.toString());
      } else {
        setRawCommaFees("");
      }

      alert("AI Processing Successful! Structural metrics distributed cleanly across form options.");

    } catch (err) {
      alert("Extraction failure. Try running alternative safe paste mode. Error: " + err.message);
    } finally {
      setIsProcessingAi(false);
    }
  };

  const handleInsertTransaction = async (e) => {
    e.preventDefault();
    if (!selectedUniId || !selectedDeptId || !selectedProgId) {
      return alert("Please select all dropdown tiers first!");
    }

    const parsedScheduleArray = rawCommaFees
      .split(',')
      .map(num => parseFloat(num.trim()))
      .filter(num => !isNaN(num));

    if (parsedScheduleArray.length === 0) {
      return alert("Please enter valid comma-separated values!");
    }

    try {
      setIsSubmitting(true);
      const { error } = await supabase
        .from('fee_structures')
        .insert([
          {
            university_id: parseInt(selectedUniId),
            department_id: parseInt(selectedDeptId),
            program_id: parseInt(selectedProgId),
            admission_fee: parseFloat(admissionFee) || 0,
            semester_fee_schedule: parsedScheduleArray,
            hostel_fee_semester: parseFloat(hostelFee) || 0,
            transport_fee_semester: parseFloat(transportFee) || 0
          }
        ]);

      if (error) throw error;

      alert(`Success! Fee matrix mapped perfectly for ${parsedScheduleArray.length} semesters.`);
      setAdmissionFee("");
      setRawCommaFees("");
      setInputPayload("");
    } catch (err) {
      alert("Database Row Rejection: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto my-8 space-y-6">
      
      {/* MULTI-MODE INTERFACE EXTRACTION CONTAINER */}
      <div className="p-6 bg-emerald-50/50 border border-emerald-200 rounded-2xl shadow-sm space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h4 className="text-sm font-bold text-emerald-900 flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Option A: Intelligent AI Extraction Agent Engine
            </h4>
            <p className="text-xs text-emerald-600/80">Toggle input modes to fetch structural metrics cleanly</p>
          </div>
          
          {/* Mode Selector Toggle Switch buttons */}
          <div className="flex bg-emerald-100 p-1 rounded-lg text-xs font-semibold">
            <button 
              type="button"
              onClick={() => { setIsUrlMode(true); setInputPayload(""); }}
              className={`px-3 py-1.5 rounded-md transition ${isUrlMode ? 'bg-emerald-800 text-white shadow-sm' : 'text-emerald-700'}`}
            >
              URL Scraper
            </button>
            <button 
              type="button"
              onClick={() => { setIsUrlMode(false); setInputPayload(""); }}
              className={`px-3 py-1.5 rounded-md transition ${!isUrlMode ? 'bg-emerald-800 text-white shadow-sm' : 'text-emerald-700'}`}
            >
              Text Paste (Safe)
            </button>
          </div>
        </div>

        <form onSubmit={handleAiExtraction} className="space-y-2">
          {isUrlMode ? (
            <div className="flex gap-2">
              <input 
                type="url" 
                placeholder="Paste university url link here..."
                value={inputPayload}
                onChange={e => setInputPayload(e.target.value)}
                className="flex-1 border border-emerald-200 bg-white p-2.5 rounded-xl text-xs outline-none focus:border-emerald-600"
              />
              <button 
                type="submit"
                disabled={isProcessingAi}
                className="bg-emerald-800 hover:bg-emerald-900 text-white font-bold px-4 text-xs rounded-xl transition disabled:bg-emerald-300"
              >
                {isProcessingAi ? "Running..." : "Run URL Scraper"}
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <textarea 
                rows="4"
                placeholder="Go to the website, copy the messy table or admission paragraph text blocks, and paste them directly inside here..."
                value={inputPayload}
                onChange={e => setInputPayload(e.target.value)}
                className="w-full border border-emerald-200 bg-white p-2.5 rounded-xl text-xs outline-none focus:border-emerald-600 font-sans"
              />
              <button 
                type="submit"
                disabled={isProcessingAi}
                className="w-full bg-emerald-800 hover:bg-emerald-900 text-white font-bold py-2.5 text-xs rounded-xl transition disabled:bg-emerald-300"
              >
                {isProcessingAi ? "AI Reading Raw Text Blocks..." : "Parse and Distribute Copied Text"}
              </button>
            </div>
          )}
        </form>
      </div>

      {/* RE-RENDER STRUCTURAL INPUT UI FORM CONFIGURATOR */}
      <div className="p-6 bg-white border border-slate-200 rounded-2xl shadow-sm space-y-5">
        <div>
          <h3 className="text-lg font-bold text-slate-800">Configure Program Fee Schedule</h3>
          <p className="text-xs text-slate-400">Select structural attributes explicitly by name labels</p>
        </div>

        <form onSubmit={handleInsertTransaction} className="space-y-4 text-sm">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Target University</label>
            <select required value={selectedUniId} onChange={e => setSelectedUniId(e.target.value)} className="w-full border p-2.5 rounded-lg bg-white outline-none focus:border-emerald-600">
              <option value="">-- Select University Base --</option>
              {universities.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Academic Department</label>
            <select required disabled={!selectedUniId} value={selectedDeptId} onChange={e => setSelectedDeptId(e.target.value)} className="w-full border p-2.5 rounded-lg bg-white outline-none focus:border-emerald-600 disabled:bg-slate-50 disabled:text-slate-400">
              <option value="">{selectedUniId ? "-- Select Department Division --" : "Select a University first"}</option>
              {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Specific Program / Degree Track</label>
            <select required disabled={!selectedDeptId} value={selectedProgId} onChange={e => setSelectedProgId(e.target.value)} className="w-full border p-2.5 rounded-lg bg-white outline-none focus:border-emerald-600 disabled:bg-slate-50 disabled:text-slate-400">
              <option value="">{selectedDeptId ? "-- Select Specific Degree Program --" : "Select a Department first"}</option>
              {programs.map(p => (
                <option key={p.id} value={p.id}>{p.name} ({p.degree_level} — {p.duration_years} Years)</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">Admission Fee (PKR)</label>
              <input type="number" required placeholder="20000" value={admissionFee} onChange={e => setAdmissionFee(e.target.value)} className="w-full border p-2 rounded-lg outline-none focus:border-emerald-600" />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">Hostel/Sem (PKR)</label>
              <input type="number" value={hostelFee} onChange={e => setHostelFee(e.target.value)} className="w-full border p-2 rounded-lg outline-none focus:border-emerald-600" />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">Transport/Sem (PKR)</label>
              <input type="number" value={transportFee} onChange={e => setTransportFee(e.target.value)} className="w-full border p-2 rounded-lg outline-none focus:border-emerald-600" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Semester Breakdown Stream (Separated with Commas)</label>
            <input type="text" required placeholder="145000, 135000, 135000" value={rawCommaFees} onChange={e => setRawCommaFees(e.target.value)} className="w-full border p-2.5 rounded-lg font-mono text-xs outline-none focus:border-emerald-600 bg-slate-50 focus:bg-white" />
          </div>

          <button type="submit" disabled={isSubmitting || isProcessingAi} className="w-full bg-slate-900 hover:bg-emerald-800 text-white font-bold py-3 rounded-xl shadow-sm transition disabled:bg-slate-300 cursor-pointer">
            {isSubmitting ? "Processing Matrix Arrays..." : "Commit Target Fee Metrics"}
          </button>
        </form>
      </div>
    </div>
  );
}