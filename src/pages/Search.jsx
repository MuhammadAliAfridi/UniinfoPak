import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { uniService } from '../services/uniService';
import UniversityCard from '../components/UniversityCard';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [universities, setUniversities] = useState([]);
  const [provinces, setProvinces] = useState([]);
  const [loading, setLoading] = useState(true);

  // Synced Filter Variable Matrices
  const [searchVal, setSearchVal] = useState(searchParams.get('query') || "");
  const [provinceId, setProvinceId] = useState(searchParams.get('province') || "");
  const [sector, setSector] = useState("");
  const [city, setCity] = useState("");

  useEffect(() => {
    async function loadFilters() {
      const pList = await uniService.getAllProvinces();
      setProvinces(pList);
    }
    loadFilters();
  }, []);

  useEffect(() => {
    async function executeQueryPipeline() {
      setLoading(true);
      try {
        const results = await uniService.searchUniversities({ searchVal, provinceId, sector, city });
        setUniversities(results);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    executeQueryPipeline();
  }, [searchVal, provinceId, sector, city]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 sm:px-6 lg:px-8 grid md:grid-columns grid-cols-1 md:grid-cols-4 gap-8">
      {/* Left Parametric Control Console */}
      <aside className="bg-white border border-slate-200 p-6 rounded-xl shadow-sm h-fit space-y-6">
        <h3 className="text-xl font-bold text-slate-800">Advanced Filter Console</h3>
        <hr className="border-slate-100" />
        
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-600 block">Keyword Match</label>
          <input type="text" value={searchVal} onChange={(e) => setSearchVal(e.target.value)} placeholder="Name keyword..." className="w-full border border-slate-200 p-2 rounded-lg text-sm focus:ring-2 focus:ring-emerald-800 focus:outline-none"/>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-600 block">Provincial Alignment</label>
          <select value={provinceId} onChange={(e) => setProvinceId(e.target.value)} className="w-full border border-slate-200 p-2 rounded-lg text-sm bg-transparent">
            <option value="">All Regions</option>
            {provinces.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-600 block">Governance Sector</label>
          <select value={sector} onChange={(e) => setSector(e.target.value)} className="w-full border border-slate-200 p-2 rounded-lg text-sm bg-transparent">
            <option value="">Public / Private Both</option>
            <option value="Public">Public Governance</option>
            <option value="Private">Private Corporate</option>
          </select>
        </div>

        {/* <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-600 block">Target City Node</label>
          <input type="text" value={city} onChange={(e) => setCity(e.target.value)} placeholder="e.g. Islamabad" className="w-full border border-slate-200 p-2 rounded-lg text-sm focus:ring-2 focus:ring-emerald-800 focus:outline-none"/>
        </div> */}

      </aside>

      {/* Right Search Results Output Container */}
      <section className="md:col-span-3">
        {loading ? <LoadingSpinner /> : (
          <>
            <p className="text-sm text-slate-500 mb-6 font-medium">Located <span className="text-emerald-800 font-bold">{universities.length}</span> institutional profile systems matching your query structural bounds.</p>
            {universities.length === 0 ? (
              <div className="bg-white rounded-xl p-12 text-center border border-dashed border-slate-300">
                <p className="text-slate-500 font-medium">No institutional node vectors match current active criteria constraints.</p>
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