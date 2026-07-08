import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { uniService } from '../services/uniService';
import UniversityCard from '../components/UniversityCard';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [universities, setUniversities] = useState([]);
  const [provinces, setProvinces] = useState([]);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);

  // Synced Filter Variable Matrices
  const [searchVal, setSearchVal] = useState(searchParams.get('query') || "");
  const [provinceId, setProvinceId] = useState(searchParams.get('province') || "");
  const [sector, setSector] = useState("");
  const [city, setCity] = useState("");
  const [category, setCategory] = useState(""); // 🚀 Field of study filter

  // Load lookup datasets on initialization
  useEffect(() => {
    async function loadFilters() {
      try {
        const pList = await uniService.getAllProvinces();
        setProvinces(pList);

        if (uniService.getAllCities) {
          const cList = await uniService.getAllCities();
          setCities(cList);
        }
      } catch (err) {
        console.error("Error loading filters pipeline context:", err);
      }
    }
    loadFilters();
  }, []);

  // Continuous monitoring query context execution pipeline loop
  useEffect(() => {
    async function executeQueryPipeline() {
      setLoading(true);
      try {
        const results = await uniService.searchUniversities({
          searchVal,
          provinceId,
          sector,
          cityId: city,
          category // 🚀 pass category to the query
        });
        setUniversities(results);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    executeQueryPipeline();
  }, [searchVal, provinceId, sector, city, category]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
      {/* Left Parametric Control Console */}
<aside className="bg-white border border-slate-200 p-6 rounded-xl shadow-sm h-fit space-y-6 md:sticky md:top-6 md:self-start">
          <h3 className="text-xl font-bold text-slate-800">Find University by Filter</h3>
        <hr className="border-slate-100" />

        {/* Keyword Search Field */}
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-600 block">Keyword Match</label>
          <input
            type="text"
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
            placeholder="Name keyword..."
            className="w-full border border-slate-200 p-2 rounded-lg text-sm focus:ring-2 focus:ring-emerald-800 focus:outline-none"
          />
        </div>

        {/* Province Selection Dropdown Selector */}
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-600 block">Provincial Alignment</label>
          <select
            value={provinceId}
            onChange={(e) => {
              setProvinceId(e.target.value);
              setCity("");
            }}
            className="w-full border border-slate-200 p-2 rounded-lg text-sm bg-transparent"
          >
            <option value="">All Regions</option>
            {provinces.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>

        {/* Dynamic Target City Node Dropdown */}
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-600 block">Target City Node</label>
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="w-full border border-slate-200 p-2 rounded-lg text-sm bg-transparent focus:ring-2 focus:ring-emerald-800 focus:outline-none"
          >
            <option value="">All Cities</option>
            {cities
              .filter(c => !provinceId || String(c.province_id) === String(provinceId))
              .map(c => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))
            }
          </select>
        </div>

        {/* Sector Grouping Categorizations Selection */}
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-600 block">Governance Sector</label>
          <select
            value={sector}
            onChange={(e) => setSector(e.target.value)}
            className="w-full border border-slate-200 p-2 rounded-lg text-sm bg-transparent"
          >
            <option value="">Public / Private Both</option>
            <option value="Public">Public Governance</option>
            <option value="Private">Private Corporate</option>
          </select>
        </div>

        {/* 🚀 Field of Study / Category Filter */}
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-600 block">Field of Study</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full border border-slate-200 p-2 rounded-lg text-sm bg-transparent"
          >
            <option value="">All Fields</option>
            <option value="Medical">Medical</option>
            <option value="Engineering">Engineering</option>
            <option value="Computer Science">Computer Science</option>
            <option value="Business">Business</option>
            <option value="Law">Law</option>
            <option value="Agriculture">Agriculture</option>
            <option value="Islamic Studies">Islamic Studies</option>
            <option value="General">General Universities</option>
          </select>
        </div>

      </aside>

      {/* Right Search Results Output Container */}
      <section className="md:col-span-3">
        {loading ? <LoadingSpinner /> : (
          <>
            <p className="text-sm text-slate-500 mb-6 font-medium">
              Located <span className="text-emerald-800 font-bold">{universities.length}</span> institutes in this Area.
            </p>

            {universities.length === 0 ? (
              <div className="bg-white rounded-xl p-12 text-center border border-dashed border-slate-300">
                <p className="text-slate-500 font-medium">No institutional is present/added in this area.</p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-6">
                {universities.map(uni => <UniversityCard key={uni.id} uni={uni} />)}
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}